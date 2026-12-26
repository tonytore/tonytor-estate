import { SafeUser } from "../utils/user.utils.js";

declare global {
  namespace Express {
    interface Request {
      user: SafeUser;
    }
  }
}
