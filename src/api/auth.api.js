import axiosInstance from './axiosInstance';

export const loginUser = async (username, password) => {
    try {
        const response = await axiosInstance.post('/login', { username, password });
        return response.data;
    } catch (error) {
        throw error;
    }
};

export const verifyOtp = async (userId, otp) => {
    try {
        const response = await axiosInstance.post('/verify-otp', { userId, otp });
        return response.data;
    } catch (error) {
        throw error;
    }
};
