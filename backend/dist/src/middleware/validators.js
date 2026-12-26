import { StatusCodes } from "http-status-codes";
import { logger } from "../utils/logger/logger.js";
export const validate = (schema) => {
    return (req, res, next) => {
        const errors = {};
        const { error, value } = schema.validate({
            body: req.body,
            params: req.params,
            query: req.query,
            headers: req.headers,
        }, { abortEarly: false, allowUnknown: true, context: { user: req.user } });
        if (error) {
            error.details.forEach((err) => {
                // Normalize field path: strip the first segment (body/params/query/headers)
                const field = err.path.length > 1
                    ? String(err.path.slice(1).join("."))
                    : String(err.path[0] || "unknown");
                if (!errors[field])
                    errors[field] = [];
                // Push translated message
                errors[field].push(err.message);
            });
            // For validation errors, always return field-level details to the client.
            // We bypass the shared errorResponse helper here so that the `error`
            // payload is not stripped in production.
            logger.error(errors);
            res.status(StatusCodes.BAD_REQUEST).json({
                success: false,
                message: "Validation failed",
                error: errors,
            });
            return;
        }
        const updateRequestProperty = (key, data) => {
            if (!data)
                return;
            try {
                req[key] = data;
            }
            catch (error) {
                logger.error(error);
                Object.defineProperty(req, key, {
                    value: data,
                    writable: true,
                    enumerable: true,
                    configurable: true,
                });
            }
        };
        updateRequestProperty("body", value.body);
        updateRequestProperty("params", value.params);
        updateRequestProperty("query", value.query);
        next();
    };
};
