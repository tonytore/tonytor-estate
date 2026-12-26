import { Link, useNavigate } from '@tanstack/react-router'
import { useForm } from '@tanstack/react-form'
import { z } from 'zod'
import { useState } from 'react'
import apiClient, {
  setStoredRefreshToken,
  setStoredToken,
  setStoredUser,
} from '#/lib/api'
import { toast } from 'sonner'
import { AlertCircle, Eye, EyeOff, Loader2, Lock } from 'lucide-react'
import OAuth from '#/components/OAuth'

const signupSchema = z.object({
  username: z.string().trim().min(2, 'First name is required'),
  email: z.string().trim().email('Please provide a valid email address'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Include at least one uppercase letter')
    .regex(/[0-9]/, 'Include at least one number'),
})
const SignUp = () => {
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)
  const [serverError, setServerError] = useState<string | null>(null)

  const form = useForm({
    defaultValues: {
      username: '',
      email: '',
      password: '',
    },
    validators: {
      onSubmit: signupSchema,
    },
    onSubmit: async ({ value }) => {
      setServerError(null)
      try {
        const formData = new FormData()
        formData.append('username', value.username)
        formData.append('email', value.email)
        formData.append('password', value.password)

        const response = await apiClient.post('/auth/signup', formData)

        if (response.data?.data) {
          const { user, accessToken, refreshToken } = response.data.data
          if (accessToken) setStoredToken(accessToken)
          if (refreshToken) setStoredRefreshToken(refreshToken)
          if (user) setStoredUser(user)
          toast.success('Account created successfully')
          navigate({ to: '/sign-in' })
        }
      } catch (err: any) {
        const message = err.message || 'Failed to create account'
        setServerError(message)
        toast.error(message)
      }
    },
  })
  return (
    <div className="p-3 max-w-lg mx-auto">
      <h1 className="text-3xl font-semibold my-7 text-center">Sign Up</h1>
      {serverError && (
        <div className="mb-6 p-4 rounded-xl border border-red-500/30 bg-red-500/10 text-red-300 text-xs flex items-center gap-2.5">
          <AlertCircle className="h-4 w-4 shrink-0 text-red-400" />
          <span>{serverError}</span>
        </div>
      )}
      <form
        onSubmit={(e) => {
          e.preventDefault()
          e.stopPropagation()
          form.handleSubmit()
        }}
        className="flex flex-col gap-4"
      >
        <form.Field
          name="username"
          children={(field) => {
            const error = field.state.meta.errors[0]
            return (
              <div>
                <input
                  type="text"
                  id="username"
                  placeholder="username"
                  className={`border p-3 rounded-lg bg-white w-full ${
                    error
                      ? 'border-red-500/80 focus:border-red-500'
                      : 'border-zinc-700/60 focus:border-amber-500'
                  }`}
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                />
                {error && (
                  <p className="text-xs text-red-400 mt-1">
                    {typeof error === 'string'
                      ? error
                      : (error as any)?.message}
                  </p>
                )}
              </div>
            )
          }}
        />

        <form.Field
          name="email"
          children={(field) => {
            const error = field.state.meta.errors[0]
            return (
              <div>
                <input
                  type="text"
                  id="email"
                  placeholder="email"
                  className={`border p-3 rounded-lg bg-white w-full ${
                    error
                      ? 'border-red-500/80 focus:border-red-500'
                      : 'border-zinc-700/60 focus:border-amber-500'
                  }`}
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                />
                {error && (
                  <p className="text-xs text-red-400 mt-1">
                    {typeof error === 'string'
                      ? error
                      : (error as any)?.message}
                  </p>
                )}
              </div>
            )
          }}
        />

        <form.Field
          name="password"
          children={(field) => {
            const error = field.state.meta.errors[0]
            return (
              <div>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-zinc-500" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Min. 8 chars, 1 uppercase, 1 number"
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(e.target.value)}
                    className={`border p-3 rounded-lg bg-white w-full relative ${
                      error
                        ? 'border-red-500/80 focus:border-red-500'
                        : 'border-zinc-700/60 focus:border-amber-500'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-3.5 text-zinc-500 hover:text-zinc-300 focus:outline-none cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4 text-amber-500" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>

                {error && (
                  <p className="text-xs text-red-400 mt-1">
                    {typeof error === 'string'
                      ? error
                      : (error as any)?.message}
                  </p>
                )}
              </div>
            )
          }}
        />
        <form.Subscribe
          selector={(state) => [state.canSubmit, state.isSubmitting]}
          children={([canSubmit, isSubmitting]) => (
            <button
              type="submit"
              disabled={!canSubmit || isSubmitting}
              className=" bg-slate-700 p-3 rounded-lg text-white  uppercase hover:opacity-95 cursor-pointer disabled:opacity-80"
            >
              {isSubmitting ? (
                <div className="flex flex-col items-center justify-center">
                  Creating Account...
                  <Loader2 className="h-4 w-4 animate-spin" />
                </div>
              ) : (
                'Sign Up'
              )}
            </button>
          )}
        />
        <OAuth />
      </form>
      <div className="mt-5 flex gap-2">
        <span>Have an account?</span>
        <Link to="/sign-in">
          <span className="text-blue-700">Sign in</span>
        </Link>
      </div>
    </div>
  )
}

export default SignUp
