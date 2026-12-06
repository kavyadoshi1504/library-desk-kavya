import 'express-session';
export interface AuthUser {
  id: number;
  email: string;
  role: string;
  memberId: number | null;
  permission: string[];
}
declare module 'express-session' {
  interface SessionData {
    userId: number;
  }
}
declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace -- Express types can only be extended this way
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}
