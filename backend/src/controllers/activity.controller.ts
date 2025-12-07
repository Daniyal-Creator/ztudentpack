import { Request, Response } from 'express'
import { PrismaClient, ActivityType } from '@prisma/client'

const prisma = new PrismaClient()

export const getActivities = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Not authorized' })
    }

    const { limit = 20, offset = 0 } = req.query

    // Get activities from user and their teams
    const activities = await prisma.activity.findMany({
      where: {
        OR: [
          { userId: req.user.id },
          {
            team: {
              members: {
                some: {
                  userId: req.user.id
                }
              }
            }
          }
        ]
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true
          }
        },
        project: {
          select: {
            id: true,
            title: true
          }
        },
        task: {
          select: {
            id: true,
            title: true
          }
        },
        team: {
          select: {
            id: true,
            name: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      },
      take: Number(limit),
      skip: Number(offset)
    })

    res.json(activities)
  } catch (error) {
    console.error('Get activities error:', error)
    res.status(500).json({ message: 'Internal server error' })
  }
}

// Helper function to log activities
export const logActivity = async (
  userId: string,
  action: ActivityType,
  description: string,
  metadata?: any,
  projectId?: string,
  taskId?: string,
  teamId?: string
) => {
  try {
    await prisma.activity.create({
      data: {
        userId,
        action,
        description,
        metadata: metadata || null,
        projectId: projectId || null,
        taskId: taskId || null,
        teamId: teamId || null
      }
    })
  } catch (error) {
    console.error('Failed to log activity:', error)
  }
}