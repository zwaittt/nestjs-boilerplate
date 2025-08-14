export declare global {
  interface UserSession {
    email: string;
    uid: string;
    name: string;
  }
  type CtxType = import('@nestjs/common').ContextType | 'rmq';
  namespace Express {
    export interface Request {
      user: UserSession;
    }
  }
}
