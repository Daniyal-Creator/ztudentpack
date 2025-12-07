import { Router, Request, Response } from 'express'
import { protect } from '../middleware/auth.middleware'
import {
  getFiles,
  uploadFile,
  deleteFile,
  updateFile,
  getFileById
} from '../controllers/file.controller'

const router = Router()

// All file routes require authentication
router.use(protect)

// GET /api/files - Get all files for user
router.get('/', getFiles as any)

// POST /api/files - Upload a new file
router.post('/', uploadFile as any)

// GET /api/files/:id - Get a specific file by ID
router.get('/:id', getFileById as any)

// PUT /api/files/:id - Update a file
router.put('/:id', updateFile as any)

// DELETE /api/files/:id - Delete a file
router.delete('/:id', deleteFile as any)

export default router