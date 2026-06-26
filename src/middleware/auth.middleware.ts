import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import config from "../config";

export const authMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return res.status(401).json({
        success: false,
        message: "Authorization header missing",
      });
    }

    const token = authHeader.startsWith("Bearer ")
      ? (authHeader.split(" ")[1] as string)
      : authHeader;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Token missing",
      });
    }

    console.log("AUTH HEADER =>", authHeader);
    console.log("TOKEN =>", token);
    console.log("JWT SECRET =>", config.secret);

    const decoded = jwt.verify(token, config.secret as string);

    console.log("DECODED =>", decoded);

    (req as any).user = decoded;

    next();
  } catch (error) {
    console.log("JWT ERROR =>", error);

    return res.status(401).json({
      success: false,
      message: "Invalid or expired token",
    });
  }
};
