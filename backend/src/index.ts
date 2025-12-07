import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import authRoutes from './routes/auth.routes'
import userRoutes from './routes/user.routes'
import taskRoutes from './routes/task.routes'
import teamRoutes from './routes/team.routes'
import projectRoutes from './routes/project.routes'
import fileRoutes from './routes/file.routes'
import activityRoutes from './routes/activity.routes'
import teamInvitationRoutes from './routes/team-invitation.routes'

dotenv.config()

const app = express()

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}))
app.use(express.json())

// Routes
app.use('/api/auth', authRoutes)
app.use('/api/user', userRoutes)
app.use('/api/tasks', taskRoutes)
app.use('/api/teams', teamRoutes)
app.use('/api/projects', projectRoutes)
app.use('/api/files', fileRoutes)
app.use('/api/activities', activityRoutes)
app.use('/api/team-invitations', teamInvitationRoutes)

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok' })
})

const PORT = process.env.PORT || 5000

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`)
}) 