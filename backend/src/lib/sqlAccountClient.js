import { config } from "../config.js";
import { MockSqlAccountClient } from "./mockSqlAccount.js";
import { signSqlAccountRequest } from "./sigv4.js";

const jsonHeaders = {
  Accept: "application/json",
  "Content-Type": "application/json"
};

const normalizeStockItem = (raw) => ({
  itemCode: raw.ItemCode || raw.itemCode || raw.Code || raw.code,
  description: raw.Description || raw.description || raw.Desc || raw.desc || "",
  price: Number(raw.UnitPrice ?? raw.Price ?? raw.SellingPrice ?? raw.price ?? 0),
  stockBalance: Number(raw.StockBalance ?? raw.Balance ?? raw.stockBalance ?? 0),
  uom: raw.UOM || raw.uom || raw.BaseUOM || "PCS",
  raw
});

const normalizeCustomer = (raw) => ({
  id: raw.Id || raw.id || raw.CustomerCode || raw.Code || raw.code,
  code: raw.CustomerCode || raw.Code || raw.code,
  name: raw.CompanyName || raw.Name || raw.name || "",
  phone: raw.Phone1 || raw.Phone || raw.Mobile || raw.phone || "",
  group: raw.Group || raw.CustomerGroup || raw.group || "",
  customFields: raw.CustomFields || raw.customFields || raw.UDF || raw.udf || {},
  raw
});

export class SqlAccountClient {
  constructor(sqlConfig = config.sqlAccount) {
    this.config = sqlConfig;
  }

  buildUrl(endpoint) {
    if (!this.config.baseUrl) {
      throw new Error("SQL_ACCOUNT_BASE_URL is required when mock mode is disabled.");
    }
    return new URL(endpoint, this.config.baseUrl);
  }

  async request(endpoint, { method = "GET", query, body } = {}) {
    const url = this.buildUrl(endpoint);

    if (query) {
      Object.entries(query).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== "") {
          url.searchParams.set(key, String(value));
        }
      });
    }

    const payload = body ? JSON.stringify(body) : "";
    const signedHeaders = signSqlAccountRequest({
      method,
      url: url.toString(),
      headers: jsonHeaders,
      body: payload,
      accessKey: this.config.accessKey,
      secretKey: this.config.secretKey,
      region: this.config.region,
      service: this.config.service
    });

    const response = await fetch(url, {
      method,
      headers: signedHeaders,
      body: method === "GET" ? undefined : payload
    });

    const text = await response.text();
    const data = text ? JSON.parse(text) : null;

    if (!response.ok) {
      const error = new Error(`SQL Account API error ${response.status}`);
      error.statusCode = response.status;
      error.payload = data;
      throw error;
    }

    return data;
  }

  async getStockItem(itemCode) {
    const raw = await this.request(this.config.stockItemEndpoint, {
      query: {
        [this.config.stockItemQueryParam]: itemCode,
        CompanyCode: this.config.companyCode || undefined
      }
    });

    const record = Array.isArray(raw) ? raw[0] : raw?.data?.[0] || raw?.data || raw;
    if (!record) {
      const error = new Error(`SQL Account item not found: ${itemCode}`);
      error.statusCode = 404;
      throw error;
    }

    return normalizeStockItem(record);
  }

  async searchCustomers(query) {
    const raw = await this.request(this.config.customerEndpoint, {
      query: {
        [this.config.customerQueryParam]: query,
        CompanyCode: this.config.companyCode || undefined
      }
    });

    const records = Array.isArray(raw) ? raw : raw?.data || raw?.items || [];
    return records.map(normalizeCustomer);
  }

  async createSalesInvoice(payload) {
    return this.request(this.config.salesInvoiceEndpoint, {
      method: "POST",
      query: {
        CompanyCode: this.config.companyCode || undefined
      },
      body: payload
    });
  }
}

export const createSqlAccountClient = () =>
  config.sqlAccount.mock ? new MockSqlAccountClient() : new SqlAccountClient(config.sqlAccount);
