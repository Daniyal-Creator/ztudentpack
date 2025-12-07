const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'

export interface ApiResponse<T = any> {
  success?: boolean
  data?: T
  error?: string
  message?: string
  details?: any[]
}

class ApiClient {
  private baseURL: string

  constructor(baseURL: string) {
    this.baseURL = baseURL
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const url = `${this.baseURL}${endpoint}`
    
    const config: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    }

    // Add authorization token if available
    let token = null
    if (typeof window !== 'undefined') {
      // Check localStorage first (for "remember me" users)
      token = localStorage.getItem('token')
      // If not in localStorage, check sessionStorage (for non-"remember me" users)
      if (!token) {
        token = sessionStorage.getItem('token')
      }
    }
    
    if (token) {
      config.headers = {
        ...config.headers,
        Authorization: `Bearer ${token}`,
      }
    }

    try {
      const response = await fetch(url, config)
      const data = await response.json()

      if (!response.ok) {
        // Log detailed error for debugging
        console.error('API Error:', {
          status: response.status,
          statusText: response.statusText,
          url,
          data
        })
        
        return {
          error: data.error || data.message || 'Something went wrong',
          details: data.details || [],
        }
      }

      return {
        success: true,
        data: data.data || data,
        message: data.message,
      }
    } catch (error) {
      // Log detailed error for debugging
      console.error('API Client Error:', error)
      
      return {
        error: error instanceof Error ? error.message : 'Network error',
      }
    }
  }

  async get<T>(endpoint: string): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { method: 'GET' })
  }

  async post<T>(endpoint: string, data?: any): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    })
  }

  async put<T>(endpoint: string, data?: any): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    })
  }

  async delete<T>(endpoint: string): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { method: 'DELETE' })
  }

  async customRequest<T>(endpoint: string, options: RequestInit): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, options)
  }
}

export const apiClient = new ApiClient(API_BASE_URL)

// Auth API functions
export const authApi = {
  register: (name: string, email: string, password: string, confirmPassword: string) =>
    apiClient.post('/auth/register', { name, email, password, confirmPassword }),

  login: (email: string, password: string, rememberMe?: boolean) =>
    apiClient.post('/auth/login', { email, password, rememberMe }),

  forgotPassword: (email: string) =>
    apiClient.post('/auth/forgot-password', { email }),

  resetPassword: (token: string, password: string, confirmPassword: string) =>
    apiClient.post('/auth/reset-password', { token, password, confirmPassword }),

  getProfile: () => apiClient.get('/auth/profile'),
}

// User API functions
export const userApi = {
  getProfile: () => apiClient.get('/user/profile'),
  updateProfile: (data: any) => apiClient.put('/user/profile', data),
  changePassword: (currentPassword: string, newPassword: string) =>
    apiClient.post('/user/change-password', { currentPassword, newPassword }),
}

// Project API functions
export const projectApi = {
  getProjects: (teamId?: string, status?: string) => {
    const params = new URLSearchParams()
    if (teamId) params.append('teamId', teamId)
    if (status) params.append('status', status)
    const query = params.toString() ? `?${params.toString()}` : ''
    return apiClient.get(`/projects${query}`)
  },
  
  getProjectById: (id: string) => apiClient.get(`/projects/${id}`),
  
  createProject: (data: {
    title: string
    description?: string
    dueDate?: string
    teamId?: string
  }) => apiClient.post('/projects', data),
  
  updateProject: (id: string, data: {
    title?: string
    description?: string
    status?: string
    dueDate?: string
    teamId?: string
  }) => apiClient.put(`/projects/${id}`, data),
  
  deleteProject: (id: string) => apiClient.delete(`/projects/${id}`),
}

// Task API functions
export const taskApi = {
  getTasks: (projectId?: string, teamId?: string, status?: string) => {
    const params = new URLSearchParams()
    if (projectId) params.append('projectId', projectId)
    if (teamId) params.append('teamId', teamId)
    if (status) params.append('status', status)
    const query = params.toString() ? `?${params.toString()}` : ''
    return apiClient.get(`/tasks${query}`)
  },
  
  getTaskById: (id: string) => apiClient.get(`/tasks/${id}`),
  
  createTask: (data: {
    title: string
    description?: string
    priority?: string
    dueDate?: string
    projectId?: string
    teamId?: string
    assigneeId?: string
  }) => apiClient.post('/tasks', data),
  
  updateTask: (id: string, data: {
    title?: string
    description?: string
    status?: string
    priority?: string
    dueDate?: string
    assigneeId?: string
  }) => apiClient.put(`/tasks/${id}`, data),
  
  deleteTask: (id: string) => apiClient.delete(`/tasks/${id}`),
  
  addComment: (taskId: string, content: string) =>
    apiClient.post(`/tasks/${taskId}/comments`, { content }),

  // Task dependencies
  getTaskDependencies: (taskId: string) =>
    apiClient.get(`/tasks/${taskId}/dependencies`),
  
  addTaskDependency: (taskId: string, dependsOnTaskId: string) =>
    apiClient.post('/tasks/dependencies', { taskId, dependsOnTaskId }),
  
  removeTaskDependency: (taskId: string, dependsOnTaskId: string) =>
    apiClient.customRequest('/tasks/dependencies', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ taskId, dependsOnTaskId })
    }),

  // Recurring tasks
  createRecurringTask: (data: {
    title: string
    description?: string
    priority?: string
    dueDate?: string
    projectId?: string
    teamId?: string
    assigneeId?: string
    recurringPattern: string
    recurringEndDate?: string
  }) => apiClient.post('/tasks/recurring', data),
}

// Team API functions
export const teamApi = {
  getTeams: () => apiClient.get('/teams'),
  
  getTeamById: (id: string) => apiClient.get(`/teams/${id}`),
  
  createTeam: (data: {
    name: string
    description?: string
  }) => apiClient.post('/teams', data),
  
  inviteToTeam: (teamId: string, email: string) =>
    apiClient.post('/teams/invite', { teamId, email }),
  
  updateTeamMemberRole: (teamId: string, userId: string, role: string) =>
    apiClient.put('/teams/member-role', { teamId, userId, role }),
  
  leaveTeam: (teamId: string) => apiClient.delete(`/teams/${teamId}/leave`),
}

// Team Invitation API functions
export const teamInvitationApi = {
  getInvitations: () => apiClient.get('/team-invitations'),
  
  sendInvitation: (data: {
    email: string
    teamId: string
  }) => apiClient.post('/team-invitations/send', data),
  
  respondToInvitation: (data: {
    invitationId: string
    action: 'ACCEPTED' | 'REJECTED'
  }) => apiClient.put('/team-invitations/respond', data),
  
  cancelInvitation: (invitationId: string) => apiClient.delete(`/team-invitations/${invitationId}`),
}

// Activity API functions
export const activityApi = {
  getActivities: (limit?: number, offset?: number) => {
    const params = new URLSearchParams()
    if (limit) params.append('limit', limit.toString())
    if (offset) params.append('offset', offset.toString())
    const query = params.toString() ? `?${params.toString()}` : ''
    return apiClient.get(`/activities${query}`)
  },
}

// File API functions
export const fileApi = {
  getFiles: (projectId?: string, taskId?: string) => {
    const params = new URLSearchParams()
    if (projectId) params.append('projectId', projectId)
    if (taskId) params.append('taskId', taskId)
    const query = params.toString() ? `?${params.toString()}` : ''
    return apiClient.get(`/files${query}`)
  },
  
  getFileById: (id: string) => apiClient.get(`/files/${id}`),
  
  uploadFile: (data: {
    name: string
    url: string
    size: number
    type: string
    projectId?: string
    taskId?: string
  }) => apiClient.post('/files', data),
  
  updateFile: (id: string, data: { name?: string }) =>
    apiClient.put(`/files/${id}`, data),
  
  deleteFile: (id: string) => apiClient.delete(`/files/${id}`),
}