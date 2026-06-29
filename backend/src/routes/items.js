import { Router } from "express";
import { z } from "zod";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { requireSession } from "../middleware/auth.js";
import { createSqlAccountClient } from "../lib/sqlAccountClient.js";

const router = Router();

const itemCodeSchema = z.string().trim().min(1).max(80);

router.get(
  "/:itemCode",
  requireSession,
  asyncHandler(async (req, res) => {
    const itemCode = itemCodeSchema.parse(req.params.itemCode);
    const sqlAccount = createSqlAccountClient();
    const item = await sqlAccount.getStockItem(itemCode);

    return res.json({ item });
  })
);

export default router;
