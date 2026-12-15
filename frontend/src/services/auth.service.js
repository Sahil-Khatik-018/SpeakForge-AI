import api from "./api.js";

export const googleLogin = async (idToken) => {
  const response = await api.post("/auth/google", {
    idToken,
  });

  return response.data;
};