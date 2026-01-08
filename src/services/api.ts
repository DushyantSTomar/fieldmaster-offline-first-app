import axios from 'axios';

// Mock API - In reality, point to your backend URL
const BASE_URL = 'https://api.mock.com'; // Simulate

// Axios instance
const api = axios.create({
    baseURL: BASE_URL,
    timeout: 10000,
});

// Mock Sync Functions
export const mockPushData = async (table: string, data: any) => {
    console.log(`[API] Pushing to ${table}:`, data);
    return new Promise((resolve) => setTimeout(() => resolve({ success: true, id: data.id }), 500));
};

export const mockPullData = async (table: string, lastSyncTime: string) => {
    console.log(`[API] Pulling from ${table} since ${lastSyncTime}`);
    // Return mock data
    return new Promise((resolve) => setTimeout(() => resolve([]), 500));
};

export default api;
