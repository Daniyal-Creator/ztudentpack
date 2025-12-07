import { Request, Response } from 'express'
import { PrismaClient } from '@prisma/client'
import { logActivity } from './activity.controller'

const prisma = new PrismaClient()

export const getInvitations = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Not authorized' })
    }

    const invitations = await prisma.teamInvitation.findMany({
      where: {
        email: req.user.email
      },
      include: {
        team: {
          select: {
            id: true,
            name: true,
            description: true
          }
        },
        inviter: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    res.json(invitations)
  } catch (error) {
    console.error('Get invitations error:', error)
    res.status(500).json({ message: 'Internal server error' })
  }
}

export const sendInvitation = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Not authorized' })
    }

    const { email, teamId } = req.body

    if (!email || !teamId) {
      return res.status(400).json({ message: 'Email and team ID are required' })
    }

    // Check if user is team owner or admin
    const membership = await prisma.teamMember.findFirst({
      where: {
        teamId,
        userId: req.user.id,
        role: {
          in: ['OWNER', 'ADMIN']
        }
      }
    })

    if (!membership) {
      return res.status(403).json({ message: 'Only team owners and admins can send invitations' })
    }

    // Check if team exists
    const team = await prisma.team.findUnique({
      where: { id: teamId }
    })

    if (!team) {
      return res.status(404).json({ message: 'Team not found' })
    }

    // Check if user already exists
    const userToInvite = await prisma.user.findUnique({
      where: { email }
    })

    if (!userToInvite) {
      return res.status(404).json({ message: 'User not found' })
    }

    // Check if user is already a team member
    const existingMembership = await prisma.teamMember.findFirst({
      where: {
        teamId,
        userId: userToInvite.id
      }
    })

    if (existingMembership) {
      return res.status(400).json({ message: 'User is already a team member' })
    }

    // Check if there's already a pending invitation
    const existingInvitation = await prisma.teamInvitation.findFirst({
      where: {
        email,
        teamId,
        status: 'PENDING'
      }
    })

    if (existingInvitation) {
      return res.status(400).json({ message: 'Invitation already sent' })
    }

    // Create invitation
    const invitation = await prisma.teamInvitation.create({
      data: {
        email,
        role: 'MEMBER',
        teamId,
        invitedBy: req.user.id
      },
      include: {
        team: {
          select: {
            id: true,
            name: true
          }
        },
        inviter: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      }
    })

    // Log activity
    await logActivity(
      req.user.id,
      'TEAM_MEMBER_ADDED',
      `Invited ${email} to team "${team.name}"`,
      { teamId, invitedEmail: email },
      undefined,
      undefined,
      teamId
    )

    // TODO: Send email invitation here

    res.status(201).json(invitation)
  } catch (error) {
    console.error('Send invitation error:', error)
    res.status(500).json({ message: 'Internal server error' })
  }
}

export const respondToInvitation = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Not authorized' })
    }

    const { invitationId, action } = req.body

    if (!invitationId || !action) {
      return res.status(400).json({ message: 'Invitation ID and action are required' })
    }

    if (!['ACCEPTED', 'REJECTED'].includes(action)) {
      return res.status(400).json({ message: 'Invalid action' })
    }

    // Find invitation
    const invitation = await prisma.teamInvitation.findFirst({
      where: {
        id: invitationId,
        email: req.user.email,
        status: 'PENDING'
      },
      include: {
        team: {
          select: {
            id: true,
            name: true
          }
        },
        inviter: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      }
    })

    if (!invitation) {
      return res.status(404).json({ message: 'Invitation not found' })
    }

    // Update invitation status
    const updatedInvitation = await prisma.teamInvitation.update({
      where: { id: invitationId },
      data: {
        status: action as 'ACCEPTED' | 'REJECTED'
      }
    })

    if (action === 'ACCEPTED') {
      // Add user to team
      await prisma.teamMember.create({
        data: {
          userId: req.user.id,
          teamId: invitation.teamId,
          role: invitation.role
        }
      })

      // Log activity
      await logActivity(
        req.user.id,
        'TEAM_MEMBER_ADDED',
        `Joined team "${invitation.team.name}"`,
        { teamId },
        undefined,
        undefined,
        invitation.teamId
      )
    } else {
      // Log activity
      await logActivity(
        req.user.id,
        'TEAM_MEMBER_REMOVED',
        `Rejected invitation to team "${invitation.team.name}"`,
        { teamId },
        undefined,
        undefined,
        invitation.teamId
      )
    }

    res.json({ message: `Invitation ${action.toLowerCase()} successfully`, invitation: updatedInvitation })
  } catch (error) {
    console.error('Respond to invitation error:', error)
    res.status(500).json({ message: 'Internal server error' })
  }
}

export const cancelInvitation = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Not authorized' })
    }

    const { invitationId } = req.params

    // Find invitation
    const invitation = await prisma.teamInvitation.findFirst({
      where: {
        id: invitationId,
        invitedBy: req.user.id,
        status: 'PENDING'
      }
    })

    if (!invitation) {
      return res.status(404).json({ message: 'Invitation not found' })
    }

    // Update invitation status
    await prisma.teamInvitation.update({
      where: { id: invitationId },
      data: {
        status: 'EXPIRED'
      }
    })

    res.json({ message: 'Invitation cancelled successfully' })
  } catch (error) {
    console.error('Cancel invitation error:', error)
    res.status(500).json({ message: 'Internal server error' })
  }
}