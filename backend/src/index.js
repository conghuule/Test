import "dotenv/config";
import express from "express";
import cors from "cors";
import swaggerUi from "swagger-ui-express";
import apiRouter from "./routes/api.js";
import { MESSAGES } from "./constants/messages.js";
import openApiSpec from "./docs/openapi.js";

const app = express();
const port = Number(process.env.PORT || 4000);

app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(openApiSpec));

app.use("/api", apiRouter);

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ message: MESSAGES.INTERNAL_ERROR });
});

app.listen(port, () => {
  console.log(`Backend running on port ${port}`);
});
