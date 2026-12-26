import { logger } from "../logger/logger.js";
export const successResponse = (req, res, message, data, statusCode = 200, resource) => {
    return res
        .json({
        success: true,
        message,
        data,
        resource,
    })
        .status(statusCode);
};
export const errorResponse = (req, res, message, error, statusCode = 400, resource) => {
    logger.error(error);
    return res.status(statusCode).json({
        success: false,
        message,
        error: error,
        resource,
    });
};
