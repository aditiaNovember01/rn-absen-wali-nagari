export const API_CONFIG = {
  BASE_URL: 'https://foothold-dentist-creole.ngrok-free.dev/api',
  TIMEOUT: 30000,
};

export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    LOGOUT: '/auth/logout',
    USER: '/auth/user',
  },
  FIELD_DUTY: {
    SUBMIT: '/field-duty',
    LIST: '/field-duty',
  },
  LEAVE: {
    SUBMIT: '/leave',
    HISTORY: '/leave',
  },
  ATTENDANCE: {
    CHECK_IN: '/attendance/check-in',
    CHECK_OUT: '/attendance/check-out',
    TODAY: '/attendance/today',
  },
  OFFICE: {
    LOCATION: '/office/location',
  },
  UPLOAD: {
    DOCUMENT: '/upload',
  },
};

