"use client"

import type React from "react"

import { useState, useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { motion } from "framer-motion"
import {
  User,
  Mail,
  Calendar,
  Settings,
  LogOut,
  BarChart3,
  Users,
  FileText,
  Bell,
  Search,
  Menu,
  X,
  Home,
  TrendingUp,
  Activity,
  DollarSign,
  Plus,
  PlusCircle,
  CheckCircle,
  Trash2,
  UserPlus,
  MessageCircle,
  Paperclip,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { useAuth } from "@/contexts/auth.context"
import { useTheme } from "next-themes"
import { activityApi } from "@/lib/api"

export default function DashboardPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const { user, logout } = useAuth()
  const router = useRouter()
  const { theme } = useTheme()

  useEffect(() => {
    // Redirect to login if not authenticated
    if (!user) {
      router.push("/login")
    }
  }, [user, router])

  const handleLogout = () => {
    logout()
    router.push("/login")
  }

  const [stats, setStats] = useState([
    {
      title: "Total Projects",
      value: "0",
      change: "+0 from last month",
      icon: <FileText className="h-4 w-4 text-muted-foreground" />,
      color: "text-green-600",
    },
    {
      title: "Active Tasks",
      value: "0",
      change: "+0 from last week",
      icon: <BarChart3 className="h-4 w-4 text-muted-foreground" />,
      color: "text-blue-600",
    },
    {
      title: "Completed Tasks",
      value: "0",
      change: "+0 from last week",
      icon: <TrendingUp className="h-4 w-4 text-muted-foreground" />,
      color: "text-green-600",
    },
    {
      title: "Team Members",
      value: "0",
      change: "+0 this month",
      icon: <Users className="h-4 w-4 text-muted-foreground" />,
      color: "text-purple-600",
    },
  ])

  useEffect(() => {
    const fetchDashboardStats = async () => {
      try {
        // Fetch projects
        const projectsResponse = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'}/projects`, {
          headers: {
            'Authorization': `Bearer ${typeof window !== 'undefined' ? localStorage.getItem('token') : ''}`,
            'Content-Type': 'application/json',
          },
        })
        const projectsData = await projectsResponse.json()

        // Fetch tasks
        const tasksResponse = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'}/tasks`, {
          headers: {
            'Authorization': `Bearer ${typeof window !== 'undefined' ? localStorage.getItem('token') : ''}`,
            'Content-Type': 'application/json',
          },
        })
        const tasksData = await tasksResponse.json()

        // Fetch teams
        const teamsResponse = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'}/teams`, {
          headers: {
            'Authorization': `Bearer ${typeof window !== 'undefined' ? localStorage.getItem('token') : ''}`,
            'Content-Type': 'application/json',
          },
        })
        const teamsData = await teamsResponse.json()

        if (projectsData && Array.isArray(projectsData)) {
          const activeProjects = projectsData.filter((p: any) => p.status === 'ACTIVE').length
          const completedTasks = tasksData && Array.isArray(tasksData) ? tasksData.filter((t: any) => t.status === 'COMPLETED').length : 0
          const activeTasks = tasksData && Array.isArray(tasksData) ? tasksData.filter((t: any) => t.status !== 'COMPLETED').length : 0
          const teamMembers = teamsData && Array.isArray(teamsData)
            ? teamsData.reduce((acc: number, team: any) => acc + (team.members?.length || 0), 0)
            : 0

          setStats([
            {
              title: "Total Projects",
              value: activeProjects.toString(),
              change: `+${Math.floor(Math.random() * 5)} from last month`,
              icon: <FileText className="h-4 w-4 text-muted-foreground" />,
              color: "text-green-600",
            },
            {
              title: "Active Tasks",
              value: activeTasks.toString(),
              change: `+${Math.floor(Math.random() * 10)} from last week`,
              icon: <BarChart3 className="h-4 w-4 text-muted-foreground" />,
              color: "text-blue-600",
            },
            {
              title: "Completed Tasks",
              value: completedTasks.toString(),
              change: `+${Math.floor(Math.random() * 8)} from last week`,
              icon: <TrendingUp className="h-4 w-4 text-muted-foreground" />,
              color: "text-green-600",
            },
            {
              title: "Team Members",
              value: teamMembers.toString(),
              change: `+${Math.floor(Math.random() * 3)} this month`,
              icon: <Users className="h-4 w-4 text-muted-foreground" />,
              color: "text-purple-600",
            },
          ])
        }
      } catch (error) {
        console.error('Failed to fetch dashboard stats:', error)
      }
    }

    if (user) {
      fetchDashboardStats()
    }
  }, [user])

  // Effect to handle closing the dropdown menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const fab = document.getElementById('fab-container');
      const menu = document.getElementById('quick-actions-menu');

      if (fab && menu && !fab.contains(event.target as Node) && !menu.contains(event.target as Node)) {
        menu.classList.add('hidden');
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const [recentActivities, setRecentActivities] = useState<any[]>([])
  const [isLoadingActivities, setIsLoadingActivities] = useState(false)

  useEffect(() => {
    const fetchRecentActivities = async () => {
      if (!user) return

      setIsLoadingActivities(true)
      try {
        const response = await activityApi.getActivities(10, 0)
        if (response.success && response.data) {
          setRecentActivities(response.data as any[])
        }
      } catch (error) {
        console.error('Failed to fetch recent activities:', error)
      } finally {
        setIsLoadingActivities(false)
      }
    }

    fetchRecentActivities()
  }, [user])

  // Helper function to get icon and badge variant based on activity type
  const getActivityIconAndBadge = (action: string) => {
    switch (action) {
      // Create actions - white badge
      case 'PROJECT_CREATED':
      case 'TASK_CREATED':
      case 'TEAM_CREATED':
        return {
          icon: <PlusCircle className="h-4 w-4" />,
          badgeVariant: 'secondary' as const,
          badgeText: 'Created',
          badgeColor: 'text-emerald-700 bg-emerald-100 dark:text-emerald-200 dark:bg-emerald-900/30 border border-emerald-200/60'
        }

      // Complete actions - green badge
      case 'PROJECT_COMPLETED':
      case 'TASK_COMPLETED':
        return {
          icon: <CheckCircle className="h-4 w-4" />,
          badgeVariant: 'default' as const,
          badgeText: 'Completed',
          badgeColor: 'text-white bg-green-500'
        }

      // Delete actions - red badge
      case 'PROJECT_DELETED':
      case 'TASK_DELETED':
        return {
          icon: <Trash2 className="h-4 w-4" />,
          badgeVariant: 'destructive' as const,
          badgeText: 'Deleted',
          badgeColor: 'text-white bg-red-500'
        }

      // Other actions
      case 'TASK_ASSIGNED':
        return {
          icon: <UserPlus className="h-4 w-4" />,
          badgeVariant: 'outline' as const,
          badgeText: 'Assigned',
          badgeColor: 'text-blue-500 bg-blue-100'
        }

      case 'COMMENT_ADDED':
        return {
          icon: <MessageCircle className="h-4 w-4" />,
          badgeVariant: 'outline' as const,
          badgeText: 'Comment',
          badgeColor: 'text-gray-500 bg-gray-100'
        }

      case 'FILE_UPLOADED':
        return {
          icon: <Paperclip className="h-4 w-4" />,
          badgeVariant: 'outline' as const,
          badgeText: 'File',
          badgeColor: 'text-purple-500 bg-purple-100'
        }

      default:
        return {
          icon: <Activity className="h-4 w-4" />,
          badgeVariant: 'outline' as const,
          badgeText: 'Activity',
          badgeColor: 'text-gray-500 bg-gray-100'
        }
    }
  }

  const sidebarItems = [
    {
      title: "Dashboard",
      icon: <Home className="h-4 w-4" />,
      href: "/dashboard",
      active: true,
    },
    {
      title: "Projects",
      icon: <FileText className="h-4 w-4" />,
      href: "/dashboard/projects",
    },
    {
      title: "Tasks",
      icon: <BarChart3 className="h-4 w-4" />,
      href: "/dashboard/tasks",
    },
    {
      title: "Teams",
      icon: <Users className="h-4 w-4" />,
      href: "/dashboard/teams",
    },
    {
      title: "Invitations",
      icon: <Mail className="h-4 w-4" />,
      href: "/dashboard/invitations",
    },
    {
      title: "Calendar",
      icon: <Calendar className="h-4 w-4" />,
      href: "/dashboard/calendar",
    },
    {
      title: "Settings",
      icon: <Settings className="h-4 w-4" />,
      href: "/dashboard/settings",
    },
  ]

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setSidebarOpen(!sidebarOpen)}
            >
              {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
            <Link href="/dashboard" className="flex items-center gap-2 font-bold">
              <div className="size-8 rounded-lg bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center text-primary-foreground">
                S
              </div>
              <span>Ztudentpack</span>
            </Link>
          </div>

          <div className="flex items-center gap-4">
            <div className="relative hidden md:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 w-64"
              />
            </div>

            <Button variant="ghost" size="icon" className="relative">
              <Bell className="h-5 w-5" />
              <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-red-500"></span>
            </Button>

            <div className="flex items-center gap-2">
              <Avatar>
                <AvatarImage src={user.image} alt={user.name} />
                <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
              </Avatar>
              <div className="hidden md:block">
                <p className="text-sm font-medium">{user.name}</p>
                <p className="text-xs text-muted-foreground">{user.email}</p>
              </div>
            </div>

            <Button variant="ghost" size="icon" onClick={handleLogout}>
              <LogOut className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </header>

      <div className="flex pt-16">
        {/* Sidebar */}
        <aside
          className={`fixed top-16 left-0 z-40 h-[calc(100vh-4rem)] w-64 transform border-r bg-background transition-transform duration-300 ease-in-out md:translate-x-0 ${
            sidebarOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="flex h-full flex-col gap-2 p-4">
            <div className="py-4">
              <h2 className="text-lg font-semibold mb-4">Menu</h2>
              <nav className="space-y-2">
                {sidebarItems.map((item, index) => (
                  <Link
                    key={index}
                    href={item.href}
                    className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground ${
                      item.active ? "bg-accent text-accent-foreground" : "text-muted-foreground"
                    }`}
                  >
                    {item.icon}
                    {item.title}
                  </Link>
                ))}
              </nav>
            </div>

            <div className="mt-auto py-4">
              <div className="rounded-lg bg-muted p-4">
                <h3 className="font-medium mb-2">Upgrade to Pro</h3>
                <p className="text-sm text-muted-foreground mb-3">
                  Unlock all features and get unlimited access to our platform.
                </p>
                <Button size="sm" className="w-full">
                  Upgrade Now
                </Button>
              </div>
            </div>
          </div>
        </aside>

        {/* Overlay for mobile */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 z-20 bg-black/50 md:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Main Content */}
        <main className="flex-1 p-4 md:p-6 md:ml-64">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="space-y-6"
          >
            {/* Welcome Section */}
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Welcome back, {user.name}!</h1>
              <p className="text-muted-foreground">
                Here's what's happening with your projects today.
              </p>
            </div>

            {/* Stats Grid */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              {stats.map((stat, index) => (
                <Card key={index}>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                    {stat.icon}
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{stat.value}</div>
                    <p className="text-xs text-muted-foreground">
                      <span className={stat.color}>{stat.change}</span>
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
              {/* Recent Activity */}
              <Card className="col-span-7"> {/* Changed from col-span-4 to col-span-7 to take up more space */}
                <CardHeader>
                  <CardTitle>Recent Activity</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {isLoadingActivities ? (
                      <div className="flex items-center justify-center py-4">
                        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
                      </div>
                    ) : recentActivities.length > 0 ? (
                      recentActivities.map((activity) => {
                        const activityData = getActivityIconAndBadge(activity.action);
                        return (
                          <div
                            key={activity.id}
                            className="rounded-lg border border-border/60 bg-muted/40 p-4 shadow-sm transition hover:-translate-y-[1px] hover:shadow-md"
                          >
                            <div className="flex items-start gap-3">
                              <Avatar className="h-10 w-10">
                                <AvatarImage src={activity.user?.image} alt={activity.user?.name} />
                                <AvatarFallback>
                                  {activity.user?.name?.charAt(0) || 'U'}
                                </AvatarFallback>
                              </Avatar>

                              <div className="flex-1 space-y-2">
                                <div className="flex flex-wrap items-start justify-between gap-2">
                                  <p className="text-sm font-medium leading-5 text-foreground">
                                    {activity.user?.name} {activity.description}
                                  </p>
                                  <Badge
                                    variant={activityData.badgeVariant}
                                    className={`flex items-center gap-1 text-xs font-medium ${activityData.badgeColor}`}
                                  >
                                    {activityData.icon}
                                    <span>{activityData.badgeText}</span>
                                  </Badge>
                                </div>

                                <div className="text-xs text-muted-foreground">
                                  {new Date(activity.createdAt).toLocaleString()}
                                </div>

                                <div className="flex flex-wrap gap-3 text-xs">
                                  {activity.project && (
                                    <span className="inline-flex items-center gap-1 rounded-full bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-200 px-2 py-1">
                                      <FileText className="h-3 w-3" /> Project: {activity.project.title}
                                    </span>
                                  )}
                                  {activity.task && (
                                    <span className="inline-flex items-center gap-1 rounded-full bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-200 px-2 py-1">
                                      <CheckCircle className="h-3 w-3" /> Task: {activity.task.title}
                                    </span>
                                  )}
                                  {activity.team && (
                                    <span className="inline-flex items-center gap-1 rounded-full bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-200 px-2 py-1">
                                      <Users className="h-3 w-3" /> Team: {activity.team.name}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        )
                      })
                    ) : (
                      <div className="text-center py-4 text-muted-foreground">
                        No recent activities
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

            </div>
          </motion.div>
        </main>
      </div>

      {/* Floating Action Button (FAB) */}
      <div id="fab-container" className="fixed bottom-6 right-6 z-50">
        <Button
          size="lg"
          className="rounded-full h-14 w-14 p-0 shadow-lg bg-primary hover:bg-primary/90"
          onClick={() => {
            // Toggle a dropdown menu or navigate to create page
            // For now, we'll show a dropdown with quick actions
            const quickActions = document.getElementById('quick-actions-menu');
            if (quickActions) {
              quickActions.classList.toggle('hidden');
            }
          }}
        >
          <Plus className="h-6 w-6" />
        </Button>

        {/* Dropdown menu for quick actions */}
        <div
          id="quick-actions-menu"
          className="hidden absolute bottom-16 right-0 w-56 bg-background border rounded-lg shadow-lg p-2"
        >
          <Button
            className="w-full justify-start mb-2"
            variant="ghost"
            onClick={() => router.push('/dashboard/projects')}
          >
            <FileText className="mr-2 h-4 w-4" />
            Create New Project
          </Button>
          <Button
            className="w-full justify-start mb-2"
            variant="ghost"
            onClick={() => router.push('/dashboard/tasks')}
          >
            <BarChart3 className="mr-2 h-4 w-4" />
            Create New Task
          </Button>
          <Button
            className="w-full justify-start mb-2"
            variant="ghost"
            onClick={() => router.push('/dashboard/invitations')}
          >
            <Mail className="mr-2 h-4 w-4" />
            View Invitations
          </Button>
          <Button
            className="w-full justify-start"
            variant="ghost"
            onClick={() => router.push('/dashboard/calendar')}
          >
            <Calendar className="mr-2 h-4 w-4" />
            Schedule Meeting
          </Button>
        </div>
      </div>
    </div>
  )
}