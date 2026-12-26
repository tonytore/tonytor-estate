import { UserService } from "./user.service.js";
import appConfig from "../../config/app_config.js";
import catchAsync from "../../utils/helper/catch_async.js";
import { successResponse } from "../../utils/helper/response-helper.js";
export const UserController = {
    // --- Auth Actions ---
    signup: catchAsync(async (req, res) => {
        const photo = req.file?.filename
            ? `/uploads/users/${req.file.filename}`
            : null;
        const result = await UserService.register({
            ...req.body,
            photo,
        });
        res.cookie("accessToken", result.accessToken, appConfig.ACCESS_COOKIE_OPTIONS);
        res.cookie("refreshToken", result.refreshToken, appConfig.REFRESH_COOKIE_OPTIONS);
        return successResponse(req, res, "User registered successfully", { data: result }, 201);
    }),
    login: catchAsync(async (req, res) => {
        const { email, password } = req.body;
        const result = await UserService.login({ email, password });
        res.cookie("accessToken", result.accessToken, appConfig.ACCESS_COOKIE_OPTIONS);
        res.cookie("refreshToken", result.refreshToken, appConfig.REFRESH_COOKIE_OPTIONS);
        return successResponse(req, res, "Logged in successfully", {
            data: result,
        });
    }),
    refresh: catchAsync(async (req, res) => {
        const refreshToken = req.cookies?.refreshToken || req.body?.refreshToken;
        const tokens = await UserService.refreshAccessToken(refreshToken);
        res.cookie("accessToken", tokens.accessToken, appConfig.ACCESS_COOKIE_OPTIONS);
        res.cookie("refreshToken", tokens.refreshToken, appConfig.REFRESH_COOKIE_OPTIONS);
        return successResponse(req, res, "Token refreshed successfully", {
            data: tokens,
        });
    }),
    signout: catchAsync(async (req, res) => {
        const userId = req.user?.id || req.body?.userId;
        if (userId) {
            await UserService.logout(userId);
        }
        res.clearCookie("accessToken");
        res.clearCookie("refreshToken");
        return successResponse(req, res, "Logged out successfully", { data: null });
    }),
    changePassword: catchAsync(async (req, res) => {
        const userId = req.user?.id || req.body.userId;
        const result = await UserService.changePassword(userId, req.body.currentPassword, req.body.newPassword);
        return successResponse(req, res, result.message, { data: null });
    }),
    // --- User Administration ---
    getUsers: catchAsync(async (req, res) => {
        const users = await UserService.getAllUsers();
        return successResponse(req, res, "Users retrieved", { data: users });
    }),
    getUserById: catchAsync(async (req, res) => {
        const id = String(req.params.id);
        const user = await UserService.getUserById(id);
        return successResponse(req, res, "User found", { data: user });
    }),
    createUser: catchAsync(async (req, res) => {
        const newUser = await UserService.createUser(req.body);
        return successResponse(req, res, "User created successfully", { data: newUser }, 201);
    }),
    updateUser: catchAsync(async (req, res) => {
        const id = String(req.params.id);
        const updated = await UserService.updateUser(id, req.body);
        return successResponse(req, res, "User updated", { data: updated });
    }),
    deleteUser: catchAsync(async (req, res) => {
        const id = String(req.params.id);
        await UserService.deleteUser(id);
        return successResponse(req, res, "User deleted", { data: null });
    }),
};
