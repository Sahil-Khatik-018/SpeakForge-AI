import api from "./api.js";

export const getPublicReviews = async () => {
  const response = await api.get("/reviews/public");
  return response.data;
};

export const getMyReview = async () => {
  const response = await api.get("/reviews/me");
  return response.data;
};

export const submitMyReview = async ({ rating, roleLabel, comment }) => {
  const response = await api.post("/reviews", {
    rating,
    roleLabel,
    comment,
  });
  return response.data;
};

export const deleteMyReview = async () => {
  const response = await api.delete("/reviews/me");
  return response.data;
};
