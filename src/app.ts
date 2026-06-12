import express from "express";
import cors from "cors";

import { authRoutes } from "./modules/auth/auth.route";
import { issueRoutes } from "./modules/issues/issue.route";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "DevPulse API Running",
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/issues", issueRoutes);

const errorHandler: import("express").ErrorRequestHandler = (err, req, res, next) => {
  console.error(err);
  res.status(500).json({
    success: false,
    message: err?.message || "Internal Server Error",
  });
};

app.use(errorHandler);

export default app;
