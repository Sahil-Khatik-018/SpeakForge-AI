import { OAuth2Client } from "google-auth-library";
import ApiError from "../utils/ApiError.js";

let client;
const getClient = () => {
  if (!client) {
    client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
  }
  return client;
};

export const verifyGoogleToken = async (idToken) => {
  try {
    const oAuthClient = getClient();
    const ticket = await oAuthClient.verifyIdToken({
      idToken,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();

    return {
      googleId: payload.sub,
      name: payload.name,
      email: payload.email,
      profilePicture: payload.picture,
      emailVerified: payload.email_verified,
    };
  } catch {
    throw new ApiError(
      401,
      "Invalid or expired Google token. Please sign in again."
    );
  }
};