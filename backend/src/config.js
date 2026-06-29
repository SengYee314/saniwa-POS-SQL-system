import dotenv from "dotenv";

dotenv.config();

const numberFromEnv = (name, fallback) => {
  const raw = process.env[name];
  if (!raw) return fallback;
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const boolFromEnv = (name, fallback) => {
  const raw = process.env[name];
  if (!raw) return fallback;
  return ["1", "true", "yes", "on"].includes(raw.toLowerCase());
};

export const config = {
  nodeEnv: process.env.NODE_ENV || "development",
  port: numberFromEnv("PORT", 4000),
  host: process.env.HOST || "127.0.0.1",
  frontendOrigin: process.env.FRONTEND_ORIGIN || "http://localhost:5173",
  sessionCookieName: process.env.SESSION_COOKIE_NAME || "saniwa_sid",
  sessionTtlHours: numberFromEnv("SESSION_TTL_HOURS", 12),
  seedAdminUsername: process.env.SEED_ADMIN_USERNAME || "admin",
  seedAdminPassword: process.env.SEED_ADMIN_PASSWORD || "admin123",
  sqlAccount: {
    mock: boolFromEnv("SQL_ACCOUNT_MOCK", true),
    baseUrl: process.env.SQL_ACCOUNT_BASE_URL || "",
    accessKey: process.env.SQL_ACCOUNT_ACCESS_KEY || "",
    secretKey: process.env.SQL_ACCOUNT_SECRET_KEY || "",
    region: process.env.SQL_ACCOUNT_REGION || "ap-southeast-1",
    service: process.env.SQL_ACCOUNT_SERVICE || "execute-api",
    companyCode: process.env.SQL_ACCOUNT_COMPANY_CODE || "",
    stockItemEndpoint: process.env.SQL_ACCOUNT_STOCKITEM_ENDPOINT || "/api/StockItem",
    customerEndpoint: process.env.SQL_ACCOUNT_CUSTOMER_ENDPOINT || "/api/Customer",
    salesInvoiceEndpoint: process.env.SQL_ACCOUNT_SALESINVOICE_ENDPOINT || "/api/SalesInvoice",
    stockItemQueryParam: process.env.SQL_ACCOUNT_STOCKITEM_QUERY_PARAM || "ItemCode",
    customerQueryParam: process.env.SQL_ACCOUNT_CUSTOMER_QUERY_PARAM || "q",
    invoiceUrlTemplate: process.env.SQL_ACCOUNT_INVOICE_URL_TEMPLATE || ""
  }
};
