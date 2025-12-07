"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { motion } from "framer-motion"
import {
  Plus,
  Search,
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  Clock,
  Users,
  MapPin,
  Video,
  Edit,
  Trash2,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { useAuth } from "@/contexts/auth.context"
import { taskApi, projectApi } from "@/lib/api"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { useTheme } from "next-themes"

interface CalendarEvent {
  id: string
  title: string
  description?: string
  date: string
  time: string
  type: "task" | "meeting" | "deadline"
  priority?: "LOW" | "MEDIUM" | "HIGH" | "URGENT"
  status?: string
  assignee?: {
    id: string
    name: string
    email: string
    image?: string
  }
  project?: {
    id: string
    title: string
  }
  location?: string
  isVirtual?: boolean
}

export default function CalendarPage() {
  const [events, setEvents] = useState<CalendarEvent[]>([])
  const [filteredEvents, setFilteredEvents] = useState<CalendarEvent[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [currentDate, setCurrentDate] = useState(new Date())
  const [viewMode, setViewMode] = useState<"month" | "week" | "day">("month")
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null)
  const [showEventDetail, setShowEventDetail] = useState(false)
  const [newEvent, setNewEvent] = useState({
    title: "",
    description: "",
    date: "",
    time: "",
    type: "task" as "task" | "meeting" | "deadline",
    priority: "MEDIUM",
    location: "",
    isVirtual: false,
  })
  const [isCreating, setIsCreating] = useState(false)
  
  const { user } = useAuth()
  const router = useRouter()
  const { theme } = useTheme()

  useEffect(() => {
    if (!user) {
      router.push("/login")
      return
    }

    fetchCalendarEvents()
  }, [user, router, currentDate, viewMode])

  useEffect(() => {
    let filtered = events

    if (searchQuery) {
      filtered = filtered.filter(event =>
        event.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (event.description && event.description.toLowerCase().includes(searchQuery.toLowerCase()))
      )
    }

    // Filter by current view date range
    filtered = filterEventsByDateRange(filtered, currentDate, viewMode)

    setFilteredEvents(filtered)
  }, [events, searchQuery, currentDate, viewMode])

  const fetchCalendarEvents = async () => {
    try {
      // Fetch tasks with due dates
      const tasksResponse = await taskApi.getTasks()
      // Fetch projects with due dates
      const projectsResponse = await projectApi.getProjects()

      const calendarEvents: CalendarEvent[] = []

      // Add tasks as events
      if (tasksResponse.success && tasksResponse.data) {
        (tasksResponse.data as any[]).forEach((task: any) => {
          if (task.dueDate) {
            calendarEvents.push({
              id: `task-${task.id}`,
              title: task.title,
              description: task.description,
              date: task.dueDate,
              time: "23:59", // End of day for deadlines
              type: "task",
              priority: task.priority,
              status: task.status,
              assignee: task.assignee,
              project: task.project,
            })
          }
        })
      }

      // Add projects as events
      if (projectsResponse.success && projectsResponse.data) {
        (projectsResponse.data as any[]).forEach((project: any) => {
          if (project.dueDate) {
            calendarEvents.push({
              id: `project-${project.id}`,
              title: `Project: ${project.title}`,
              description: project.description,
              date: project.dueDate,
              time: "23:59",
              type: "deadline",
              status: project.status,
              project: project,
            })
          }
        })
      }

      setEvents(calendarEvents)
    } catch (error) {
      console.error('Failed to fetch calendar events:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const filterEventsByDateRange = (events: CalendarEvent[], date: Date, view: "month" | "week" | "day") => {
    const start = new Date(date)
    const end = new Date(date)

    switch (view) {
      case "month":
        start.setDate(1)
        start.setHours(0, 0, 0, 0)
        end.setMonth(end.getMonth() + 1)
        end.setDate(0)
        end.setHours(23, 59, 59, 999)
        break
      case "week":
        const dayOfWeek = start.getDay()
        start.setDate(start.getDate() - dayOfWeek)
        start.setHours(0, 0, 0, 0)
        end.setDate(start.getDate() + 6)
        end.setHours(23, 59, 59, 999)
        break
      case "day":
        start.setHours(0, 0, 0, 0)
        end.setHours(23, 59, 59, 999)
        break
    }

    return events.filter(event => {
      const eventDate = new Date(event.date)
      return eventDate >= start && eventDate <= end
    })
  }

  const handleCreateEvent = async () => {
    if (!newEvent.title.trim()) return

    setIsCreating(true)
    try {
      if (newEvent.type === "task") {
        const taskData = {
          title: newEvent.title,
          description: newEvent.description,
          priority: newEvent.priority,
          dueDate: `${newEvent.date}T${newEvent.time}:00`,
        }
        await taskApi.createTask(taskData)
      }
      // For other event types, you might want to create a separate events table
      // For now, we'll just refresh the calendar
      await fetchCalendarEvents()
      setNewEvent({
        title: "",
        description: "",
        date: "",
        time: "",
        type: "task",
        priority: "MEDIUM",
        location: "",
        isVirtual: false,
      })
      setShowCreateModal(false)
    } catch (error) {
      console.error('Failed to create event:', error)
    } finally {
      setIsCreating(false)
    }
  }

  const getEventTypeColor = (type: string) => {
    switch (type) {
      case "task": return "bg-blue-100 text-blue-800 dark:bg-blue-800 dark:text-blue-100"
      case "meeting": return "bg-green-100 text-green-800 dark:bg-green-800 dark:text-green-100"
      case "deadline": return "bg-red-100 text-red-800 dark:bg-red-800 dark:text-red-100"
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

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear()
    const month = date.getMonth()
    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    const daysInMonth = lastDay.getDate()
    const startingDayOfWeek = firstDay.getDay()

    const days = []
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null)
    }
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(new Date(year, month, i))
    }

    return days
  }

  const navigateDate = (direction: "prev" | "next") => {
    const newDate = new Date(currentDate)
    if (viewMode === "month") {
      newDate.setMonth(newDate.getMonth() + (direction === "next" ? 1 : -1))
    } else if (viewMode === "week") {
      newDate.setDate(newDate.getDate() + (direction === "next" ? 7 : -7))
    } else {
      newDate.setDate(newDate.getDate() + (direction === "next" ? 1 : -1))
    }
    setCurrentDate(newDate)
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading calendar...</p>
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
              onClick={() => router.push("/dashboard")}
            >
              <span className="sr-only">Back to Dashboard</span>
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7 7" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0" />
              </svg>
            </Button>
            <h1 className="text-xl font-semibold">Calendar</h1>
          </div>

          <div className="flex items-center gap-4">
            <div className="relative hidden md:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search events..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 w-64"
              />
            </div>

            <Select value={viewMode} onValueChange={(value: "month" | "week" | "day") => setViewMode(value)}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="month">Month</SelectItem>
                <SelectItem value="week">Week</SelectItem>
                <SelectItem value="day">Day</SelectItem>
              </SelectContent>
            </Select>

            <Button onClick={() => setShowCreateModal(true)}>
              <Plus className="h-4 w-4 mr-2" />
              New Event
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
          {/* Calendar Navigation */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="outline" size="icon" onClick={() => navigateDate("prev")}>
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <h2 className="text-2xl font-bold">
                {currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
              </h2>
              <Button variant="outline" size="icon" onClick={() => navigateDate("next")}>
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
            <Button variant="outline" onClick={() => setCurrentDate(new Date())}>
              Today
            </Button>
          </div>

          {/* Calendar Grid */}
          {viewMode === "month" && (
            <Card>
              <CardHeader>
                <CardTitle>Calendar View</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-7 gap-1">
                  {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                    <div key={day} className="p-2 text-center font-medium text-sm text-muted-foreground border-b">
                      {day}
                    </div>
                  ))}
                  {getDaysInMonth(currentDate).map((day, index) => (
                    <div
                      key={index}
                      className={`min-h-[100px] p-2 border-r border-b ${
                        day ? 'hover:bg-muted/50 cursor-pointer' : 'bg-muted/20'
                      }`}
                    >
                      {day && (
                        <>
                          <div className="text-sm font-medium mb-1">
                            {day.getDate()}
                          </div>
                          <div className="space-y-1">
                            {filteredEvents
                              .filter(event => new Date(event.date).toDateString() === day.toDateString())
                              .slice(0, 3)
                              .map((event, eventIndex) => (
                                <div
                                  key={eventIndex}
                                  className={`text-xs p-1 rounded cursor-pointer hover:opacity-80 ${getEventTypeColor(event.type)}`}
                                  onClick={() => {
                                    setSelectedEvent(event)
                                    setShowEventDetail(true)
                                  }}
                                >
                                  <div className="truncate font-medium">{event.title}</div>
                                  {event.time && (
                                    <div className="flex items-center gap-1">
                                      <Clock className="h-3 w-3" />
                                      <span>{event.time}</span>
                                    </div>
                                  )}
                                </div>
                              ))}
                          </div>
                        </>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Events List */}
          <Card>
            <CardHeader>
              <CardTitle>Upcoming Events</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {filteredEvents
                  .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
                  .slice(0, 10)
                  .map((event) => (
                    <div
                      key={event.id}
                      className="flex items-start gap-4 p-3 rounded-lg border hover:bg-muted/50 cursor-pointer"
                      onClick={() => {
                        setSelectedEvent(event)
                        setShowEventDetail(true)
                      }}
                    >
                      <div className={`w-3 h-3 rounded-full mt-1 ${getEventTypeColor(event.type)}`} />
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-medium">{event.title}</h4>
                          <Badge className={getEventTypeColor(event.type)}>
                            {event.type}
                          </Badge>
                          {event.priority && (
                            <Badge className={getPriorityColor(event.priority)}>
                              {event.priority}
                            </Badge>
                          )}
                        </div>
                        {event.description && (
                          <p className="text-sm text-muted-foreground mb-2 line-clamp-2">
                            {event.description}
                          </p>
                        )}
                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <CalendarIcon className="h-3 w-3" />
                            <span>{new Date(event.date).toLocaleDateString()}</span>
                          </div>
                          {event.time && (
                            <div className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              <span>{event.time}</span>
                            </div>
                          )}
                          {event.assignee && (
                            <div className="flex items-center gap-1">
                              <Users className="h-3 w-3" />
                              <span>{event.assignee.name}</span>
                            </div>
                          )}
                          {event.location && (
                            <div className="flex items-center gap-1">
                              <MapPin className="h-3 w-3" />
                              <span>{event.location}</span>
                            </div>
                          )}
                          {event.isVirtual && (
                            <div className="flex items-center gap-1">
                              <Video className="h-3 w-3" />
                              <span>Virtual</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </main>

      {/* Create Event Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-background border rounded-lg shadow-lg p-6 w-full max-w-md mx-4"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">Create New Event</h2>
              <Button variant="ghost" size="icon" onClick={() => setShowCreateModal(false)}>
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
                  value={newEvent.title}
                  onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })}
                  placeholder="Enter event title"
                />
              </div>

              <div>
                <label htmlFor="type" className="text-sm font-medium">Type</label>
                <Select value={newEvent.type} onValueChange={(value: "task" | "meeting" | "deadline") => setNewEvent({ ...newEvent, type: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="task">Task</SelectItem>
                    <SelectItem value="meeting">Meeting</SelectItem>
                    <SelectItem value="deadline">Deadline</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label htmlFor="description" className="text-sm font-medium">Description</label>
                <Textarea
                  id="description"
                  value={newEvent.description}
                  onChange={(e) => setNewEvent({ ...newEvent, description: e.target.value })}
                  placeholder="Enter event description"
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="date" className="text-sm font-medium">Date</label>
                  <Input
                    id="date"
                    type="date"
                    value={newEvent.date}
                    onChange={(e) => setNewEvent({ ...newEvent, date: e.target.value })}
                  />
                </div>

                <div>
                  <label htmlFor="time" className="text-sm font-medium">Time</label>
                  <Input
                    id="time"
                    type="time"
                    value={newEvent.time}
                    onChange={(e) => setNewEvent({ ...newEvent, time: e.target.value })}
                  />
                </div>
              </div>

              {newEvent.type === "meeting" && (
                <div>
                  <label htmlFor="location" className="text-sm font-medium">Location</label>
                  <Input
                    id="location"
                    value={newEvent.location}
                    onChange={(e) => setNewEvent({ ...newEvent, location: e.target.value })}
                    placeholder="Enter location or meeting link"
                  />
                </div>
              )}

              {newEvent.type === "task" && (
                <div>
                  <label htmlFor="priority" className="text-sm font-medium">Priority</label>
                  <Select value={newEvent.priority} onValueChange={(value: "LOW" | "MEDIUM" | "HIGH" | "URGENT") => setNewEvent({ ...newEvent, priority: value })}>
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
              )}

              <div className="flex justify-end gap-2 pt-4">
                <Button variant="outline" onClick={() => setShowCreateModal(false)}>
                  Cancel
                </Button>
                <Button onClick={handleCreateEvent} disabled={isCreating || !newEvent.title.trim()}>
                  {isCreating ? "Creating..." : "Create Event"}
                </Button>
              </div>
            </div>
          </motion.div>
        </div>
      )}

      {/* Event Detail Modal */}
      {showEventDetail && selectedEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-background border rounded-lg shadow-lg p-6 w-full max-w-md mx-4 max-h-[80vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">Event Details</h2>
              <Button variant="ghost" size="icon" onClick={() => setShowEventDetail(false)}>
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </Button>
            </div>

            <div className="space-y-4">
              <div>
                <h3 className="font-medium">{selectedEvent.title}</h3>
                <div className="flex gap-2 mt-2">
                  <Badge className={getEventTypeColor(selectedEvent.type)}>
                    {selectedEvent.type}
                  </Badge>
                  {selectedEvent.priority && (
                    <Badge className={getPriorityColor(selectedEvent.priority)}>
                      {selectedEvent.priority}
                    </Badge>
                  )}
                </div>
              </div>

              {selectedEvent.description && (
                <div>
                  <h4 className="font-medium mb-2">Description</h4>
                  <p className="text-sm text-muted-foreground">
                    {selectedEvent.description}
                  </p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h4 className="font-medium mb-2">Date</h4>
                  <p className="text-sm text-muted-foreground">
                    {new Date(selectedEvent.date).toLocaleDateString()}
                  </p>
                </div>

                <div>
                  <h4 className="font-medium mb-2">Time</h4>
                  <p className="text-sm text-muted-foreground">
                    {selectedEvent.time}
                  </p>
                </div>
              </div>

              {selectedEvent.assignee && (
                <div>
                  <h4 className="font-medium mb-2">Assigned To</h4>
                  <div className="flex items-center gap-2">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={selectedEvent.assignee.image} alt={selectedEvent.assignee.name} />
                      <AvatarFallback>
                        {selectedEvent.assignee.name.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="text-sm font-medium">{selectedEvent.assignee.name}</p>
                      <p className="text-xs text-muted-foreground">{selectedEvent.assignee.email}</p>
                    </div>
                  </div>
                </div>
              )}

              {selectedEvent.project && (
                <div>
                  <h4 className="font-medium mb-2">Project</h4>
                  <p className="text-sm text-muted-foreground">
                    {selectedEvent.project.title}
                  </p>
                </div>
              )}

              {selectedEvent.location && (
                <div>
                  <h4 className="font-medium mb-2">Location</h4>
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4" />
                    <span className="text-sm">{selectedEvent.location}</span>
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-4 border-t">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setShowEventDetail(false)}
                >
                  Close
                </Button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  )
}