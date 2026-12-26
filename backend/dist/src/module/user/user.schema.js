import Joi from "joi";
import { emailValidator, fileValidator, passwordValidator, stringValidator, } from "../../shared/schema.js";
export const signupSchema = Joi.object({
    params: Joi.object().length(0),
    query: Joi.object().length(0),
    body: Joi.object({
        username: stringValidator(2, 50),
        email: emailValidator(),
        password: passwordValidator("Password"),
        photo: fileValidator(),
        phone: Joi.string().allow(null, "").optional(),
    }),
});
export const loginSchema = Joi.object({
    params: Joi.object().length(0),
    query: Joi.object().length(0),
    body: Joi.object({
        email: emailValidator(),
        password: Joi.string().required().messages({
            "any.required": "validation.required",
            "string.empty": "validation.empty",
        }),
    }),
});
export const changePasswordSchema = Joi.object({
    params: Joi.object().length(0),
    query: Joi.object().length(0),
    body: Joi.object({
        currentPassword: Joi.string().required(),
        newPassword: passwordValidator("New Password"),
        userId: Joi.string().optional(),
    }),
});
