import { Router } from 'express'
import { getTeams, createTeam, inviteToTeam, updateTeamMemberRole, leaveTeam } from '../controllers/team.controller'
import { protect } from '../middleware/auth.middleware'

const router = Router()

// All team routes require authentication
router.use(protect)

// Team routes
router.get('/', getTeams as any)
router.post('/', createTeam as any)
router.post('/invite', inviteToTeam as any)
router.put('/members/role', updateTeamMemberRole as any)
router.delete('/:teamId/leave', leaveTeam as any)

export default router