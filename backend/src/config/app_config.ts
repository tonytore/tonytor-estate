import "dotenv/config";
import fs from "node:fs";
import path from "node:path";

const secretsDir = "/run/secrets";

const readSecret = (secretName: string, fallback = ""): string => {
  try {
    const secretPath = path.join(secretsDir, secretName);
    if (fs.existsSync(secretPath)) {
      return fs.readFileSync(secretPath, "utf8").trim();
    }
  } catch {
    // fall through to env/fallback
  }

  return fallback;
};

const readEnv = (key: string, fallback = ""): string => {
  const value = process.env[key];
  return value === undefined || value === null || value === ""
    ? fallback
    : value;
};

const allowedOriginsList = (
  process.env.ALLOWED_ORIGINS ||
  "http://localhost:3000,http://84.247.181.120:6001,http://localhost:6001"
)
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

const appConfig = {
  PORT: Number(process.env.PORT) || 6000,
  APP_NAME: readEnv("APP_NAME", "yosur-trading-backend"),
  APP_ENV: process.env.APP_ENV || "development",
  FRONTEND_URL: readEnv("FRONTEND_URL", "http://localhost:4005"),
  CLIENT_URL: readEnv("CLIENT_URL", "http://localhost:4005"),
  ALLOWED_ORIGINS: allowedOriginsList,
  JWT_SECRET: process.env.JWT_SECRET || "default-jwt-secret-key-replace-me",
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || "7d",

  ACCESS_TOKEN_SECRET: readSecret(
    "access_token_secret",
    readEnv(
      "ACCESS_TOKEN_SECRET",
      "yosur-access-secret-32-bytes-secure-token-1234",
    ),
  ),
  REFRESH_TOKEN_SECRET: readSecret(
    "refresh_token_secret",
    readEnv(
      "REFRESH_TOKEN_SECRET",
      "yosur-refresh-secret-32-bytes-secure-token-5678",
    ),
  ),
  EMAIL_TOKEN_SECRET: readSecret(
    "email_token_secret",
    readEnv(
      "EMAIL_TOKEN_SECRET",
      "yosur-email-secret-32-bytes-secure-token-9012",
    ),
  ),
  ACCESS_TOKEN_EXPIRY: readEnv("ACCESS_TOKEN_EXPIRY", "15m"),
  REFRESH_TOKEN_EXPIRY: readEnv("REFRESH_TOKEN_EXPIRY", "7d"),

  DATABASE_URL:
    process.env.DATABASE_URL ||
    "postgresql://root:Koket%21162127@localhost:5432/yosur_trading_db?schema=public",
  LOG_LEVEL: process.env.LOG_LEVEL || "info",

  ACCESS_COOKIE_OPTIONS: {
    httpOnly: true,
    secure: process.env.APP_ENV === "production",
    sameSite: "lax" as const,
    maxAge: 15 * 60 * 1000, // 15 mins
  },
  REFRESH_COOKIE_OPTIONS: {
    httpOnly: true,
    secure: process.env.APP_ENV === "production",
    sameSite: "lax" as const,
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  },

  RABBITMQ_ENABLED: process.env.RABBITMQ_ENABLED === "true",
  REDIS_ENABLED: process.env.REDIS_ENABLED === "true",
};

export default appConfig;
