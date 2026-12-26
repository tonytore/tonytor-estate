import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import path from "node:path";
import cookieSession from "cookie-session";
import appConfig from "./config/app_config.js";
import notFoundHandler from "./utils/error/not_found_error.js";
import errorHandler from "./utils/error/error_handler.js";
// Routes
import { userRouter } from "./module/user/user.route.js";
const app = express();
app.set("trust proxy", 1);
app.disable("x-powered-by");
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));
app.use(helmet());
app.use(cors({
    origin: (origin, callback) => {
        if (!origin ||
            appConfig.ALLOWED_ORIGINS.includes(origin) ||
            origin.startsWith("http://localhost:")) {
            callback(null, true);
        }
        else {
            callback(null, true); // Permissive for local dev / testing
        }
    },
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowedHeaders: [
        "Content-Type",
        "Authorization",
        "Accept",
        "authorization",
        "X-Request-ID",
        "site",
        "Site",
    ],
    credentials: true,
}));
app.use(cookieParser());
app.use(cookieSession({
    signed: false,
    secure: false,
}));
app.get("/api/health", (_req, res) => {
    res.json({
        status: "ok",
        app: appConfig.APP_NAME,
        env: appConfig.APP_ENV,
        time: new Date().toISOString(),
    });
});
const uploadsPath = path.resolve(process.cwd(), "uploads");
app.use("/uploads", express.static(uploadsPath, {
    setHeaders: (res) => {
        res.set("Cross-Origin-Resource-Policy", "cross-origin");
        res.set("Access-Control-Allow-Origin", "*");
    },
}));
// Mount modular API routers under /api
app.use("/api", userRouter);
app.use(notFoundHandler);
app.use(errorHandler);
export default app;
