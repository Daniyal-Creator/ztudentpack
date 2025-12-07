"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { motion } from "framer-motion"
import {
  Search,
  Users,
  Mail,
  CheckCircle,
  XCircle,
  Clock,
  UserPlus,
  ArrowLeft,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { useAuth } from "@/contexts/auth.context"
import { teamInvitationApi } from "@/lib/api"
import { useTheme } from "next-themes"

interface TeamInvitation {
  id: string
  email: string
  role: string
  status: "PENDING" | "ACCEPTED" | "REJECTED" | "EXPIRED"
  createdAt: string
  updatedAt: string
  team: {
    id: string
    name: string
    description?: string
  }
  inviter: {
    id: string
    name: string
    email: string
    image?: string
  }
}

export default function InvitationsPage() {
  const [invitations, setInvitations] = useState<TeamInvitation[]>([])
  const [filteredInvitations, setFilteredInvitations] = useState<TeamInvitation[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [showSendModal, setShowSendModal] = useState(false)
  const [newInvitation, setNewInvitation] = useState({
    email: "",
    teamId: "",
  })
  const [isSending, setIsSending] = useState(false)
  const [teams, setTeams] = useState<any[]>([])
  
  const { user } = useAuth()
  const router = useRouter()
  const { theme } = useTheme()

  useEffect(() => {
    if (!user) {
      router.push("/login")
      return
    }

    fetchInvitations()
    fetchTeams()
  }, [user, router])

  useEffect(() => {
    let filtered = invitations

    if (searchQuery) {
      filtered = filtered.filter(invitation =>
        invitation.team.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        invitation.inviter.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        invitation.email.toLowerCase().includes(searchQuery.toLowerCase())
      )
    }

    if (statusFilter !== "all") {
      filtered = filtered.filter(invitation => invitation.status === statusFilter)
    }

    setFilteredInvitations(filtered)
  }, [invitations, searchQuery, statusFilter])

  const fetchInvitations = async () => {
    try {
      const response = await teamInvitationApi.getInvitations()
      if (response.success && response.data) {
        setInvitations(response.data as TeamInvitation[])
      }
    } catch (error) {
      console.error('Failed to fetch invitations:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const fetchTeams = async () => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'}/teams`, {
        headers: {
          'Authorization': `Bearer ${typeof window !== 'undefined' ? localStorage.getItem('token') : ''}`,
          'Content-Type': 'application/json',
        },
      })
      const data = await response.json()
      setTeams(data || [])
    } catch (error) {
      console.error('Failed to fetch teams:', error)
    }
  }

  const handleSendInvitation = async () => {
    if (!newInvitation.email.trim() || !newInvitation.teamId) return

    setIsSending(true)
    try {
      const response = await teamInvitationApi.sendInvitation(newInvitation)
      if (response.success) {
        setNewInvitation({ email: "", teamId: "" })
        setShowSendModal(false)
        await fetchInvitations()
      }
    } catch (error) {
      console.error('Failed to send invitation:', error)
    } finally {
      setIsSending(false)
    }
  }

  const handleRespondToInvitation = async (invitationId: string, action: 'ACCEPTED' | 'REJECTED') => {
    try {
      const response = await teamInvitationApi.respondToInvitation({ invitationId, action })
      if (response.success) {
        await fetchInvitations()
      }
    } catch (error) {
      console.error('Failed to respond to invitation:', error)
    }
  }

  const handleCancelInvitation = async (invitationId: string) => {
    if (!confirm('Are you sure you want to cancel this invitation?')) return

    try {
      const response = await teamInvitationApi.cancelInvitation(invitationId)
      if (response.success) {
        await fetchInvitations()
      }
    } catch (error) {
      console.error('Failed to cancel invitation:', error)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "PENDING": return "bg-yellow-100 text-yellow-800 dark:bg-yellow-800 dark:text-yellow-100"
      case "ACCEPTED": return "bg-green-100 text-green-800 dark:bg-green-800 dark:text-green-100"
      case "REJECTED": return "bg-red-100 text-red-800 dark:bg-red-800 dark:text-red-100"
      case "EXPIRED": return "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-100"
      default: return "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-100"
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "PENDING": return <Clock className="h-4 w-4" />
      case "ACCEPTED": return <CheckCircle className="h-4 w-4" />
      case "REJECTED": return <XCircle className="h-4 w-4" />
      case "EXPIRED": return <Clock className="h-4 w-4" />
      default: return <Clock className="h-4 w-4" />
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading invitations...</p>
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
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <h1 className="text-xl font-semibold">Team Invitations</h1>
          </div>

          <div className="flex items-center gap-4">
            <Button onClick={() => setShowSendModal(true)}>
              <UserPlus className="h-4 w-4 mr-2" />
              Send Invitation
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
          {/* Search and Filter */}
          <div className="flex items-center gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search invitations..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 w-64"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 border rounded-md bg-background"
            >
              <option value="all">All Status</option>
              <option value="PENDING">Pending</option>
              <option value="ACCEPTED">Accepted</option>
              <option value="REJECTED">Rejected</option>
              <option value="EXPIRED">Expired</option>
            </select>
          </div>

          {/* Invitations List */}
          <Card>
            <CardHeader>
              <CardTitle>Invitations</CardTitle>
            </CardHeader>
            <CardContent>
              {filteredInvitations.length > 0 ? (
                <div className="space-y-4">
                  {filteredInvitations.map((invitation) => (
                    <div key={invitation.id} className="flex items-start gap-4 p-4 border rounded-lg">
                      <Avatar className="h-10 w-10">
                        <AvatarImage src={invitation.inviter.image} alt={invitation.inviter.name} />
                        <AvatarFallback>
                          {invitation.inviter.name.charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 space-y-2">
                        <div className="flex items-center gap-2">
                          <h3 className="font-medium">{invitation.team.name}</h3>
                          <Badge className={getStatusColor(invitation.status)}>
                            {getStatusIcon(invitation.status)}
                            <span className="ml-1">{invitation.status}</span>
                          </Badge>
                        </div>
                        
                        <div className="text-sm text-muted-foreground">
                          <p>Invited by {invitation.inviter.name} ({invitation.inviter.email})</p>
                          <p>Role: {invitation.role}</p>
                          <p>Invited: {new Date(invitation.createdAt).toLocaleDateString()}</p>
                        </div>

                        {invitation.team.description && (
                          <p className="text-sm text-muted-foreground">
                            {invitation.team.description}
                          </p>
                        )}

                        {invitation.status === "PENDING" && (
                          <div className="flex gap-2 mt-3">
                            <Button
                              size="sm"
                              onClick={() => handleRespondToInvitation(invitation.id, "ACCEPTED")}
                              className="bg-green-600 hover:bg-green-700"
                            >
                              Accept
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleRespondToInvitation(invitation.id, "REJECTED")}
                              className="border-red-600 text-red-600 hover:bg-red-50"
                            >
                              Reject
                            </Button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  No invitations found
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </main>

      {/* Send Invitation Modal */}
      {showSendModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-background border rounded-lg shadow-lg p-6 w-full max-w-md mx-4"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">Send Team Invitation</h2>
              <Button variant="ghost" size="icon" onClick={() => setShowSendModal(false)}>
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </Button>
            </div>

            <div className="space-y-4">
              <div>
                <label htmlFor="email" className="text-sm font-medium">Email</label>
                <Input
                  id="email"
                  type="email"
                  value={newInvitation.email}
                  onChange={(e) => setNewInvitation({ ...newInvitation, email: e.target.value })}
                  placeholder="Enter email address"
                />
              </div>

              <div>
                <label htmlFor="teamId" className="text-sm font-medium">Team</label>
                <select
                  id="teamId"
                  value={newInvitation.teamId}
                  onChange={(e) => setNewInvitation({ ...newInvitation, teamId: e.target.value })}
                  className="w-full px-3 py-2 border rounded-md bg-background"
                >
                  <option value="">Select a team</option>
                  {teams.map((team: any) => (
                    <option key={team.id} value={team.id}>
                      {team.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <Button variant="outline" onClick={() => setShowSendModal(false)}>
                  Cancel
                </Button>
                <Button onClick={handleSendInvitation} disabled={isSending || !newInvitation.email.trim() || !newInvitation.teamId}>
                  {isSending ? "Sending..." : "Send Invitation"}
                </Button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  )
}