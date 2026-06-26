import express from "express";
import cors from "cors";

import { authRoutes } from "./modules/auth/auth.route";
import { issueRoutes } from "./modules/issues/issue.route";
import { errorHandler } from "./middleware/error.middleware";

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

// Global Error Handler
app.use(errorHandler);

export default app;
