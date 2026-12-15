import api from "./api.js";

export const submitContactMessage = async ({ name, email, subject, message }) => {
  const response = await api.post("/contact", { name, email, subject, message });
  return response.data;
};
