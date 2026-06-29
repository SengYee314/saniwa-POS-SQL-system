import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import { ZodError } from "zod";
import { config } from "./config.js";
import authRoutes from "./routes/auth.js";
import cartRoutes from "./routes/cart.js";
import customerRoutes from "./routes/customers.js";
import itemRoutes from "./routes/items.js";
import salesInvoiceRoutes from "./routes/salesInvoices.js";

export const createApp = () => {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: config.frontendOrigin,
      credentials: true
    })
  );
  app.use(express.json({ limit: "1mb" }));
  app.use(cookieParser());

  app.get("/health", (_req, res) => {
    res.json({
      ok: true,
      service: "saniwa-pos-backend",
      sqlAccountMode: config.sqlAccount.mock ? "mock" : "live"
    });
  });

  app.use("/api/auth", authRoutes);
  app.use("/api/items", itemRoutes);
  app.use("/api/customers", customerRoutes);
  app.use("/api/cart", cartRoutes);
  app.use("/api/sales-invoices", salesInvoiceRoutes);

  app.use((req, res) => {
    res.status(404).json({ error: `Route not found: ${req.method} ${req.path}` });
  });

  app.use((error, _req, res, _next) => {
    if (error instanceof ZodError) {
      return res.status(400).json({
        error: "Validation failed.",
        issues: error.issues
      });
    }

    const statusCode = error.statusCode || 500;
    return res.status(statusCode).json({
      error: error.message || "Unexpected server error.",
      payload: error.payload
    });
  });

  return app;
};
