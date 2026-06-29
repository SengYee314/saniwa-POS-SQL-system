import crypto from "node:crypto";
import { config } from "../config.js";
import { store } from "../lib/jsonStore.js";

const hashSessionId = (sessionId) =>
  crypto.createHash("sha256").update(sessionId, "utf8").digest("hex");

export const createSession = async (user) => {
  const sessionId = crypto.randomUUID();
  const now = Date.now();
  const expiresAt = new Date(now + config.sessionTtlHours * 60 * 60 * 1000).toISOString();

  await store.update((db) => {
    db.sessions = db.sessions.filter((session) => new Date(session.expiresAt).getTime() > now);
    db.sessions.push({
      id: crypto.randomUUID(),
      sessionHash: hashSessionId(sessionId),
      userId: user.id,
      expiresAt,
      createdAt: new Date(now).toISOString()
    });
  });

  return { sessionId, expiresAt };
};

export const destroySession = async (sessionId) => {
  if (!sessionId) return;
  const sessionHash = hashSessionId(sessionId);

  await store.update((db) => {
    db.sessions = db.sessions.filter((session) => session.sessionHash !== sessionHash);
  });
};

export const sessionCookieOptions = () => ({
  httpOnly: true,
  sameSite: "lax",
  secure: config.nodeEnv === "production",
  maxAge: config.sessionTtlHours * 60 * 60 * 1000,
  path: "/"
});

export const requireSession = async (req, res, next) => {
  const sessionId = req.cookies?.[config.sessionCookieName];

  if (!sessionId) {
    return res.status(401).json({ error: "Authentication required." });
  }

  const sessionHash = hashSessionId(sessionId);
  const now = Date.now();
  const db = await store.read();
  const session = db.sessions.find(
    (candidate) =>
      candidate.sessionHash === sessionHash && new Date(candidate.expiresAt).getTime() > now
  );

  if (!session) {
    return res.status(401).json({ error: "Session expired or invalid." });
  }

  const user = db.users.find((candidate) => candidate.id === session.userId);
  if (!user) {
    return res.status(401).json({ error: "Session user no longer exists." });
  }

  req.user = {
    id: user.id,
    username: user.username,
    role: user.role
  };

  return next();
};
