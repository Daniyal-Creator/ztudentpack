import { Router } from 'express'
import {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
  addComment,
  addTaskDependency,
  removeTaskDependency,
  createRecurringTask,
  getTaskDependencies
} from '../controllers/task.controller'
import { protect } from '../middleware/auth.middleware'

const router = Router()

// All task routes require authentication
router.use(protect)

// Task routes
router.get('/', getTasks)
router.post('/', createTask)
router.post('/recurring', createRecurringTask)
router.put('/:id', updateTask)
router.delete('/:id', deleteTask)
router.get('/:id/dependencies', getTaskDependencies)
router.post('/dependencies', addTaskDependency)
router.delete('/dependencies', removeTaskDependency)
router.post('/:id/comments', addComment)

export default router