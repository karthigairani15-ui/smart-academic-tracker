import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:5000/api',
});

API.interceptors.request.use((config) => {
  console.log('[API] Request', { method: config.method, url: config.url });
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth
export const registerUser = (data) => {
  console.log('[API] registerUser');
  return API.post('/auth/register', data);
};
export const loginUser = (data) => {
  console.log('[API] loginUser');
  return API.post('/auth/login', data);
};

// Tasks
export const fetchTasks = () => {
  console.log('[API] fetchTasks');
  return API.get('/tasks');
};
export const createTask = (data) => {
  console.log('[API] createTask');
  return API.post('/tasks', data);
};
export const updateTask = (id, data) => {
  console.log('[API] updateTask', { id });
  return API.put(`/tasks/${id}`, data);
};
export const deleteTask = (id) => {
  console.log('[API] deleteTask', { id });
  return API.delete(`/tasks/${id}`);
};

// Attendance
export const fetchAttendance = () => {
  console.log('[API] fetchAttendance');
  return API.get('/attendance');
};
export const createAttendance = (data) => {
  console.log('[API] createAttendance');
  return API.post('/attendance', data);
};
export const updateAttendance = (id, data) => {
  console.log('[API] updateAttendance', { id });
  return API.put(`/attendance/${id}`, data);
};
export const deleteAttendance = (id) => {
  console.log('[API] deleteAttendance', { id });
  return API.delete(`/attendance/${id}`);
};

export default API;
