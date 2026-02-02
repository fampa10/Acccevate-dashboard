import axiosInstance from './axiosInstance';
import { getToken } from '../utils/storage';

export const getDashboardData = async () => {
    console.log('[API] getDashboardData called');
    try {
        
        const token = await getToken();
        console.log('[API] Current Token being used:', token);

        const response = await axiosInstance.post('dashboard.php', {});
        console.log('[API] getDashboardData success:', response.data);
        return response.data;
    } catch (error) {
        console.log('[API] getDashboardData error:', error);
        throw error;
    }
};
