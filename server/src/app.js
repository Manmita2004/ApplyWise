import express from "express";
import cookieParser from "cookie-parser";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";
import authRoutes from "./routes/authRoutes.js";
import applicationRoutes from "./routes/applicationRoutes.js";
import healthRoutes from "./routes/healthRoutes.js";

const app = express();

app.use(express.json({ limit: "10kb" }));
app.use(cookieParser());
app.use("/api/health", healthRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/applications", applicationRoutes);
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
