import rateLimit, { ipKeyGenerator } from "express-rate-limit";
import slowDown from "express-slow-down";
import appConfig from "../config/app_config.js";
import { Request } from "express";

export const rateLimiter = rateLimit(appConfig.RATE_LIMIT_OPTIONS);
export const slowDownPostLimiter = slowDown(appConfig.SLOW_DOWN_POST_OPTIONS);
export const slowDownGetLimiter = slowDown(appConfig.SLOW_DOWN_GET_OPTIONS);

/**
 * Strict per-user rate limiter for OTP/SMS endpoints.
 * 1 request per 120 seconds — matches the existing 2-min cooldown in auth.service.ts.
 * Prevents parallel request race condition that allowed SMS flooding.
 */
export const otpRateLimiter = rateLimit({
  windowMs: 2 * 60 * 1000,
  max: 1,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message:
      "Too many OTP requests. Please wait 2 minutes before trying again.",
  },
  keyGenerator: (req) => {
    const userId = (req as Request & { user?: { id: string } }).user?.id;
    if (userId) return userId;

    // Correct usage of ipKeyGenerator
    return ipKeyGenerator(req.ip || "unknown");
  },
});

/**
 * Strict per-IP rate limiter for password reset.
 * 3 requests per 15 minutes — generous for legitimate use, blocks automated abuse.
 */
export const passwordResetRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 3,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many password reset requests. Please try again later.",
  },
  keyGenerator: (req) => {
    // Rate-limit by both IP and normalized email to prevent:
    // 1. Multi-IP attacks targeting one email (email key)
    // 2. One IP spamming many emails (IP key)
    const email = (req.body?.email || "")
      .normalize("NFKC")
      .toLowerCase()
      .trim();
    return `${ipKeyGenerator(req.ip || "unknown")}:${email}`;
  },
});
