import axios from 'axios';
import { API_URL, FEEDBACK_URL } from '../constants/api';
import { authService } from './authService';

const getHeaders = async () => {
  const token = await authService.getToken();
  return {
    headers: {
      Authorization: `Bearer ${token}`
    }
  };
};

export const chatService = {
  sendMessage: async (query, session_id, context) => {
    try {
      const headers = await getHeaders();
      const response = await axios.post(API_URL, { 
        query,
        session_id,
        context
      }, headers);
      return response.data;
    } catch (error) {
      console.error("Chat API Error:", error.message);
      if (error.response && error.response.status === 401) {
        // Token expiré ou invalide
        await authService.logout();
        alert("Session expirée. Veuillez recharger l'application (Touche 'r' dans le terminal Expo) pour vous reconnecter.");
      }
      throw error;
    }
  },

  sendFeedback: async (session_id, query, response, is_positive, context) => {
    try {
      const headers = await getHeaders();
      await axios.post(FEEDBACK_URL, {
        session_id,
        query: query || "Inconnue",
        response,
        is_positive,
        context
      }, headers);
      return true;
    } catch (error) {
      console.error("Feedback API Error:", error.message);
      throw error;
    }
  }
};
