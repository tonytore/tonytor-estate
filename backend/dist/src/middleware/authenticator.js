import { UnauthenticatedError } from "../utils/error/custom_error_handler.js";
import jwt from "jsonwebtoken";
import appConfig from "../config/app_config.js";
const { ACCESS_TOKEN_SECRET } = appConfig;
export default async function authMiddleware(req, _res, next) {
    const accessToken = req.cookies?.accessToken || req.headers.authorization?.split(" ")[1];
    if (!accessToken) {
        throw new UnauthenticatedError("Please log in to access this resource", "AuthMiddleware");
    }
    try {
        const payload = jwt.verify(accessToken, ACCESS_TOKEN_SECRET);
        req.user = payload.user || payload;
        return next();
    }
    catch (error) {
        if (error instanceof jwt.TokenExpiredError) {
            throw new UnauthenticatedError("Session expired. Please log in again", "AuthMiddleware");
        }
        if (error instanceof jwt.JsonWebTokenError) {
            throw new UnauthenticatedError("Invalid token. Please log in again", "AuthMiddleware");
        }
        throw error;
    }
}
export async function optAuthMiddleware(req, _res, next) {
    const accessToken = req.cookies?.accessToken || req.headers.authorization?.split(" ")[1];
    if (!accessToken) {
        return next();
    }
    try {
        const payload = jwt.verify(accessToken, ACCESS_TOKEN_SECRET);
        req.user = payload.user || payload;
        return next();
    }
    catch {
        return next();
    }
}
