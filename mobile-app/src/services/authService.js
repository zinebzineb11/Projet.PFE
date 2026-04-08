import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LOGIN_URL, REGISTER_URL } from '../constants/api';

export const authService = {
  login: async (phone, password) => {
    try {
      const response = await axios.post(LOGIN_URL, { phone, password });
      const { token, name } = response.data;
      
      // Sauvegarde du token et des infos user
      await AsyncStorage.setItem('userToken', token);
      await AsyncStorage.setItem('userData', JSON.stringify({ phone, name }));
      
      return response.data;
    } catch (error) {
      console.error("Login Error:", error.response?.data?.detail || error.message);
      throw error;
    }
  },

  register: async (phone, password, name) => {
    try {
      const response = await axios.post(REGISTER_URL, { phone, password, name });
      const { token } = response.data;
      
      await AsyncStorage.setItem('userToken', token);
      await AsyncStorage.setItem('userData', JSON.stringify({ phone, name }));
      
      return response.data;
    } catch (error) {
      console.error("Register Error:", error.response?.data?.detail || error.message);
      throw error;
    }
  },

  logout: async () => {
    await AsyncStorage.removeItem('userToken');
    await AsyncStorage.removeItem('userData');
  },

  getToken: async () => {
    return await AsyncStorage.getItem('userToken');
  },

  getUser: async () => {
    const data = await AsyncStorage.getItem('userData');
    return data ? JSON.parse(data) : null;
  }
};
