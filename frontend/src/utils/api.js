import axios from 'axios';

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
});

// Attach JWT token to every request
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth
export const signup = (data) => API.post('/auth/signup', data);
export const login = (data) => API.post('/auth/login', data);
export const getMe = () => API.get('/auth/me');

// Employees
export const addEmployee = (data) => API.post('/employees', data);
export const getAllEmployees = () => API.get('/employees');
export const getEmployeeById = (id) => API.get(`/employees/${id}`);
export const searchEmployees = (params) => API.get('/employees/search', { params });
export const updateEmployee = (id, data) => API.put(`/employees/${id}`, data);
export const deleteEmployee = (id) => API.delete(`/employees/${id}`);

// AI
export const getAIRecommendation = (employeeId) => API.post('/ai/recommend', { employeeId });
export const rankEmployees = () => API.get('/ai/rank');
export const getTrainingSuggestions = (employeeId) => API.post('/ai/training', { employeeId });

export default API;
