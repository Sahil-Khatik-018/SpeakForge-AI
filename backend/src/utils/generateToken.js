import jwt from "jsonwebtoken";

// `v` must match user.tokenVersion, so raising that number signs the user out everywhere.
const generateToken = (user) =>
  jwt.sign({ id: user._id, v: user.tokenVersion }, process.env.JWT_SECRET, {
    algorithm: "HS256",
    expiresIn: process.env.JWT_EXPIRES_IN,
  });

export default generateToken;
