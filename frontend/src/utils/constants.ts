// Application Constants

export const APP_CONFIG = {
  NAME: 'Hệ thống Chấm Công',
  VERSION: '1.0.0',
  DESCRIPTION: 'Hệ thống chấm công web cho nhân viên văn phòng & kỹ thuật',
} as const;

export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    REFRESH: '/auth/refresh',
    LOGOUT: '/auth/logout',
    PROFILE: '/auth/profile',
    CHANGE_PASSWORD: '/auth/change-password',
  },
  ATTENDANCE: {
    CHECKIN: '/attendance/checkin',
    CHECKOUT: '/attendance/checkout',
    TODAY_STATUS: '/attendance/today-status',
    MY_RECORDS: '/attendance/my-records',
    ALL_RECORDS: '/attendance/records',
    SUMMARY: '/attendance/summary',
    DASHBOARD_STATS: '/attendance/dashboard-stats',
  },
  PROJECTS: {
    LIST: '/projects',
    DETAIL: '/projects/:id',
    CREATE: '/projects',
    UPDATE: '/projects/:id',
    DELETE: '/projects/:id',
    NEARBY: '/projects/nearby',
    STATS: '/projects/:id/stats',
  },
  USERS: {
    LIST: '/users',
    DETAIL: '/users/:id',
    CREATE: '/users',
    UPDATE: '/users/:id',
    DELETE: '/users/:id',
  },
} as const;

export const USER_ROLES = {
  EMPLOYEE: 'employee',
  MANAGER: 'manager',
  ADMIN: 'admin',
} as const;

export const ATTENDANCE_STATUS = {
  CHECKED_IN: 'checked_in',
  CHECKED_OUT: 'checked_out',
  LATE: 'late',
  EARLY: 'early',
} as const;

export const ROUTES = {
  LOGIN: '/login',
  CHECKIN: '/checkin',
  CHECKOUT: '/checkout',
  MY_RECORDS: '/my-records',
  DASHBOARD: '/dashboard',
  REPORTS: '/reports',
  PROJECTS: '/projects',
  USERS: '/users',
  PROFILE: '/profile',
  SETTINGS: '/settings',
} as const;

export const PERMISSIONS = {
  [USER_ROLES.EMPLOYEE]: [
    ROUTES.CHECKIN,
    ROUTES.CHECKOUT,
    ROUTES.MY_RECORDS,
    ROUTES.PROFILE,
  ],
  [USER_ROLES.MANAGER]: [
    ROUTES.CHECKIN,
    ROUTES.CHECKOUT,
    ROUTES.MY_RECORDS,
    ROUTES.DASHBOARD,
    ROUTES.REPORTS,
    ROUTES.PROJECTS,
    ROUTES.PROFILE,
  ],
  [USER_ROLES.ADMIN]: [
    ROUTES.CHECKIN,
    ROUTES.CHECKOUT,
    ROUTES.MY_RECORDS,
    ROUTES.DASHBOARD,
    ROUTES.REPORTS,
    ROUTES.PROJECTS,
    ROUTES.USERS,
    ROUTES.PROFILE,
    ROUTES.SETTINGS,
  ],
} as const;

export const VALIDATION_RULES = {
  EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  PASSWORD: {
    MIN_LENGTH: 6,
    REQUIRE_UPPERCASE: true,
    REQUIRE_LOWERCASE: true,
    REQUIRE_NUMBER: true,
  },
  PHONE: /^[0-9]{10,11}$/,
  GPS: {
    MIN_ACCURACY: 100, // meters
    MAX_ACCURACY: 1000, // meters
  },
} as const;

export const UI_CONFIG = {
  TOAST_DURATION: 3000,
  DEBOUNCE_DELAY: 300,
  ANIMATION_DURATION: 300,
  PAGINATION: {
    DEFAULT_PAGE_SIZE: 10,
    PAGE_SIZE_OPTIONS: [10, 25, 50, 100],
  },
  MAP: {
    DEFAULT_ZOOM: 15,
    MIN_ZOOM: 10,
    MAX_ZOOM: 20,
  },
} as const;

export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Lỗi kết nối mạng. Vui lòng kiểm tra kết nối internet.',
  UNAUTHORIZED: 'Bạn không có quyền truy cập.',
  FORBIDDEN: 'Truy cập bị từ chối.',
  NOT_FOUND: 'Không tìm thấy dữ liệu.',
  SERVER_ERROR: 'Lỗi máy chủ. Vui lòng thử lại sau.',
  VALIDATION_ERROR: 'Dữ liệu không hợp lệ.',
  GPS_ERROR: 'Không thể lấy vị trí GPS.',
  CAMERA_ERROR: 'Không thể truy cập camera.',
  PERMISSION_DENIED: 'Quyền truy cập bị từ chối.',
} as const;

export const SUCCESS_MESSAGES = {
  LOGIN_SUCCESS: 'Đăng nhập thành công!',
  LOGOUT_SUCCESS: 'Đăng xuất thành công!',
  CHECKIN_SUCCESS: 'Check-in thành công!',
  CHECKOUT_SUCCESS: 'Check-out thành công!',
  SAVE_SUCCESS: 'Lưu thành công!',
  UPDATE_SUCCESS: 'Cập nhật thành công!',
  DELETE_SUCCESS: 'Xóa thành công!',
} as const;
