import { Response } from 'express'
import { PrismaClient } from '@prisma/client'
import { AuthenticatedRequest } from '../types'
import { logActivity } from './activity.controller'

const prisma = new PrismaClient()

export const getTeams = async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Not authorized' })
    }

    const teams = await prisma.team.findMany({
      where: {
        members: {
          some: {
            userId: req.user.id
          }
        }
      },
      include: {
        members: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                image: true
              }
            }
          }
        },
        projects: {
          select: {
            id: true,
            title: true,
            status: true,
            dueDate: true,
            createdAt: true
          }
        },
        _count: {
          select: {
            members: true,
            projects: true
          }
        }
      }
    })

    res.json(teams)
  } catch (error) {
    console.error('Get teams error:', error)
    res.status(500).json({ message: 'Internal server error' })
  }
}

export const createTeam = async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Not authorized' })
    }

    const { name, description } = req.body

    if (!name) {
      return res.status(400).json({ message: 'Team name is required' })
    }

    const team = await prisma.team.create({
      data: {
        name,
        description
      }
    })

    // Add creator as team owner
    await prisma.teamMember.create({
      data: {
        userId: req.user.id,
        teamId: team.id,
        role: 'OWNER'
      }
    })

    const createdTeam = await prisma.team.findUnique({
      where: { id: team.id },
      include: {
        members: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                image: true
              }
            }
          }
        },
        projects: {
          select: {
            id: true,
            title: true,
            status: true,
            dueDate: true,
            createdAt: true
          }
        },
        _count: {
          select: {
            members: true,
            projects: true
          }
        }
      }
    })

    // Log activity
    await logActivity(
      req.user!.id,
      'TEAM_CREATED',
      `Created team "${name}"`,
      { teamName: name },
      undefined,
      undefined,
      team.id
    )

    res.status(201).json(createdTeam)
  } catch (error) {
    console.error('Create team error:', error)
    res.status(500).json({ message: 'Internal server error' })
  }
}

export const inviteToTeam = async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Not authorized' })
    }

    const { teamId, email } = req.body

    if (!teamId || !email) {
      return res.status(400).json({ message: 'Team ID and email are required' })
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
      return res.status(403).json({ message: 'Only team owners and admins can invite members' })
    }

    // Check if user exists
    const userToInvite = await prisma.user.findUnique({
      where: { email }
    })

    if (!userToInvite) {
      return res.status(404).json({ message: 'User not found' })
    }

    // Check if user is already a member
    const existingMembership = await prisma.teamMember.findFirst({
      where: {
        teamId,
        userId: userToInvite.id
      }
    })

    if (existingMembership) {
      return res.status(400).json({ message: 'User is already a team member' })
    }

    // Add user to team
    await prisma.teamMember.create({
      data: {
        userId: userToInvite.id,
        teamId,
        role: 'MEMBER'
      }
    })

    // Create notification
    await prisma.notification.create({
      data: {
        title: 'Team Invitation',
        message: `You have been invited to join a team`,
        type: 'PROJECT_INVITATION',
        userId: userToInvite.id
      }
    })

    // Log activity
    await logActivity(
      req.user!.id,
      'TEAM_MEMBER_ADDED',
      `Invited ${userToInvite.name} to team`,
      { teamId, invitedUserId: userToInvite.id, invitedUserName: userToInvite.name },
      undefined,
      undefined,
      teamId
    )

    res.status(201).json({ message: 'User invited successfully' })
  } catch (error) {
    console.error('Invite to team error:', error)
    res.status(500).json({ message: 'Internal server error' })
  }
}

export const updateTeamMemberRole = async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Not authorized' })
    }

    const { teamId, userId, role } = req.body

    if (!teamId || !userId || !role) {
      return res.status(400).json({ message: 'Team ID, user ID, and role are required' })
    }

    // Check if user is team owner
    const membership = await prisma.teamMember.findFirst({
      where: {
        teamId,
        userId: req.user.id,
        role: 'OWNER'
      }
    })

    if (!membership) {
      return res.status(403).json({ message: 'Only team owners can update member roles' })
    }

    // Update member role
    await prisma.teamMember.updateMany({
      where: {
        teamId,
        userId
      },
      data: { role }
    })

    // Log activity
    await logActivity(
      req.user!.id,
      'TEAM_MEMBER_ADDED',
      `Updated member role to ${role}`,
      { teamId, userId, newRole: role },
      undefined,
      undefined,
      teamId
    )

    res.json({ message: 'Member role updated successfully' })
  } catch (error) {
    console.error('Update team member role error:', error)
    res.status(500).json({ message: 'Internal server error' })
  }
}

export const leaveTeam = async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Not authorized' })
    }

    const { teamId } = req.params

    // Check if user is a member
    const membership = await prisma.teamMember.findFirst({
      where: {
        teamId,
        userId: req.user.id
      }
    })

    if (!membership) {
      return res.status(404).json({ message: 'Team membership not found' })
    }

    // Check if user is the owner
    if (membership.role === 'OWNER') {
      // Check if there are other members
      const memberCount = await prisma.teamMember.count({
        where: {
          teamId,
          userId: { not: req.user.id }
        }
      })

      if (memberCount > 0) {
        return res.status(400).json({ message: 'Team owners cannot leave. Transfer ownership first' })
      }
    }

    // Remove user from team
    await prisma.teamMember.delete({
      where: {
        userId_teamId: {
          userId: req.user.id,
          teamId
        }
      }
    })

    // Log activity
    await logActivity(
      req.user!.id,
      'TEAM_MEMBER_REMOVED',
      `Left team`,
      { teamId },
      undefined,
      undefined,
      teamId
    )

    res.json({ message: 'Left team successfully' })
  } catch (error) {
    console.error('Leave team error:', error)
    res.status(500).json({ message: 'Internal server error' })
  }
}