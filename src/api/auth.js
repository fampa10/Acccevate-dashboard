import axiosInstance from './axiosInstance';

export const loginUser = async (userid, password) => {
    console.log('[API] loginUser called with:', { userid, password });
    try {
        const response = await axiosInstance.post('login.php', {
            userid,
            password
        });
        console.log('[API] loginUser success:', response.data);
        return response.data;
    } catch (error) {
        console.log('[API] loginUser error:', error);
        throw error;
    }
};

export const verifyOtp = async (userid, otp) => {
    console.log('[API] verifyOtp called with:', { userid, otp });
    try {
        const response = await axiosInstance.post('verify_otp.php', {
            userid,
            otp
        });
        console.log('[API] verifyOtp success:', response.data);
        return response.data;
    } catch (error) {
        console.log('[API] verifyOtp error:', error);
        throw error;
    }
};
