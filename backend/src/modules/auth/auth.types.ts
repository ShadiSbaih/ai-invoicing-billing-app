export interface PublicUser {
  id: string;
  email: string;
  name: string;
  created_at: Date;
  updated_at: Date;
}

declare module "express-serve-static-core" {
  interface Request {
    user?: PublicUser;
  }
}
