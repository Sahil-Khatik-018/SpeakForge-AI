import { ageOn } from "./birthDate.js";
import { decryptField } from "./crypto.js";

export const getBirthDate = (user) => decryptField(user.birthDateEncrypted, `${user._id}:birthDate`);

/** A user's private details, decrypted. Only for the account owner and a confirmed admin. */
export const privateProfile = (user) => {
  const birthDate = getBirthDate(user);
  return {
    name: user.name,
    username: user.username || "",
    email: user.email,
    phone: decryptField(user.phoneEncrypted, `${user._id}:phone`),
    altEmail: decryptField(user.altEmailEncrypted, `${user._id}:altEmail`),
    birthDate,
    age: birthDate ? ageOn(birthDate) : null,
    state: user.state || "",
    city: user.city || "",
    occupation: user.occupation || "",
    goal: user.goal || "",
    selfUnderstanding: user.selfUnderstanding ?? null,
    selfSpeaking: user.selfSpeaking ?? null,
    selfConfidence: user.selfConfidence ?? null,
    feedbackLanguage: user.feedbackLanguage || "en",
  };
};
