import { UnauthenticatedError } from "../utils/error/custom_error_handler.js";
const RequireAuth = (req, res, next) => {
    if (!req.user) {
        throw new UnauthenticatedError("Not authorized", "RequireAuth");
    }
    next();
};
export default RequireAuth;
