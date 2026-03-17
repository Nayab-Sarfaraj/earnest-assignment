import express from "express";
import cors from "cors";
import { env } from "./config/env";
import { apiRoutes } from "./routes";
import { errorHandler } from "./middlewares/errorHandler";
import { errorResponse } from "./utils/response";

export const app = express();

app.use(cors({ origin: env.CORS_ORIGIN, credentials: true }));
app.use(express.json());

app.get("/health", (_req, res) => {
  res.status(200).json({ success: true, data: { ok: true }, message: "OK" });
});

app.use("/api", apiRoutes);

app.use((_req, res) => {
  res.status(404).json(errorResponse("Not found"));
});

app.use(errorHandler);

