import api from "./api.js";

const post = async (path, body) => (await api.post(`/auth/${path}`, body)).data;

export const googleLogin = (idToken) => post("google", { idToken });
export const passwordLogin = (identifier, password) => post("login", { identifier, password });
export const requestSignup = (details) => post("signup", details);
export const verifySignup = (requestId, code) => post("signup/verify", { requestId, code });
export const requestPasswordReset = (email) => post("password/forgot", { email });
export const resetPassword = (details) => post("password/reset", details);
