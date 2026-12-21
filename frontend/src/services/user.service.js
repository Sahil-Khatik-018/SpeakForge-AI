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

export const getMyData = async () => (await api.get("/user/export")).data;

/** Saves the data that is already on screen as a JSON file. */
export const saveDataFile = (data) => {
  const blobUrl = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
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

export const getCurrentUser = async () => (await api.get("/user/me")).data;

export const getMyProfile = async () => (await api.get("/user/profile")).data;

export const saveBirthDate = async (birthDate) => (await api.post("/user/birth-date", { birthDate })).data;

export const updateMyProfile = async (changes) => (await api.patch("/user/profile", changes)).data;

export const changeMyPassword = async (currentPassword, newPassword) =>
  (await api.put("/user/password", { currentPassword, newPassword })).data;
