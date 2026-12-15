import api from "./api.js";

export const getTermsAndPrivacy = async () => {
  const response = await api.get("/user/terms");
  return response.data;
};

export const acceptConsent = async ({
  isAdult,
  acceptTerms,
  speakingLevel,
}) => {
  const response = await api.post("/user/consent", {
    isAdult,
    acceptTerms,
    speakingLevel,
  });
  return response.data;
};

export const exportMyData = async () => {
  const response = await api.get("/user/export", { responseType: "blob" });
  const blobUrl = URL.createObjectURL(response.data);
  const link = document.createElement("a");
  link.href = blobUrl;
  link.download = "speakforge-my-data.json";
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(blobUrl);
};

export const deleteMyAccount = async () => {
  const response = await api.delete("/user/me");
  return response.data;
};
