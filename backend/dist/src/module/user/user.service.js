import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import appConfig from "../../config/app_config.js";
import { db } from "../../lib/prisma.js";
import { BadRequestError, NotFoundError, UnauthenticatedError, } from "../../utils/error/custom_error_handler.js";
export function generateTokens(user) {
    const accessToken = jwt.sign({ id: user.id, email: user.email }, appConfig.ACCESS_TOKEN_SECRET, { expiresIn: "15m" });
    const refreshToken = jwt.sign({ id: user.id, email: user.email }, appConfig.REFRESH_TOKEN_SECRET, { expiresIn: "7d" });
    return { accessToken, refreshToken };
}
export const UserService = {
    async register(payload) {
        const existing = await db.user.findUnique({
            where: { email: payload.email },
        });
        if (existing) {
            throw new BadRequestError("User with this email already exists", "UserService", "email");
        }
        const passwordHash = await bcrypt.hash(payload.password, 10);
        const user = await db.user.create({
            data: {
                username: payload.username,
                email: payload.email,
                password: passwordHash,
                photo: payload.photo || null,
                phone: payload.phone || null,
                isActive: true,
            },
        });
        const { accessToken, refreshToken } = generateTokens(user);
        await db.user.update({
            where: { id: user.id },
            data: { refreshToken },
        });
        return {
            user: {
                id: user.id,
                email: user.email,
                username: user.username,
                photo: user.photo,
                phone: user.phone,
            },
            accessToken,
            refreshToken,
        };
    },
    // async googleSignIn(payload: { name: string; email: string; photo: string }) {
    //   if (user) {
    //     const { accessToken, refreshToken } = generateTokens(user);
    //     res.cookie(
    //           "accessToken",
    //           accessToken,
    //           appConfig.ACCESS_COOKIE_OPTIONS,
    //         );
    //         res.cookie(
    //           "refreshToken",
    //           result.refreshToken,
    //           appConfig.REFRESH_COOKIE_OPTIONS,
    //         );
    //   } else {
    //     const generatePassword = Math.random().toString(36).slice(-8);
    //     const hashPass = await bcrypt.hash(generatePassword, 10);
    //     await db.user.create({
    //       data: {
    //         username:
    //           payload.name.split(" ").join("").toLowerCase() +
    //           Math.random().toString(36).slice(-4),
    //         email: payload.email,
    //         password: hashPass,
    //         photo: payload.photo,
    //       },
    //     });
    //     return {
    //       user: {
    //         id: user!.id,
    //         email: user!.email,
    //         username: user!.username,
    //         photo: user!.photo,
    //       },
    //     };
    //   }
    // },
    async login(payload) {
        const user = await db.user.findUnique({ where: { email: payload.email } });
        if (!user) {
            throw new UnauthenticatedError("Invalid email or password", "UserService");
        }
        if (!user.isActive) {
            throw new BadRequestError("Account is inactive. Please contact administration.", "UserService");
        }
        const isValidPassword = await bcrypt.compare(payload.password, user.password);
        if (!isValidPassword) {
            throw new UnauthenticatedError("Invalid email or password", "UserService");
        }
        const { accessToken, refreshToken } = generateTokens(user);
        await db.user.update({
            where: { id: user.id },
            data: { refreshToken },
        });
        return {
            user: {
                id: user.id,
                email: user.email,
                username: user.username,
                photo: user.photo,
                phone: user.phone,
            },
            accessToken,
            refreshToken,
        };
    },
    async refreshAccessToken(refreshToken) {
        if (!refreshToken) {
            throw new UnauthenticatedError("Refresh token missing", "UserService");
        }
        let payload;
        try {
            payload = jwt.verify(refreshToken, appConfig.REFRESH_TOKEN_SECRET);
        }
        catch {
            throw new UnauthenticatedError("Invalid or expired refresh token", "UserService");
        }
        const user = await db.user.findUnique({ where: { id: payload.id } });
        if (!user || user.refreshToken !== refreshToken) {
            throw new UnauthenticatedError("Session invalidated. Please sign in again", "UserService");
        }
        const tokens = generateTokens(user);
        await db.user.update({
            where: { id: user.id },
            data: { refreshToken: tokens.refreshToken },
        });
        return tokens;
    },
    async logout(userId) {
        await db.user.updateMany({
            where: { id: userId },
            data: { refreshToken: null },
        });
    },
    async changePassword(userId, currentPass, newPass) {
        const user = await db.user.findUnique({ where: { id: userId } });
        if (!user) {
            throw new NotFoundError("User not found", "UserService");
        }
        const valid = await bcrypt.compare(currentPass, user.password);
        if (!valid) {
            throw new BadRequestError("Current password incorrect", "UserService");
        }
        const newHash = await bcrypt.hash(newPass, 10);
        await db.user.update({
            where: { id: userId },
            data: { password: newHash },
        });
        return { message: "Password updated successfully" };
    },
    async getAllUsers() {
        return db.user.findMany({
            orderBy: { createdAt: "desc" },
            select: {
                id: true,
                username: true,
                email: true,
                photo: true,
                phone: true,
                isActive: true,
                createdAt: true,
                updatedAt: true,
            },
        });
    },
    async getUserById(id) {
        const user = await db.user.findUnique({
            where: { id },
            select: {
                id: true,
                username: true,
                email: true,
                photo: true,
                phone: true,
                isActive: true,
                createdAt: true,
                updatedAt: true,
            },
        });
        if (!user)
            throw new NotFoundError("User not found", "UserService");
        return user;
    },
    async createUser(payload) {
        const existing = await db.user.findUnique({
            where: { email: payload.email },
        });
        if (existing) {
            throw new BadRequestError("User with this email already exists", "UserService", "email");
        }
        const passwordHash = await bcrypt.hash(payload.password || "Password@123", 10);
        return db.user.create({
            data: {
                username: payload.username,
                email: payload.email,
                password: passwordHash,
                phone: payload.phone || null,
                isActive: true,
            },
            select: {
                id: true,
                username: true,
                email: true,
                phone: true,
                isActive: true,
                createdAt: true,
            },
        });
    },
    async updateUser(id, updates) {
        return db.user.update({
            where: { id },
            data: {
                ...(updates.username && { username: updates.username }),
                ...(updates.phone !== undefined && { phone: updates.phone }),
                ...(updates.isActive !== undefined && { isActive: updates.isActive }),
            },
            select: {
                id: true,
                username: true,
                email: true,
                phone: true,
                isActive: true,
                updatedAt: true,
            },
        });
    },
    async deleteUser(id) {
        return db.user.delete({ where: { id } });
    },
};
