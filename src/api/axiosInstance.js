import axios from 'axios';
import { getToken } from '../utils/storage';

// Base URL as per requirements
const API_BASE_URL = 'https://aapsuj.accevate.co/flutter-api/';

const axiosInstance = axios.create({
    baseURL: API_BASE_URL,
    timeout: 10000,
    headers: {
        'Content-Type': 'application/json',
    },
});

axiosInstance.interceptors.request.use(
    async (config) => {
        try {
            const token = await getToken();
            if (token) {
                config.headers.Authorization = `Bearer ${token}`;
            }
            console.log('[Axios] Request Headers:', config.headers); // Debug info
        } catch (error) {
            console.log('Error getting token', error);
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

axiosInstance.interceptors.response.use(
    (response) => response,
    (error) => {
        return Promise.reject(error);
    }
);

export default axiosInstance;
