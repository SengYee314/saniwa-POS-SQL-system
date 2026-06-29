import crypto from "node:crypto";
import { Router } from "express";
import { z } from "zod";
import { config } from "../config.js";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { requireSession } from "../middleware/auth.js";
import { cartItemSchema, customerSchema } from "./cart.js";
import { store } from "../lib/jsonStore.js";
import { buildQuote } from "../lib/quoteService.js";
import { formatSalesInvoicePayload } from "../lib/salesInvoiceFormatter.js";
import { createSqlAccountClient } from "../lib/sqlAccountClient.js";

const router = Router();

const createInvoiceSchema = z.object({
  cartItems: z.array(cartItemSchema).min(1),
  customer: customerSchema
});

router.post(
  "/",
  requireSession,
  asyncHandler(async (req, res) => {
    const input = createInvoiceSchema.parse(req.body);
    const sqlAccountClient = createSqlAccountClient();
    const customer = input.customer || { id: "CASH", code: "CASH", name: "Walk-in Customer" };
    const quote = await buildQuote({
      cartItems: input.cartItems,
      customer,
      store,
      sqlAccountClient
    });

    const payload = formatSalesInvoicePayload({
      quote,
      customer,
      staffUser: req.user,
      companyCode: config.sqlAccount.companyCode
    });

    const startedAt = new Date().toISOString();

    try {
      const sqlAccountResponse = await sqlAccountClient.createSalesInvoice(payload);

      await store.update((db) => {
        db.invoiceAuditLogs.push({
          id: crypto.randomUUID(),
          staffUserId: req.user.id,
          customerCode: customer.code || customer.id,
          customerPhone: customer.phone || customer.phone1 || customer.mobile || "",
          subtotal: quote.subtotal,
          discountAmount: quote.discountAmount,
          finalTotal: quote.total,
          sqlAccountInvoiceId: sqlAccountResponse.invoiceId || sqlAccountResponse.DocNo || null,
          status: "posted",
          errorMessage: "",
          createdAt: startedAt
        });
      });

      return res.status(201).json({
        quote,
        payload,
        sqlAccountResponse
      });
    } catch (error) {
      await store.update((db) => {
        db.invoiceAuditLogs.push({
          id: crypto.randomUUID(),
          staffUserId: req.user.id,
          customerCode: customer.code || customer.id,
          customerPhone: customer.phone || customer.phone1 || customer.mobile || "",
          subtotal: quote.subtotal,
          discountAmount: quote.discountAmount,
          finalTotal: quote.total,
          sqlAccountInvoiceId: null,
          status: "failed",
          errorMessage: error.message,
          createdAt: startedAt
        });
      });

      throw error;
    }
  })
);

export default router;
