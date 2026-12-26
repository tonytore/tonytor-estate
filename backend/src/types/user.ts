export type User = {
  id: string;
  username: string;
  photo: string | null;
  email: string;
  password: string;
  refreshToken: string | null;
  createdAt: Date;
  updatedAt: Date;
};

export type UserService = User;
