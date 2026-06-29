import bcrypt from "bcryptjs";
import { Router } from "express";
import { z } from "zod";
import { config } from "../config.js";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { createSession, destroySession, requireSession, sessionCookieOptions } from "../middleware/auth.js";
import { store } from "../lib/jsonStore.js";

const router = Router();

const loginSchema = z.object({
  username: z.string().min(1),
  password: z.string().min(1)
});

router.post(
  "/login",
  asyncHandler(async (req, res) => {
    const input = loginSchema.parse(req.body);
    const db = await store.read();
    const user = db.users.find((candidate) => candidate.username === input.username);

    if (!user || !(await bcrypt.compare(input.password, user.passwordHash))) {
      return res.status(401).json({ error: "Invalid username or password." });
    }

    const session = await createSession(user);

    res.cookie(config.sessionCookieName, session.sessionId, sessionCookieOptions());
    return res.json({
      user: {
        id: user.id,
        username: user.username,
        role: user.role
      },
      expiresAt: session.expiresAt
    });
  })
);

router.post(
  "/logout",
  asyncHandler(async (req, res) => {
    await destroySession(req.cookies?.[config.sessionCookieName]);
    res.clearCookie(config.sessionCookieName, sessionCookieOptions());
    return res.json({ ok: true });
  })
);

router.get("/me", requireSession, (req, res) => {
  res.json({ user: req.user });
});

export default router;
