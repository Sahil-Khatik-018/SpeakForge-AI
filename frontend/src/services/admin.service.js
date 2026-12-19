import api from "./api.js";

// Kept only for this browser tab. The server also ends it after 2 hours.
const TOKEN_KEY = "speakforge_admin_token";

export const hasAdminSession = () => Boolean(sessionStorage.getItem(TOKEN_KEY));
export const endAdminSession = () => sessionStorage.removeItem(TOKEN_KEY);

const request = async (method, url, { data, params } = {}) => {
  const headers = { "X-Admin-Token": sessionStorage.getItem(TOKEN_KEY) || "" };
  return (await api.request({ method, url: `/admin${url}`, data, params, headers })).data;
};

export const requestAdminCode = () => request("post", "/code");
export const startAdminSession = async (requestId, code) => {
  const { adminToken } = await request("post", "/code/verify", { data: { requestId, code } });
  sessionStorage.setItem(TOKEN_KEY, adminToken);
};

export const getOverview = async () => (await request("get", "/overview")).overview;
export const getAlerts = () => request("get", "/alerts");

export const listMessages = (params) => request("get", "/messages", { params });
export const setMessageStatus = (id, status) => request("patch", `/messages/${id}`, { data: { status } });

export const searchUsers = (data) => request("post", "/users/search", { data });
export const getUser = async (id) => (await request("get", `/users/${id}`)).user;
export const updateUser = (id, data) => request("patch", `/users/${id}`, { data });

export const listReviews = (params) => request("get", "/reviews", { params });
export const setReviewApproved = ({ _id, updatedAt }, isApproved) => request("patch", `/reviews/${_id}`, { data: { isApproved, updatedAt } });

export const getAiUsage = async (days) => (await request("get", "/ai", { params: { days } })).usage;
export const listAiCalls = (params) => request("get", "/ai/calls", { params });

export const listLogs = (params) => request("get", "/logs", { params });
