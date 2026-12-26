import { QueryKeys } from '@/context/auth/Querykeys'

import type { QueryClient } from '@tanstack/react-query'

const LOGIN_PATH = '/admin/login'
export const SESSION_EXPIRED_MESSAGE = 'Session expired. Please log in again.'

type SessionRouter = {
  invalidate: () => Promise<void> | void
  navigate: (options: {
    to: string
    replace?: boolean
    search?: Record<string, string>
  }) => Promise<void> | void
}

type SessionExpiryDependencies = {
  queryClient: QueryClient
  router: SessionRouter
}

type SessionExpiryOptions = {
  message?: string | null
  preserveRedirect?: boolean
}

let dependencies: SessionExpiryDependencies | null = null
let activeSessionCleanup: Promise<void> | null = null

export function initializeSessionExpiryHandler(
  sessionDependencies: SessionExpiryDependencies,
) {
  dependencies = sessionDependencies
}

export function isHandlingSessionExpiry() {
  return activeSessionCleanup !== null
}

export function isProtectedAppPath(pathname: string) {
  return pathname.startsWith('/admin') && pathname !== '/admin/login'
}

function getCurrentLocationPath() {
  // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
  if (globalThis.window === undefined) {
    return '/'
  }

  const { pathname, search, hash } = globalThis.location
  return `${pathname}${search}${hash}` || '/'
}

async function navigateToLogin(
  router: SessionRouter,
  { redirect, message }: { redirect?: string; message?: string | null },
) {
  const search: Record<string, string> = {}

  if (redirect) {
    search.redirect = redirect
  }

  if (message) {
    search.message = message
  }

  try {
    router.navigate({
      to: LOGIN_PATH,
      replace: true,
      ...(Object.keys(search).length > 0 ? { search } : {}),
    })
  } catch {
    // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
    if (globalThis.window === undefined) {
      return
    }

    const params = new URLSearchParams(search)
    const searchString = params.toString()
    globalThis.location.assign(
      searchString.length > 0 ? `${LOGIN_PATH}?${searchString}` : LOGIN_PATH,
    )
  }
}

export async function handleSessionExpired(options: SessionExpiryOptions = {}) {
  if (activeSessionCleanup) {
    return activeSessionCleanup
  }

  if (!dependencies) {
    return
  }

  const { queryClient, router } = dependencies
  const redirect =
    options.preserveRedirect === false ? undefined : getCurrentLocationPath()

  activeSessionCleanup = (async () => {
    await queryClient.cancelQueries()
    queryClient.getMutationCache().clear()
    queryClient.setQueryData([QueryKeys.AUTH_USER], null)
    queryClient.removeQueries({
      predicate: (query) => query.queryKey[0] !== QueryKeys.AUTH_USER,
    })

    try {
      await Promise.resolve(router.invalidate())
    } catch {
      // Ignore router invalidation failures and continue with the redirect.
    }

    if (
      // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
      globalThis.window !== undefined &&
      globalThis.location.pathname === LOGIN_PATH
    ) {
      return
    }

    await navigateToLogin(router, {
      redirect,
      message:
        options.message === undefined
          ? SESSION_EXPIRED_MESSAGE
          : options.message,
    })
  })().finally(() => {
    activeSessionCleanup = null
  })

  return activeSessionCleanup
}
