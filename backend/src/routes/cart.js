import { Router } from "express";
import { z } from "zod";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { requireSession } from "../middleware/auth.js";
import { store } from "../lib/jsonStore.js";
import { buildQuote } from "../lib/quoteService.js";
import { createSqlAccountClient } from "../lib/sqlAccountClient.js";

const router = Router();

export const cartItemSchema = z.object({
  itemCode: z.string().trim().min(1).max(80),
  quantity: z.number().positive()
});

export const customerSchema = z
  .object({
    id: z.string().optional(),
    code: z.string().optional(),
    name: z.string().optional(),
    phone: z.string().optional(),
    phone1: z.string().optional(),
    mobile: z.string().optional(),
    group: z.string().optional(),
    customFields: z.unknown().optional()
  })
  .passthrough()
  .nullable()
  .optional();

const quoteSchema = z.object({
  cartItems: z.array(cartItemSchema).min(1),
  customer: customerSchema
});

router.post(
  "/quote",
  requireSession,
  asyncHandler(async (req, res) => {
    const input = quoteSchema.parse(req.body);
    const quote = await buildQuote({
      cartItems: input.cartItems,
      customer: input.customer || { id: "CASH", code: "CASH", name: "Walk-in Customer" },
      store,
      sqlAccountClient: createSqlAccountClient()
    });

    return res.json({ quote });
  })
);

export default router;
