declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        email: string;
        username?: string;
        lastName?: string;
        photo?: string | null;
        phone?: string | null;
      };
    }
  }
}

export {};
