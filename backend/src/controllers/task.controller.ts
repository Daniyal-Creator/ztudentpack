import { Request, Response } from 'express'
import { PrismaClient } from '@prisma/client'
import { logActivity } from './activity.controller'

const prisma = new PrismaClient()

export const getTasks = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Not authorized' })
    }

    const { projectId, teamId, status } = req.query

    const whereClause: any = {
      OR: [
        { creatorId: req.user.id },
        { assigneeId: req.user.id }
      ]
    }

    if (projectId) {
      whereClause.projectId = projectId
    }

    if (teamId) {
      whereClause.teamId = teamId
    }

    if (status) {
      whereClause.status = status
    }

    const tasks = await prisma.task.findMany({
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
        assignee: {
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
        team: {
          select: {
            id: true,
            name: true
          }
        },
        files: true,
        comments: {
          include: {
            author: {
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
        },
        _count: {
          select: {
            comments: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    res.json(tasks)
  } catch (error) {
    console.error('Get tasks error:', error)
    res.status(500).json({ message: 'Internal server error' })
  }
}

export const createTask = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Not authorized' })
    }

    const { title, description, priority, dueDate, projectId, teamId, assigneeId } = req.body

    if (!title) {
      return res.status(400).json({ message: 'Title is required' })
    }

    const task = await prisma.task.create({
      data: {
        title,
        description,
        priority: priority || 'MEDIUM',
        dueDate: dueDate ? new Date(dueDate) : null,
        creatorId: req.user.id,
        projectId: projectId || null,
        teamId: teamId || null,
        assigneeId: assigneeId || null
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
        assignee: {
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
        team: {
          select: {
            id: true,
            name: true
          }
        }
      }
    })

    // Create notification for assignee
    if (assigneeId && assigneeId !== req.user.id) {
      await prisma.notification.create({
        data: {
          title: 'New Task Assigned',
          message: `You have been assigned a new task: ${title}`,
          type: 'TASK_ASSIGNED',
          userId: assigneeId
        }
      })
    }

    // Log activity
    await logActivity(
      req.user!.id,
      'TASK_CREATED',
      `Created task "${title}"`,
      { taskTitle: title, priority },
      undefined,
      task.id,
      teamId || undefined
    )

    res.status(201).json(task)
  } catch (error) {
    console.error('Create task error:', error)
    res.status(500).json({ message: 'Internal server error' })
  }
}

export const updateTask = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Not authorized' })
    }

    const { id } = req.params
    const { title, description, status, priority, dueDate, assigneeId } = req.body

    // Check if user has permission to update this task
    const existingTask = await prisma.task.findFirst({
      where: {
        id,
        OR: [
          { creatorId: req.user.id },
          { assigneeId: req.user.id }
        ]
      }
    })

    if (!existingTask) {
      return res.status(404).json({ message: 'Task not found or no permission' })
    }

    const updateData: any = {}
    if (title !== undefined) updateData.title = title
    if (description !== undefined) updateData.description = description
    if (status !== undefined) updateData.status = status
    if (priority !== undefined) updateData.priority = priority
    if (dueDate !== undefined) updateData.dueDate = dueDate ? new Date(dueDate) : null
    if (assigneeId !== undefined) updateData.assigneeId = assigneeId

    const task = await prisma.task.update({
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
        assignee: {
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
        team: {
          select: {
            id: true,
            name: true
          }
        }
      }
    })

    // Create notification if task is completed
    if (status === 'COMPLETED' && existingTask.status !== 'COMPLETED' && existingTask.creatorId !== req.user.id) {
      await prisma.notification.create({
        data: {
          title: 'Task Completed',
          message: `Task "${title}" has been marked as completed`,
          type: 'TASK_COMPLETED',
          userId: existingTask.creatorId
        }
      })
    }

    // Log activity
    if (status === 'COMPLETED' && existingTask.status !== 'COMPLETED') {
      await logActivity(
        req.user!.id,
        'TASK_COMPLETED',
        `Completed task "${title}"`,
        { taskTitle: title },
        existingTask.projectId || undefined,
        existingTask.id,
        existingTask.teamId || undefined
      )
    }

    if (assigneeId !== undefined && assigneeId !== existingTask.assigneeId) {
      await logActivity(
        req.user!.id,
        'TASK_ASSIGNED',
        `Assigned task "${title}" to user`,
        { taskTitle: title, assigneeId },
        existingTask.projectId || undefined,
        existingTask.id,
        existingTask.teamId || undefined
      )
    }

    res.json(task)
  } catch (error) {
    console.error('Update task error:', error)
    res.status(500).json({ message: 'Internal server error' })
  }
}

export const deleteTask = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Not authorized' })
    }

    const { id } = req.params

    // Check if user has permission to delete this task
    const existingTask = await prisma.task.findFirst({
      where: {
        id,
        OR: [
          { creatorId: req.user.id }
        ]
      }
    })

    if (!existingTask) {
      return res.status(404).json({ message: 'Task not found or no permission' })
    }

    await prisma.task.delete({
      where: { id }
    })

    // Log activity
    await logActivity(
      req.user!.id,
      'TASK_DELETED',
      `Deleted task "${existingTask.title}"`,
      { taskTitle: existingTask.title },
      existingTask.projectId || undefined,
      existingTask.id,
      existingTask.teamId || undefined
    )

    res.json({ message: 'Task deleted successfully' })
  } catch (error) {
    console.error('Delete task error:', error)
    res.status(500).json({ message: 'Internal server error' })
  }
}

export const addComment = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Not authorized' })
    }

    const { taskId } = req.params
    const { content } = req.body

    if (!content) {
      return res.status(400).json({ message: 'Content is required' })
    }

    // Check if task exists and user has access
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
      return res.status(404).json({ message: 'Task not found or no permission' })
    }

    const comment = await prisma.comment.create({
      data: {
        content,
        authorId: req.user.id,
        taskId
      },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true
          }
        }
      }
    })

    // Create notification for task creator/assignee
    const notificationUserId = task.creatorId === req.user.id ? task.assigneeId : task.creatorId
    if (notificationUserId && notificationUserId !== req.user.id) {
      await prisma.notification.create({
        data: {
          title: 'New Comment',
          message: `A new comment was added to task: ${task.title}`,
          type: 'COMMENT_ADDED',
          userId: notificationUserId
        }
      })
    }

    // Log activity
    await logActivity(
      req.user!.id,
      'COMMENT_ADDED',
      `Added comment to task "${task.title}"`,
      { taskTitle: task.title, commentContent: content },
      task.projectId || undefined,
      task.id,
      task.teamId || undefined
    )

    res.status(201).json(comment)
  } catch (error) {
    console.error('Add comment error:', error)
    res.status(500).json({ message: 'Internal server error' })
  }
}

export const addTaskDependency = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Not authorized' })
    }

    const { taskId, dependsOnTaskId } = req.body

    if (!taskId || !dependsOnTaskId) {
      return res.status(400).json({ message: 'Task ID and dependency task ID are required' })
    }

    // Check if both tasks exist and user has access
    const [task, dependsOnTask] = await Promise.all([
      prisma.task.findFirst({
        where: {
          id: taskId,
          OR: [
            { creatorId: req.user.id },
            { assigneeId: req.user.id }
          ]
        }
      }),
      prisma.task.findFirst({
        where: {
          id: dependsOnTaskId,
          OR: [
            { creatorId: req.user.id },
            { assigneeId: req.user.id }
          ]
        }
      })
    ])

    if (!task || !dependsOnTask) {
      return res.status(404).json({ message: 'One or both tasks not found or no permission' })
    }

    // Check if dependency already exists
    const existingDependency = await prisma.taskDependency.findUnique({
      where: {
        dependentId_dependsOnId: {
          dependentId: taskId,
          dependsOnId: dependsOnTaskId
        }
      }
    })

    if (existingDependency) {
      return res.status(400).json({ message: 'Dependency already exists' })
    }

    // Create dependency
    const dependency = await prisma.taskDependency.create({
      data: {
        dependentId: taskId,
        dependsOnId: dependsOnTaskId
      },
      include: {
        dependentTask: {
          select: {
            id: true,
            title: true,
            status: true
          }
        },
        dependsOnTask: {
          select: {
            id: true,
            title: true,
            status: true
          }
        }
      }
    })

    // Create notification
    await prisma.notification.create({
      data: {
        title: 'Task Dependency Added',
        message: `Task "${task.title}" now depends on "${dependsOnTask.title}"`,
        type: 'TASK_DEPENDENCY_UPDATED',
        userId: task.creatorId
      }
    })

    res.status(201).json(dependency)
  } catch (error) {
    console.error('Add task dependency error:', error)
    res.status(500).json({ message: 'Internal server error' })
  }
}

export const removeTaskDependency = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Not authorized' })
    }

    const { taskId, dependsOnTaskId } = req.body

    if (!taskId || !dependsOnTaskId) {
      return res.status(400).json({ message: 'Task ID and dependency task ID are required' })
    }

    // Check if dependency exists and user has permission
    const dependency = await prisma.taskDependency.findFirst({
      where: {
        dependentId: taskId,
        dependsOnId: dependsOnTaskId
      },
      include: {
        dependentTask: {
          select: {
            id: true,
            creatorId: true,
            title: true
          }
        }
      }
    })

    if (!dependency) {
      return res.status(404).json({ message: 'Dependency not found' })
    }

    if (dependency.dependentTask.creatorId !== req.user.id) {
      return res.status(403).json({ message: 'No permission to remove this dependency' })
    }

    await prisma.taskDependency.delete({
      where: {
        dependentId_dependsOnId: {
          dependentId: taskId,
          dependsOnId: dependsOnTaskId
        }
      }
    })

    res.json({ message: 'Dependency removed successfully' })
  } catch (error) {
    console.error('Remove task dependency error:', error)
    res.status(500).json({ message: 'Internal server error' })
  }
}

export const createRecurringTask = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Not authorized' })
    }

    const {
      title,
      description,
      priority,
      dueDate,
      projectId,
      teamId,
      assigneeId,
      recurringPattern,
      recurringEndDate
    } = req.body

    if (!title || !recurringPattern) {
      return res.status(400).json({ message: 'Title and recurring pattern are required' })
    }

    const task = await prisma.task.create({
      data: {
        title,
        description,
        priority: priority || 'MEDIUM',
        dueDate: dueDate ? new Date(dueDate) : null,
        creatorId: req.user.id,
        projectId: projectId || null,
        teamId: teamId || null,
        assigneeId: assigneeId || null,
        isRecurring: true,
        recurringPattern,
        recurringEndDate: recurringEndDate ? new Date(recurringEndDate) : null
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
        assignee: {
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
        team: {
          select: {
            id: true,
            name: true
          }
        }
      }
    })

    // Create notification for assignee
    if (assigneeId && assigneeId !== req.user.id) {
      await prisma.notification.create({
        data: {
          title: 'New Recurring Task Assigned',
          message: `You have been assigned a new recurring task: ${title}`,
          type: 'TASK_ASSIGNED',
          userId: assigneeId
        }
      })
    }

    res.status(201).json(task)
  } catch (error) {
    console.error('Create recurring task error:', error)
    res.status(500).json({ message: 'Internal server error' })
  }
}

export const getTaskDependencies = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Not authorized' })
    }

    const { taskId } = req.params

    // Check if task exists and user has access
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
      return res.status(404).json({ message: 'Task not found or no permission' })
    }

    const dependencies = await prisma.taskDependency.findMany({
      where: {
        dependentId: taskId
      },
      include: {
        dependsOnTask: {
          select: {
            id: true,
            title: true,
            status: true,
            priority: true,
            dueDate: true,
            creator: {
              select: {
                id: true,
                name: true,
                image: true
              }
            }
          }
        }
      }
    })

    res.json(dependencies)
  } catch (error) {
    console.error('Get task dependencies error:', error)
    res.status(500).json({ message: 'Internal server error' })
  }
}