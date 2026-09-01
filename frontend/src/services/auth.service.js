import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL;

export const googleLogin = async (idToken) => {
  const response = await axios.post(`${API_URL}/auth/google`, {
    idToken,
  });

  return response.data;
};