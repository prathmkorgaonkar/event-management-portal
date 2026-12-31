
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import authRoutes from "./routes/auth.routes";
import { errorHandler } from "./middlewares/error.middleware";
import categoryRoutes from "./routes/category.routes";
import eventRoutes from "./routes/event.routes";
import path from "node:path";

const app = express();

app.use(helmet());

app.use(
  cors({
    origin: [process.env.CLIENT_URL || "http://localhost:3000", "http://127.0.0.1:5500", "http://localhost:5500"],
    credentials: true
  })
);

const uploadRoot = process.env.FILE_LOCATION;

if (!uploadRoot) {
  throw new Error("FILE_LOCATION environment variable is missing");
}

app.use("/uploads", express.static(path.resolve(uploadRoot)));

app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));

app.use(morgan("dev"));

app.use("/api/auth", authRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/events", eventRoutes);

app.get("/api/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "Event Management API is running",
    timestamp: new Date().toISOString()
  });
});

app.use(errorHandler);

export default app;
