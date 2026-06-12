import jwt from "jsonwebtoken";
import config from "../config";

// CREATE TOKEN
export const generateToken = (payload: object) => {
  return jwt.sign(payload, config.secret, { expiresIn: "7d" });
};

// VERIFY TOKEN
export const verifyToken = (token: string) => {
  return jwt.verify(token, config.secret);
};
