import { Request, Response } from "express";
import { generateTokens, UserService } from "./user.service.js";
import appConfig from "@/src/config/app_config.js";
import catchAsync from "@/src/utils/helper/catch_async.js";
import { successResponse } from "@/src/utils/helper/response-helper.js";
import { db } from "@/src/lib/prisma.js";
import bcrypt from "bcrypt";

export const UserController = {
  // --- Auth Actions ---
  signup: catchAsync(async (req: Request, res: Response) => {
    const { username, email, password, phone } = req.body;
    const photo = req.file?.filename
      ? `/uploads/users/${req.file.filename}`
      : null;
    const result = await UserService.register({
      username,
      email,
      password,
      phone,
      photo,
    });

    // res.cookie(
    //   "accessToken",
    //   result.accessToken,
    //   appConfig.ACCESS_COOKIE_OPTIONS,
    // );
    // res.cookie(
    //   "refreshToken",
    //   result.refreshToken,
    //   appConfig.REFRESH_COOKIE_OPTIONS,
    // );
    return successResponse(
      req,
      res,
      "User registered successfully",
      { data: result },
      201,
    );
  }),

  google: catchAsync(async (req: Request, res: Response) => {
    const { name, email, photo } = req.body;
    // const result = await UserService.googleSignIn({
    //   name,
    //   email,
    //   photo: photo ? photo : "",
    // });

    const user = await db.user.findUnique({ where: { email } });
    if (user) {
      const { accessToken, refreshToken } = generateTokens(user);
      const { password, ...rest } = user;
      void password;
      const result = {
        current_user: {
          user: {
            id: user.id,
            email,
            username: name,
            photo,
            isActive: user.isActive,
            refreshToken,
            createdAt: user.createdAt,
            updatedAt: user.updatedAt
          },
          accessToken,
        },
      };
      res
        .cookie("accessToken", accessToken, appConfig.ACCESS_COOKIE_OPTIONS)
        .status(200)
        .json(result);
      return successResponse(
        req,
        res,
        "User login successfully",
        { data: rest },
        201,
      );
    } else {
      const generatePassword = Math.random().toString(36).slice(-8);
      const hashPass = await bcrypt.hash(generatePassword, 10);

      const newUser = await db.user.create({
        data: {
          username: name.split(" ").join(" ").toLowerCase(),
          email: email,
          password: hashPass,
          photo,
        },
      });

      const { accessToken, refreshToken } = generateTokens(newUser);
      const { password, ...rest } = newUser;
      void password;
          const result = {
        current_user: {
          user: {
            id: newUser.id,
            email,
            username: name,
            photo,
            isActive: newUser.isActive,
            refreshToken,
            createdAt: newUser.createdAt,
            updatedAt: newUser.updatedAt
          },
          accessToken,
        },
      };
      res
        .cookie("accessToken", accessToken, appConfig.ACCESS_COOKIE_OPTIONS)
        .status(200)
        .json(result);

      return successResponse(
        req,
        res,
        "User login successfully",
        { data: rest },
        201,
      );
    }
  }),

  login: catchAsync(async (req: Request, res: Response) => {
    const { email, password } = req.body;
    const result = await UserService.login({ email, password });

    res.cookie(
      "accessToken",
      result.accessToken,
      appConfig.ACCESS_COOKIE_OPTIONS,
    );
    res.cookie(
      "refreshToken",
      result.refreshToken,
      appConfig.REFRESH_COOKIE_OPTIONS,
    );
    return successResponse(req, res, "Logged in successfully", {
      data: result,
    });
  }),

  refresh: catchAsync(async (req: Request, res: Response) => {
    const refreshToken = req.cookies?.refreshToken || req.body?.refreshToken;
    const tokens = await UserService.refreshAccessToken(refreshToken);

    res.cookie(
      "accessToken",
      tokens.accessToken,
      appConfig.ACCESS_COOKIE_OPTIONS,
    );
    res.cookie(
      "refreshToken",
      tokens.refreshToken,
      appConfig.REFRESH_COOKIE_OPTIONS,
    );
    return successResponse(req, res, "Token refreshed successfully", {
      data: tokens,
    });
  }),

  signout: catchAsync(async (req: Request, res: Response) => {
    const userId = (req as any).user?.id || req.body?.userId;
    if (userId) {
      await UserService.logout(userId);
    }
    res.clearCookie("accessToken");
    res.clearCookie("refreshToken");
    return successResponse(req, res, "Logged out successfully", { data: null });
  }),

  changePassword: catchAsync(async (req: Request, res: Response) => {
    const userId = (req as any).user?.id || req.body.userId;
    const result = await UserService.changePassword(
      userId,
      req.body.currentPassword,
      req.body.newPassword,
    );
    return successResponse(req, res, result.message, { data: null });
  }),

  // --- User Administration ---
  getUsers: catchAsync(async (req: Request, res: Response) => {
    const users = await UserService.getAllUsers();
    return successResponse(req, res, "Users retrieved", { data: users });
  }),

  getUserById: catchAsync(async (req: Request, res: Response) => {
    const id = String(req.params.id);
    const user = await UserService.getUserById(id);
    return successResponse(req, res, "User found", { data: user });
  }),

  createUser: catchAsync(async (req: Request, res: Response) => {
    const newUser = await UserService.createUser(req.body);
    return successResponse(
      req,
      res,
      "User created successfully",
      { data: newUser },
      201,
    );
  }),

  updateUser: catchAsync(async (req: Request, res: Response) => {
    const id = String(req.params.id);
    const updated = await UserService.updateUser(id, req.body);
    return successResponse(req, res, "User updated", { data: updated });
  }),

  deleteUser: catchAsync(async (req: Request, res: Response) => {
    const id = String(req.params.id);
    await UserService.deleteUser(id);
    return successResponse(req, res, "User deleted", { data: null });
  }),
};
