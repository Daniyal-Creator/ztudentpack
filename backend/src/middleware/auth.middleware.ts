import { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

interface JwtPayload {
  userId: string
}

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

export const protect = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // Get token from header
    const authHeader = req.headers.authorization
    if (!authHeader?.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Not authorized - No token provided' })
    }

    const token = authHeader.split(' ')[1]

    // Check if token exists
    if (!token) {
      return res.status(401).json({ message: 'Not authorized - No token provided' })
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key') as JwtPayload

    // Get user from token
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        name: true,
        email: true
      }
    })

    if (!user) {
      return res.status(401).json({ message: 'Not authorized' })
    }

    // Add user to request
    req.user = {
      id: user.id,
      name: user.name || '',
      email: user.email
    }
    next()
  } catch (error) {
    console.error('Auth middleware error:', error)
    
    if (error instanceof jwt.JsonWebTokenError) {
      if (error.message === 'jwt malformed') {
        return res.status(401).json({ message: 'Not authorized - Invalid token format' })
      } else if (error.message === 'jwt expired') {
        return res.status(401).json({ message: 'Not authorized - Token expired' })
      } else {
        return res.status(401).json({ message: 'Not authorized - Invalid token' })
      }
    } else if (error instanceof jwt.TokenExpiredError) {
      return res.status(401).json({ message: 'Not authorized - Token expired' })
    } else {
      return res.status(401).json({ message: 'Not authorized' })
    }
  }
} 