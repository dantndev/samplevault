import { ipcMain } from 'electron';
import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

// Default API URL
// In development, this comes from .env or defaults to localhost.
// IN PRODUCTION: You must change this string to your deployed server URL before building!
// Example: const API_URL = app.isPackaged ? 'https://samplevault-api.onrender.com/api' : (process.env.VITE_API_URL || 'http://localhost:5000/api');
// For this template, we read from env or default to localhost.
const API_URL = 'https://samplevault-api.onrender.com/api';

export function setupAuthHandlers() {
  ipcMain.handle('auth-check', async () => {
     // In a cloud scenario, "auth-check" might check for a stored valid JWT token locally.
     // For simplicity here, we'll assume the client manages the token or we just return true to force login/register screen.
     // Or we can check if we have a stored session.
     // For now, let's return false to force the login screen on startup unless we persist token.
     return { hasUsers: false, isConnected: true }; 
  });

  ipcMain.handle('auth-register', async (_, { username, password }) => {
    try {
        const response = await axios.post(`${API_URL}/auth/register`, { username, password });
        return response.data;
    } catch (error: any) {
        return { 
            success: false, 
            error: error.response?.data?.error || 'Registration failed. Check your internet connection.' 
        };
    }
  });

  ipcMain.handle('auth-login', async (_, { username, password }) => {
    try {
        const response = await axios.post(`${API_URL}/auth/login`, { username, password });
        return response.data;
    } catch (error: any) {
        return { 
            success: false, 
            error: error.response?.data?.error || 'Login failed. Check your internet connection.' 
        };
    }
  });
}
