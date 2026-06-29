import { Router } from "express";
import { z } from "zod";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { requireSession } from "../middleware/auth.js";
import { store } from "../lib/jsonStore.js";
import { getMembershipStatus } from "../lib/memberService.js";
import { createSqlAccountClient } from "../lib/sqlAccountClient.js";

const router = Router();

const querySchema = z.string().trim().max(80).optional().default("");

router.get(
  "/search",
  requireSession,
  asyncHandler(async (req, res) => {
    const q = querySchema.parse(req.query.q);
    const sqlAccount = createSqlAccountClient();
    const [customers, db] = await Promise.all([sqlAccount.searchCustomers(q), store.read()]);

    const results = customers.map((customer) => ({
      ...customer,
      membership: getMembershipStatus({ customer, members: db.members })
    }));

    return res.json({ customers: results });
  })
);

export default router;
