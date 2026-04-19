import axios from "axios"

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api"

// Create axios instance
const apiClient = axios.create({
    baseURL: API_URL,
    headers: {
        "Content-Type": "application/json",
    },
    timeout: 60000,
})

// Add request interceptor for authentication
apiClient.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem("authToken")
        if (token) {
            config.headers.Authorization = `Bearer ${token}`
        }
        return config
    },
    (error) => Promise.reject(error)
)

// Add response interceptor for error handling
apiClient.interceptors.response.use(
    (response) => response.data,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem("authToken")
            window.location.href = "/login"
        }
        return Promise.reject(error.response?.data || error.message)
    }
)

// ==================== AUTH API ====================

export const authAPI = {
    register: (data) => apiClient.post("/auth/register", data),
    login: (data) => apiClient.post("/auth/login", data),
    getMe: () => apiClient.get("/auth/me"),
}

// ==================== PROJECT API ====================

export const projectAPI = {
    generatePlan: (projectData) => apiClient.post("/projects/generate", projectData),
    getProjects: () => apiClient.get("/projects"),
    getProject: (projectId) => apiClient.get(`/projects/${projectId}`),
    getDashboard: (projectId) => apiClient.get(`/projects/${projectId}/dashboard`),
    updateProject: (projectId, updates) => apiClient.put(`/projects/${projectId}`, updates),
    deleteProject: (projectId) => apiClient.delete(`/projects/${projectId}`),
    recalculateHealth: (projectId) => apiClient.post(`/projects/${projectId}/health`),

    // Feature 1: Selective Regeneration
    regenerateTasks: (projectId) => apiClient.post(`/projects/${projectId}/regenerate/tasks`),
    regenerateTimeline: (projectId) => apiClient.post(`/projects/${projectId}/regenerate/timeline`),
    regenerateRisks: (projectId) => apiClient.post(`/projects/${projectId}/regenerate/risks`),
    regenerateInsights: (projectId) => apiClient.post(`/projects/${projectId}/regenerate/insights`),
}

// ==================== TASK API ====================

export const taskAPI = {
    getTasksBoard: (projectId) => apiClient.get(`/projects/${projectId}/tasks/board`),
    getTasks: (projectId, filters = {}) => {
        const params = new URLSearchParams(filters)
        return apiClient.get(`/projects/${projectId}/tasks?${params.toString()}`)
    },
    getTask: (projectId, taskId) => apiClient.get(`/projects/${projectId}/tasks/${taskId}`),
    createTask: (projectId, taskData) => apiClient.post(`/projects/${projectId}/tasks`, taskData),
    updateTask: (projectId, taskId, updates) =>
        apiClient.put(`/projects/${projectId}/tasks/${taskId}`, updates),
    deleteTask: (projectId, taskId) => apiClient.delete(`/projects/${projectId}/tasks/${taskId}`),

    // Feature 3: Dependency graph
    getDependencyGraph: (projectId) =>
        apiClient.get(`/projects/${projectId}/tasks/dependency-graph`),

    // Feature 6: AI Reprioritization
    reprioritizeTasks: (projectId, criteria) =>
        apiClient.post(`/projects/${projectId}/tasks/reprioritize`, { criteria }),
}

// ==================== TIMELINE API ====================

export const timelineAPI = {
    getTimeline: (projectId) => apiClient.get(`/projects/${projectId}/timeline`),
}

// ==================== RISK API ====================

export const riskAPI = {
    getRisks: (projectId, filters = {}) => {
        const params = new URLSearchParams(filters)
        return apiClient.get(`/projects/${projectId}/risks?${params.toString()}`)
    },
    updateRisk: (projectId, riskId, updates) =>
        apiClient.put(`/projects/${projectId}/risks/${riskId}`, updates),
}

// ==================== INSIGHTS API ====================

export const insightsAPI = {
    getInsights: (projectId) => apiClient.get(`/projects/${projectId}/insights`),
    getHighImpactRecommendations: (projectId) =>
        apiClient.get(`/projects/${projectId}/insights/recommendations/top`),
}

// ==================== MEMBER API (Feature 4) ====================

export const memberAPI = {
    getMembers: (projectId) => apiClient.get(`/projects/${projectId}/members`),
    inviteMember: (projectId, data) =>
        apiClient.post(`/projects/${projectId}/members/invite`, data),
    removeMember: (projectId, userId) =>
        apiClient.delete(`/projects/${projectId}/members/${userId}`),
    updateMemberRole: (projectId, userId, role) =>
        apiClient.put(`/projects/${projectId}/members/${userId}/role`, { role }),
}

// ==================== NOTIFICATION API (Feature 5) ====================

export const notificationAPI = {
    getNotifications: () => apiClient.get("/notifications"),
    markRead: (id) => apiClient.put(`/notifications/${id}/read`),
    markAllRead: () => apiClient.put("/notifications/read-all"),
}

// ==================== HEALTH CHECK ====================

export const healthAPI = {
    check: () => apiClient.get("/health"),
}

export default apiClient
