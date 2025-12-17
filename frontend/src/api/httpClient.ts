/**
 * HTTP Client - Centralized axios instance for all API calls
 */
import axios, { type AxiosInstance, type AxiosError } from 'axios';
import { env } from '../config/env';
import type { ApiError } from '../types/api';

// Create axios instance with base configuration
const httpClient: AxiosInstance = axios.create({
  baseURL: env.API_BASE_URL, // Backend URL: http://localhost:8000
  timeout: 30000, // 30 seconds timeout
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor: Add authentication token to all requests
httpClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('auth_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor: Handle errors consistently
httpClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<{ message?: string }>) => {
    // Handle 401: Remove invalid token
    if (error.response?.status === 401) {
      localStorage.removeItem('auth_token');
    }

    // Format error response
    const apiError: ApiError = {
      code: error.code || 'UNKNOWN_ERROR',
      message: error.response?.data?.message || error.message || 'An error occurred',
      details: error.response?.data as Record<string, unknown> | undefined,
    };

    return Promise.reject(apiError);
  }
);

export { httpClient };
export default httpClient;
