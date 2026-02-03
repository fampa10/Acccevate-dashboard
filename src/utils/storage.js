import AsyncStorage from '@react-native-async-storage/async-storage';
import { TOKEN_KEY } from './constants';

export const saveToken = async (token) => {
    try {
        if (!token) return;
        await AsyncStorage.setItem(TOKEN_KEY, token);
    } catch (error) {
        console.error('Error saving token', error);
        throw error;
    }
};

export const getToken = async () => {
    try {
        return await AsyncStorage.getItem(TOKEN_KEY);
    } catch (error) {
        console.error('Error getting token', error);
        return null;
    }
};

export const removeToken = async () => {
    try {
        await AsyncStorage.removeItem(TOKEN_KEY);
    } catch (error) {
        console.error('Error removing token', error);
    }
};
