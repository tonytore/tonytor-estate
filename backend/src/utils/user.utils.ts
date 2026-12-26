import { User } from "../../prisma/generated/prisma/client.js";

export type SafeUser = Omit<
  User,
  | "password"
  | "refreshToken"
  | "providerId"
  | "provider"
  | "site"
  | "smsVerificationCount"
  | "smsVerificationFirstSentAt"
>;

export const toSafeUser = (
  user: Partial<User> & { id: string; email: string; role: string },
): SafeUser => {
  const { password, ...safeUser } = user as User;

  return safeUser;
};
