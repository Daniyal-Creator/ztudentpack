import { Router } from 'express'
import { register, login, forgotPassword, resetPassword } from '../controllers/auth.controller'
import { validate } from '../middleware/validate.middleware'
import { registerSchema, loginSchema, forgotPasswordSchema, resetPasswordSchema } from '../validators/auth.validator'

const router = Router()

// Auth routes
router.post('/register', validate(registerSchema), register)
router.post('/login', validate(loginSchema), login)
router.post('/forgot-password', validate(forgotPasswordSchema), forgotPassword)
router.post('/reset-password', validate(resetPasswordSchema), resetPassword)

export default router