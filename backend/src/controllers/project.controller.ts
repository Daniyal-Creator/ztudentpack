import { Request, Response } from 'express'
import { PrismaClient } from '@prisma/client'
import { logActivity } from './activity.controller'

const prisma = new PrismaClient()

export const getProjects = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Not authorized' })
    }

    const { teamId, status } = req.query

    const whereClause: any = {
      OR: [
        { creatorId: req.user.id },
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
    }

    if (teamId) {
      whereClause.teamId = teamId
    }

    if (status) {
      whereClause.status = status
    }

    const projects = await prisma.project.findMany({
      where: whereClause,
      include: {
        creator: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true
          }
        },
        team: {
          select: {
            id: true,
            name: true
          }
        },
        tasks: {
          select: {
            id: true,
            title: true,
            status: true,
            priority: true,
            dueDate: true,
            assignee: {
              select: {
                id: true,
                name: true,
                image: true
              }
            }
          }
        },
        files: {
          select: {
            id: true,
            name: true,
            size: true,
            type: true,
            createdAt: true
          }
        },
        _count: {
          select: {
            tasks: true,
            files: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    res.json(projects)
  } catch (error) {
    console.error('Get projects error:', error)
    res.status(500).json({ message: 'Internal server error' })
  }
}

export const createProject = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Not authorized' })
    }

    const { title, description, dueDate, teamId } = req.body

    if (!title) {
      return res.status(400).json({ message: 'Title is required' })
    }

    // Check if user has access to the team if teamId is provided
    if (teamId) {
      const teamMember = await prisma.teamMember.findFirst({
        where: {
          teamId,
          userId: req.user.id
        }
      })

      if (!teamMember) {
        return res.status(403).json({ message: 'Not a member of this team' })
      }
    }

    const project = await prisma.project.create({
      data: {
        title,
        description,
        dueDate: dueDate ? new Date(dueDate) : null,
        creatorId: req.user.id,
        teamId: teamId || null
      },
      include: {
        creator: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true
          }
        },
        team: {
          select: {
            id: true,
            name: true
          }
        },
        _count: {
          select: {
            tasks: true,
            files: true
          }
        }
      }
    })

    // Notify team members if project is created for a team
    if (teamId) {
      const teamMembers = await prisma.teamMember.findMany({
        where: {
          teamId,
          userId: { not: req.user.id }
        },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true
            }
          }
        }
      })

      for (const member of teamMembers) {
        await prisma.notification.create({
          data: {
            title: 'New Project Created',
            message: `A new project "${title}" has been created in your team`,
            type: 'PROJECT_INVITATION',
            userId: member.user.id
          }
        })
      }
    }

    // Log activity
    await logActivity(
      req.user!.id,
      'PROJECT_CREATED',
      `Created project "${title}"`,
      { projectTitle: title },
      project.id,
      undefined,
      teamId || undefined
    )

    res.status(201).json(project)
  } catch (error) {
    console.error('Create project error:', error)
    res.status(500).json({ message: 'Internal server error' })
  }
}

export const updateProject = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Not authorized' })
    }

    const { id } = req.params
    const { title, description, status, dueDate, teamId } = req.body

    // Check if user has permission to update this project
    const existingProject = await prisma.project.findFirst({
      where: {
        id,
        OR: [
          { creatorId: req.user.id },
          { 
            team: {
              members: {
                some: {
                  userId: req.user.id,
                  role: { in: ['OWNER', 'ADMIN'] }
                }
              }
            }
          }
        ]
      }
    })

    if (!existingProject) {
      return res.status(404).json({ message: 'Project not found or no permission' })
    }

    // Check if user has access to the new team if teamId is being updated
    if (teamId && teamId !== existingProject.teamId) {
      const teamMember = await prisma.teamMember.findFirst({
        where: {
          teamId,
          userId: req.user.id
        }
      })

      if (!teamMember) {
        return res.status(403).json({ message: 'Not a member of this team' })
      }
    }

    const updateData: any = {}
    if (title !== undefined) updateData.title = title
    if (description !== undefined) updateData.description = description
    if (status !== undefined) updateData.status = status
    if (dueDate !== undefined) updateData.dueDate = dueDate ? new Date(dueDate) : null
    if (teamId !== undefined) updateData.teamId = teamId

    const project = await prisma.project.update({
      where: { id },
      data: updateData,
      include: {
        creator: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true
          }
        },
        team: {
          select: {
            id: true,
            name: true
          }
        },
        _count: {
          select: {
            tasks: true,
            files: true
          }
        }
      }
    })

    // Log activity
    if (title !== undefined && title !== existingProject.title) {
      await logActivity(
        req.user!.id,
        'PROJECT_UPDATED',
        `Updated project title to "${title}"`,
        { oldTitle: existingProject.title, newTitle: title },
        project.id,
        undefined,
        project.teamId || undefined
      )
    }

    if (status !== undefined && status !== existingProject.status) {
      await logActivity(
        req.user!.id,
        status === 'COMPLETED' ? 'PROJECT_COMPLETED' : 'PROJECT_UPDATED',
        `Project marked as ${status}`,
        { oldStatus: existingProject.status, newStatus: status },
        project.id,
        undefined,
        project.teamId || undefined
      )
    }

    res.json(project)
  } catch (error) {
    console.error('Update project error:', error)
    res.status(500).json({ message: 'Internal server error' })
  }
}

export const deleteProject = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Not authorized' })
    }

    const { id } = req.params

    // Check if user has permission to delete this project
    const existingProject = await prisma.project.findFirst({
      where: {
        id,
        OR: [
          { creatorId: req.user.id },
          { 
            team: {
              members: {
                some: {
                  userId: req.user.id,
                  role: 'OWNER'
                }
              }
            }
          }
        ]
      }
    })

    if (!existingProject) {
      return res.status(404).json({ message: 'Project not found or no permission' })
    }

    await prisma.project.delete({
      where: { id }
    })

    // Log activity
    await logActivity(
      req.user!.id,
      'PROJECT_DELETED',
      `Deleted project "${existingProject.title}"`,
      { projectTitle: existingProject.title },
      existingProject.id,
      undefined,
      existingProject.teamId || undefined
    )

    res.json({ message: 'Project deleted successfully' })
  } catch (error) {
    console.error('Delete project error:', error)
    res.status(500).json({ message: 'Internal server error' })
  }
}

export const getProjectById = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Not authorized' })
    }

    const { id } = req.params

    const project = await prisma.project.findFirst({
      where: {
        id,
        OR: [
          { creatorId: req.user.id },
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
        creator: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true
          }
        },
        team: {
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
            }
          }
        },
        tasks: {
          include: {
            creator: {
              select: {
                id: true,
                name: true,
                image: true
              }
            },
            assignee: {
              select: {
                id: true,
                name: true,
                image: true
              }
            },
            _count: {
              select: {
                comments: true,
                files: true
              }
            }
          },
          orderBy: {
            createdAt: 'desc'
          }
        },
        files: {
          include: {
            uploader: {
              select: {
                id: true,
                name: true,
                image: true
              }
            }
          },
          orderBy: {
            createdAt: 'desc'
          }
        },
        _count: {
          select: {
            tasks: true,
            files: true
          }
        }
      }
    })

    if (!project) {
      return res.status(404).json({ message: 'Project not found' })
    }

    res.json(project)
  } catch (error) {
    console.error('Get project error:', error)
    res.status(500).json({ message: 'Internal server error' })
  }
}