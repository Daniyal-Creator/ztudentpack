import { Router } from 'express'
import { protect } from '../middleware/auth.middleware'
import {
  getInvitations,
  sendInvitation,
  respondToInvitation,
  cancelInvitation
} from '../controllers/team-invitation.controller'

const router = Router()

// All team invitation routes require authentication
router.use(protect)

// GET /api/team-invitations - Get invitations for current user
router.get('/', getInvitations)

// POST /api/team-invitations/send - Send invitation
router.post('/send', sendInvitation)

// PUT /api/team-invitations/respond - Respond to invitation
router.put('/respond', respondToInvitation)

// DELETE /api/team-invitations/:id - Cancel invitation
router.delete('/:id', cancelInvitation)

export default router