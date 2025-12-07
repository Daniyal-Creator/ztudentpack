"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRouter, useParams } from "next/navigation"
import { motion } from "framer-motion"
import {
  Plus,
  Search,
  Filter,
  Calendar,
  User,
  Clock,
  CheckCircle,
  Circle,
  AlertCircle,
  MoreHorizontal,
  Edit,
  Trash2,
  MessageSquare,
  Paperclip,
  ArrowLeft,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { useAuth } from "@/contexts/auth.context"
import { projectApi, taskApi } from "@/lib/api"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { useTheme } from "next-themes"

interface Task {
  id: string
  title: string
  description?: string
  status: "TODO" | "IN_PROGRESS" | "REVIEW" | "COMPLETED"
  priority: "LOW" | "MEDIUM" | "HIGH" | "URGENT"
  dueDate?: string
  createdAt: string
  creator: {
    id: string
    name: string
    email: string
    image?: string
  }
  assignee?: {
    id: string
    name: string
    email: string
    image?: string
  }
  _count?: {
    comments: number
  }
}

interface Project {
  id: string
  title: string
  description?: string
  status: "ACTIVE" | "COMPLETED" | "ARCHIVED"
  dueDate?: string
  createdAt: string
  creator: {
    id: string
    name: string
    email: string
    image?: string
  }
  team?: {
    id: string
    name: string
    members: Array<{
      id: string
      user: {
        id: string
        name: string
        email: string
        image?: string
      }
      role: string
    }>
  }
  tasks: Task[]
  _count?: {
    tasks: number
    files: number
  }
}

export default function ProjectDetailPage() {
  const [project, setProject] = useState<Project | null>(null)
  const [tasks, setTasks] = useState<Task[]>([])
  const [filteredTasks, setFilteredTasks] = useState<Task[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isLoadingTasks, setIsLoadingTasks] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [showCreateTaskModal, setShowCreateTaskModal] = useState(false)
  const [newTask, setNewTask] = useState({
    title: "",
    description: "",
    priority: "MEDIUM",
    dueDate: "",
  })
  const [isCreatingTask, setIsCreatingTask] = useState(false)
  
  const { user } = useAuth()
  const router = useRouter()
  const params = useParams()
  const { theme } = useTheme()
  const projectId = params.id as string

  useEffect(() => {
    if (!user || !projectId) {
      router.push("/login")
      return
    }

    fetchProject()
    fetchTasks()
  }, [user, projectId, router])

  useEffect(() => {
    let filtered = tasks

    if (searchQuery) {
      filtered = filtered.filter(task =>
        task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (task.description && task.description.toLowerCase().includes(searchQuery.toLowerCase()))
      )
    }

    if (statusFilter !== "all") {
      filtered = filtered.filter(task => task.status === statusFilter)
    }

    setFilteredTasks(filtered)
  }, [tasks, searchQuery, statusFilter])

  const fetchProject = async () => {
    try {
      const response = await projectApi.getProjectById(projectId)
      if (response.success && response.data) {
        setProject(response.data as Project)
      }
    } catch (error) {
      console.error('Failed to fetch project:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const fetchTasks = async () => {
    setIsLoadingTasks(true)
    try {
      const response = await taskApi.getTasks(projectId)
      if (response.success && response.data) {
        setTasks(response.data as Task[])
      }
    } catch (error) {
      console.error('Failed to fetch tasks:', error)
    } finally {
      setIsLoadingTasks(false)
    }
  }

  const handleCreateTask = async () => {
    if (!newTask.title.trim()) return

    setIsCreatingTask(true)
    try {
      const response = await taskApi.createTask({
        ...newTask,
        projectId,
      })
      if (response.success && response.data) {
        setTasks([response.data as Task, ...tasks])
        setNewTask({
          title: "",
          description: "",
          priority: "MEDIUM",
          dueDate: "",
        })
        setShowCreateTaskModal(false)
      }
    } catch (error) {
      console.error('Failed to create task:', error)
    } finally {
      setIsCreatingTask(false)
    }
  }

  const handleUpdateTaskStatus = async (taskId: string, newStatus: string) => {
    try {
      const response = await taskApi.updateTask(taskId, { status: newStatus })
      if (response.success && response.data) {
        setTasks(tasks.map(task =>
          task.id === taskId ? response.data as Task : task
        ))
      }
    } catch (error) {
      console.error('Failed to update task:', error)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "TODO": return "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-100"
      case "IN_PROGRESS": return "bg-blue-100 text-blue-800 dark:bg-blue-800 dark:text-blue-100"
      case "REVIEW": return "bg-yellow-100 text-yellow-800 dark:bg-yellow-800 dark:text-yellow-100"
      case "COMPLETED": return "bg-green-100 text-green-800 dark:bg-green-800 dark:text-green-100"
      default: return "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-100"
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "LOW": return "bg-green-100 text-green-800 dark:bg-green-800 dark:text-green-100"
      case "MEDIUM": return "bg-yellow-100 text-yellow-800 dark:bg-yellow-800 dark:text-yellow-100"
      case "HIGH": return "bg-orange-100 text-orange-800 dark:bg-orange-800 dark:text-orange-100"
      case "URGENT": return "bg-red-100 text-red-800 dark:bg-red-800 dark:text-red-100"
      default: return "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-100"
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "TODO": return <Circle className="h-4 w-4" />
      case "IN_PROGRESS": return <Clock className="h-4 w-4" />
      case "REVIEW": return <AlertCircle className="h-4 w-4" />
      case "COMPLETED": return <CheckCircle className="h-4 w-4" />
      default: return <Circle className="h-4 w-4" />
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading project...</p>
        </div>
      </div>
    )
  }

  if (!project) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground">Project not found</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => router.push("/dashboard/projects")}
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <h1 className="text-xl font-semibold">{project.title}</h1>
          </div>

          <div className="flex items-center gap-4">
            <Button onClick={() => setShowCreateTaskModal(true)}>
              <Plus className="h-4 w-4 mr-2" />
              New Task
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="space-y-6"
        >
          {/* Project Details */}
          <Card>
            <CardHeader>
              <CardTitle>Project Details</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-medium mb-2">Description</h3>
                  <p className="text-sm text-muted-foreground">
                    {project.description || "No description"}
                  </p>
                </div>

                <div>
                  <h3 className="font-medium mb-2">Information</h3>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">Status:</span>
                      <Badge className={
                        project.status === "ACTIVE" ? "bg-blue-100 text-blue-800 dark:bg-blue-800 dark:text-blue-100" :
                        project.status === "COMPLETED" ? "bg-green-100 text-green-800 dark:bg-green-800 dark:text-green-100" :
                        "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-100"
                      }>
                        {project.status}
                      </Badge>
                    </div>
                    
                    {project.dueDate && (
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4" />
                        <span className="text-sm">
                          Due: {new Date(project.dueDate).toLocaleDateString()}
                        </span>
                      </div>
                    )}

                    {project.team && (
                      <div className="flex items-center gap-2">
                        <User className="h-4 w-4" />
                        <span className="text-sm">
                          Team: {project.team.name} ({project.team.members.length} members)
                        </span>
                      </div>
                    )}

                    {project._count && (
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <span>{project._count.tasks} tasks</span>
                        <span>•</span>
                        <span>{project._count.files} files</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Tasks Section */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Tasks</CardTitle>
              <div className="flex gap-2">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search tasks..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 w-64"
                  />
                </div>

                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="Filter by status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="TODO">To Do</SelectItem>
                    <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
                    <SelectItem value="REVIEW">In Review</SelectItem>
                    <SelectItem value="COMPLETED">Completed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>
            <CardContent>
              {isLoadingTasks ? (
                <div className="flex items-center justify-center py-8">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
                </div>
              ) : filteredTasks.length > 0 ? (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {filteredTasks.map((task) => (
                    <Card key={task.id} className="cursor-pointer hover:shadow-md transition-shadow">
                      <CardHeader className="pb-3">
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-2">
                            {getStatusIcon(task.status)}
                            <CardTitle className="text-lg">{task.title}</CardTitle>
                          </div>
                        </div>
                        <div className="flex gap-2 mt-2">
                          <Badge className={getStatusColor(task.status)}>
                            {task.status.replace('_', ' ')}
                          </Badge>
                          <Badge className={getPriorityColor(task.priority)}>
                            {task.priority}
                          </Badge>
                        </div>
                        {task.dueDate && (
                          <div className="flex items-center gap-1 text-sm text-muted-foreground">
                            <Calendar className="h-3 w-3" />
                            {new Date(task.dueDate).toLocaleDateString()}
                          </div>
                        )}
                      </CardHeader>
                      <CardContent className="pt-0">
                        {task.description && (
                          <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                            {task.description}
                          </p>
                        )}
                        
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            {task.assignee && (
                              <>
                                <Avatar className="h-6 w-6">
                                  <AvatarImage src={task.assignee.image} alt={task.assignee.name} />
                                  <AvatarFallback className="text-xs">
                                    {task.assignee.name.charAt(0)}
                                  </AvatarFallback>
                                </Avatar>
                                <span className="text-sm text-muted-foreground">
                                  {task.assignee.name}
                                </span>
                              </>
                            )}
                            {task._count && task._count.comments > 0 && (
                              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                                <MessageSquare className="h-3 w-3" />
                                {task._count.comments}
                              </div>
                            )}
                          </div>
                          
                          <div className="flex gap-1">
                            {task.status !== "COMPLETED" && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleUpdateTaskStatus(task.id, "COMPLETED")}
                              >
                                <CheckCircle className="h-3 w-3 mr-1" />
                                Complete
                              </Button>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  No tasks found
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </main>

      {/* Create Task Modal */}
      {showCreateTaskModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-background border rounded-lg shadow-lg p-6 w-full max-w-md mx-4"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">Create New Task</h2>
              <Button variant="ghost" size="icon" onClick={() => setShowCreateTaskModal(false)}>
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </Button>
            </div>

            <div className="space-y-4">
              <div>
                <label htmlFor="title" className="text-sm font-medium">Title</label>
                <Input
                  id="title"
                  value={newTask.title}
                  onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                  placeholder="Enter task title"
                />
              </div>

              <div>
                <label htmlFor="description" className="text-sm font-medium">Description</label>
                <Textarea
                  id="description"
                  value={newTask.description}
                  onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                  placeholder="Enter task description"
                  rows={3}
                />
              </div>

              <div>
                <label htmlFor="priority" className="text-sm font-medium">Priority</label>
                <Select value={newTask.priority} onValueChange={(value) => setNewTask({ ...newTask, priority: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="LOW">Low</SelectItem>
                    <SelectItem value="MEDIUM">Medium</SelectItem>
                    <SelectItem value="HIGH">High</SelectItem>
                    <SelectItem value="URGENT">Urgent</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label htmlFor="dueDate" className="text-sm font-medium">Due Date</label>
                <Input
                  id="dueDate"
                  type="date"
                  value={newTask.dueDate}
                  onChange={(e) => setNewTask({ ...newTask, dueDate: e.target.value })}
                />
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <Button variant="outline" onClick={() => setShowCreateTaskModal(false)}>
                  Cancel
                </Button>
                <Button onClick={handleCreateTask} disabled={isCreatingTask || !newTask.title.trim()}>
                  {isCreatingTask ? "Creating..." : "Create Task"}
                </Button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  )
}