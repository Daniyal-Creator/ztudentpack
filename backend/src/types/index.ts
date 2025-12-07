import { Request } from 'express'

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string
        name: string
        email: string
      }
    }
  }
}

export interface AuthenticatedRequest extends Request {
  user: {
    id: string
    name: string
    email: string
  }
}