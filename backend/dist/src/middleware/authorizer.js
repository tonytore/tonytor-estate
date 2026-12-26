// import type { Request, Response, NextFunction } from "express";
// import {
//   ForbiddenError,
//   UnauthenticatedError,
// } from "../utils/error/custom_error_handler.js";
// import { ROLE } from "../generated/prisma/enums.js";
// import { hasRoleAccess } from "../utils/helper/role_access.js";
export {};
// export function authorize(allowedRoles: Array<ROLE>) {
//   return (req: Request, _res: Response, next: NextFunction) => {
//     const user = req.user;
//     if (!user) {
//       throw new UnauthenticatedError(
//         "Please log in to continue",
//         "authorize middleware",
//       );
//     }
//     if (!hasRoleAccess(user.role, allowedRoles)) {
//       throw new ForbiddenError(
//         "You don't have permission to perform this action",
//         "authorize middleware",
//       );
//     }
//     next();
//   };
// }
