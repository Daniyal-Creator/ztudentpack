import { Response } from 'express'
import { PrismaClient } from '@prisma/client'
import { AuthenticatedRequest } from '../types'

const prisma = new PrismaClient()

export const getFiles = async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Not authorized' })
    }

    const { projectId, taskId } = req.query

    const whereClause: any = {
      uploaderId: req.user.id
    }

    if (projectId) {
      whereClause.projectId = projectId
    }

    if (taskId) {
      whereClause.taskId = taskId
    }

    const files = await prisma.file.findMany({
      where: whereClause,
      include: {
        uploader: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true
          }
        },
        task: {
          select: {
            id: true,
            title: true
          }
        },
        project: {
          select: {
            id: true,
            title: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    res.json(files)
  } catch (error) {
    console.error('Get files error:', error)
    res.status(500).json({ message: 'Internal server error' })
  }
}

export const uploadFile = async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Not authorized' })
    }

    const { name, url, size, type, projectId, taskId } = req.body

    if (!name || !url || !size || !type) {
      return res.status(400).json({ message: 'Name, URL, size, and type are required' })
    }

    // Check if user has access to project/task
    if (projectId) {
      const project = await prisma.project.findFirst({
        where: {
          id: projectId,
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
      })

      if (!project) {
        return res.status(403).json({ message: 'No access to this project' })
      }
    }

    if (taskId) {
      const task = await prisma.task.findFirst({
        where: {
          id: taskId,
          OR: [
            { creatorId: req.user.id },
            { assigneeId: req.user.id }
          ]
        }
      })

      if (!task) {
        return res.status(403).json({ message: 'No access to this task' })
      }
    }

    const file = await prisma.file.create({
      data: {
        name,
        url,
        size: parseInt(size),
        type,
        uploaderId: req.user.id,
        projectId: projectId || null,
        taskId: taskId || null
      },
      include: {
        uploader: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true
          }
        }
      }
    })

    res.status(201).json(file)
  } catch (error) {
    console.error('Upload file error:', error)
    res.status(500).json({ message: 'Internal server error' })
  }
}

export const deleteFile = async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Not authorized' })
    }

    const { id } = req.params

    // Check if file exists and user has permission
    const file = await prisma.file.findFirst({
      where: {
        id,
        uploaderId: req.user.id
      }
    })

    if (!file) {
      return res.status(404).json({ message: 'File not found or no permission' })
    }

    await prisma.file.delete({
      where: { id }
    })

    res.json({ message: 'File deleted successfully' })
  } catch (error) {
    console.error('Delete file error:', error)
    res.status(500).json({ message: 'Internal server error' })
  }
}

export const updateFile = async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Not authorized' })
    }

    const { id } = req.params
    const { name } = req.body

    // Check if file exists and user has permission
    const file = await prisma.file.findFirst({
      where: {
        id,
        uploaderId: req.user.id
      }
    })

    if (!file) {
      return res.status(404).json({ message: 'File not found or no permission' })
    }

    const updatedFile = await prisma.file.update({
      where: { id },
      data: { name },
      include: {
        uploader: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true
          }
        }
      }
    })

    res.json(updatedFile)
  } catch (error) {
    console.error('Update file error:', error)
    res.status(500).json({ message: 'Internal server error' })
  }
}

export const getFileById = async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Not authorized' })
    }

    const { id } = req.params

    const file = await prisma.file.findFirst({
      where: {
        id,
        OR: [
          { uploaderId: req.user.id },
          { 
            task: {
              OR: [
                { creatorId: req.user.id },
                { assigneeId: req.user.id }
              ]
            }
          },
          {
            project: {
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
          }
        ]
      },
      include: {
        uploader: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true
          }
        },
        task: {
          select: {
            id: true,
            title: true,
            status: true
          }
        },
        project: {
          select: {
            id: true,
            title: true,
            status: true
          }
        }
      }
    })

    if (!file) {
      return res.status(404).json({ message: 'File not found or no permission' })
    }

    res.json(file)
  } catch (error) {
    console.error('Get file error:', error)
    res.status(500).json({ message: 'Internal server error' })
  }
}