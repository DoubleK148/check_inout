import axios, { type AxiosResponse, type AxiosError } from 'axios';

// Create axios instance
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle token refresh
api.interceptors.response.use(
  (response: AxiosResponse) => {
    return response;
  },
  async (error: AxiosError) => {
    const originalRequest = error.config as any; // eslint-disable-line @typescript-eslint/no-explicit-any

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = localStorage.getItem('refreshToken');
        if (refreshToken) {
          const response = await axios.post(
            `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'}/auth/refresh`,
            { refreshToken }
          );

          const { accessToken, refreshToken: newRefreshToken } = response.data;
          localStorage.setItem('accessToken', accessToken);
          localStorage.setItem('refreshToken', newRefreshToken);

          // Retry original request with new token
          originalRequest.headers.Authorization = `Bearer ${accessToken}`;
          return api(originalRequest);
        }
      } catch (refreshError) {
        // Refresh failed, redirect to login
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('user');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

// API response types
export interface ApiResponse<T = unknown> {
  message: string;
  data?: T;
  errors?: string[];
}

export interface PaginationResponse<T> {
  data: T[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalRecords: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

// Auth API
export const authAPI = {
  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }),
  
  register: (userData: Record<string, unknown>) =>
    api.post('/auth/register', userData),
  
  refreshToken: (refreshToken: string) =>
    api.post('/auth/refresh', { refreshToken }),
  
  logout: (refreshToken?: string) =>
    api.post('/auth/logout', { refreshToken }),
  
  getProfile: () =>
    api.get('/auth/profile'),
  
  updateProfile: (data: Record<string, unknown>) =>
    api.put('/auth/profile', data),
  
  changePassword: (currentPassword: string, newPassword: string) =>
    api.put('/auth/change-password', { currentPassword, newPassword }),
};

// Attendance API
export const attendanceAPI = {
  checkIn: (data: Record<string, unknown>) =>
    api.post('/attendance/checkin', data),
  
  checkOut: (attendanceId: string, data: Record<string, unknown>) =>
    api.put(`/attendance/checkout/${attendanceId}`, data),
  
  getTodayStatus: () =>
    api.get('/attendance/today-status'),
  
  getMyRecords: (params?: Record<string, unknown>) =>
    api.get('/attendance/my-records', { params }),
  
  getAllRecords: (params?: Record<string, unknown>) =>
    api.get('/attendance/records', { params }),
  
  getSummary: (userId?: string, params?: Record<string, unknown>) =>
    api.get(userId ? `/attendance/summary/${userId}` : '/attendance/summary', { params }),
};

// Projects API
export const projectsAPI = {
  getProjects: (params?: Record<string, unknown>) =>
    api.get('/projects', { params }),
  
  getProjectById: (id: string) =>
    api.get(`/projects/${id}`),
  
  createProject: (data: Record<string, unknown>) =>
    api.post('/projects', data),
  
  updateProject: (id: string, data: Record<string, unknown>) =>
    api.put(`/projects/${id}`, data),
  
  deleteProject: (id: string) =>
    api.delete(`/projects/${id}`),
  
  getProjectsNearLocation: (lat: number, lng: number, radius?: number) =>
    api.get('/projects/nearby', { params: { lat, lng, radius } }),
  
  getProjectStats: (id: string) =>
    api.get(`/projects/${id}/stats`),
};

// Users API
export const usersAPI = {
  getUsers: (params?: Record<string, unknown>) =>
    api.get('/users', { params }),
  
  getUserById: (id: string) =>
    api.get(`/users/${id}`),
  
  createUser: (data: Record<string, unknown>) =>
    api.post('/users', data),
  
  updateUser: (id: string, data: Record<string, unknown>) =>
    api.put(`/users/${id}`, data),
  
  deleteUser: (id: string) =>
    api.delete(`/users/${id}`),
  
  toggleUserStatus: (id: string) =>
    api.put(`/users/${id}/toggle-status`),
  
  resetPassword: (id: string, newPassword: string) =>
    api.put(`/users/${id}/reset-password`, { newPassword }),
  
  getUserStats: (id: string) =>
    api.get(`/users/${id}/stats`),
  
  getDashboardStats: () =>
    api.get('/users/dashboard/stats'),
};

// Manager API (View-only access)
export const managerAPI = {
  getDashboard: () =>
    api.get('/manager/dashboard'),
  
  getAllUsers: (params?: Record<string, unknown>) =>
    api.get('/manager/users', { params }),
  
  getUserDetails: (userId: string) =>
    api.get(`/manager/users/${userId}`),
  
  getAllAttendanceRecords: (params?: Record<string, unknown>) =>
    api.get('/manager/attendance', { params }),
  
  getAllProjects: (params?: Record<string, unknown>) =>
    api.get('/manager/projects', { params }),
};

// Leave Request API
export const leaveRequestAPI = {
  createLeaveRequest: (data: Record<string, unknown>) =>
    api.post('/leave-requests', data),
  
  getMyLeaveRequests: (params?: Record<string, unknown>) =>
    api.get('/leave-requests/my-requests', { params }),
  
  getLeaveSummary: (params?: Record<string, unknown>) =>
    api.get('/leave-requests/summary', { params }),
  
  cancelLeaveRequest: (requestId: string) =>
    api.put(`/leave-requests/${requestId}/cancel`),
  
  // Manager endpoints
  getAllLeaveRequests: (params?: Record<string, unknown>) =>
    api.get('/leave-requests', { params }),
  
  approveLeaveRequest: (requestId: string) =>
    api.put(`/leave-requests/${requestId}/approve`),
  
  rejectLeaveRequest: (requestId: string, data: Record<string, unknown>) =>
    api.put(`/leave-requests/${requestId}/reject`, data),
};

// Health check
export const healthAPI = {
  check: () =>
    api.get('/health'),
};

export default api;
