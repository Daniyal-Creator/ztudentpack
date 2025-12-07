import { Router } from 'express'
import { protect } from '../middleware/auth.middleware'
import { getActivities } from '../controllers/activity.controller'

const router = Router()

// All activity routes require authentication
router.use(protect)

// GET /api/activities - Get activities for user and their teams
router.get('/', getActivities)

export default router