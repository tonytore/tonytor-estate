import { Router } from "express";
import { UserController } from "./user.controller.js";
import { validate } from "@/src/middleware/validators.js";
import authMiddleware from "@/src/middleware/authenticator.js";
import {
  loginSchema,
  signupSchema,
  changePasswordSchema,
} from "./user.schema.js";
import { upload } from "@/src/utils/helper/multer.js";

const router = Router();

router.post(
  "/auth/signup",
  upload("users").single("photo"),
  validate(signupSchema),
  UserController.signup,
);
router.post("/auth/login", validate(loginSchema), UserController.login);
router.post("/auth/google", validate(signupSchema), UserController.google);

router.post("/auth/refresh", UserController.refresh);
router.post("/auth/signout", UserController.signout);
router.put(
  "/auth/change-password",
  authMiddleware,
  validate(changePasswordSchema),
  UserController.changePassword,
);

router.get("/auth/users", authMiddleware, UserController.getUsers);

router.get("/users", authMiddleware, UserController.getUsers);
router.post("/users", authMiddleware, UserController.createUser);
router.get("/users/:id", authMiddleware, UserController.getUserById);
router.patch("/users/:id", authMiddleware, UserController.updateUser);
router.delete("/users/:id", authMiddleware, UserController.deleteUser);

export { router as userRouter };
