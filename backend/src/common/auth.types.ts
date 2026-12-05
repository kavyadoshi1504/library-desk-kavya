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
        userId: number
    }
}
declare global {
    namespace Express {
        interface Request {
            user?: AuthUser
        }
    }
}