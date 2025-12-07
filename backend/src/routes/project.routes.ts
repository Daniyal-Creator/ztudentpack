import { Router } from 'express'
import { protect } from '../middleware/auth.middleware'
import {
  getProjects,
  createProject,
  updateProject,
  deleteProject,
  getProjectById
} from '../controllers/project.controller'

const router = Router()

// All project routes require authentication
router.use(protect)

// GET /api/projects - Get all projects for the user
router.get('/', getProjects)

// POST /api/projects - Create a new project
router.post('/', createProject)

// GET /api/projects/:id - Get a specific project by ID
router.get('/:id', getProjectById)

// PUT /api/projects/:id - Update a project
router.put('/:id', updateProject)

// DELETE /api/projects/:id - Delete a project
router.delete('/:id', deleteProject)

export default router