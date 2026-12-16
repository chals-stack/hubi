import "server-only";

import { createHmac, createPublicKey, randomBytes, timingSafeEqual, verify } from "node:crypto";
import type { AppDb } from "./db";
import { integrationEvents } from "./schema";

export type ChannelResult = { provider: string; mode: "demo" | "ok" | "erreur" };

const DISCORD_SPKI_PREFIX = Buffer.from("302a300506032b6570032100", "hex");

function clip(text: string, max: number) {
  const clean = text.replace(/\r/g, "").trim();
  if (clean.length <= max) return clean;
  return `${clean.slice(0, Math.max(0, max - 1))}…`;
}

async function remember(db: AppDb, provider: string, status: string, summary: string) {
  await db.insert(integrationEvents).values({
    id: crypto.randomUUID(),
    provider,
    action: "annonce",
    status,
    summary: clip(summary, 500),
  });
}

export function discordConfigured() {
  return Boolean(discordWebhook());
}

export function discordIncomingConfigured() {
  return /^[a-fA-F0-9]{64}$/.test(process.env.DISCORD_PUBLIC_KEY?.trim() ?? "");
}

function discordWebhook() {
  const raw = process.env.DISCORD_WEBHOOK_URL?.trim() ?? "";
  try {
    const url = new URL(raw);
    const host = url.hostname;
    if (url.protocol !== "https:") return "";
    if (host !== "discord.com" && host !== "discordapp.com") return "";
    if (!url.pathname.startsWith("/api/webhooks/")) return "";
    return url.toString();
  } catch {
    return "";
  }
}

export function redditConfigured() {
  return Boolean(
    process.env.REDDIT_CLIENT_ID?.trim() &&
      process.env.REDDIT_CLIENT_SECRET?.trim() &&
      process.env.REDDIT_USERNAME?.trim() &&
      process.env.REDDIT_PASSWORD?.trim() &&
      process.env.REDDIT_SUBREDDIT?.trim(),
  );
}

export function xConfigured() {
  return Boolean(
    process.env.X_API_KEY?.trim() &&
      process.env.X_API_SECRET?.trim() &&
      process.env.X_ACCESS_TOKEN?.trim() &&
      process.env.X_ACCESS_TOKEN_SECRET?.trim(),
  );
}

export function telegramConfigured() {
  return Boolean(process.env.TELEGRAM_BOT_TOKEN?.trim() && process.env.TELEGRAM_CHAT_ID?.trim());
}

export function telegramIncomingConfigured() {
  return Boolean(process.env.TELEGRAM_BOT_TOKEN?.trim() && process.env.TELEGRAM_WEBHOOK_SECRET?.trim());
}

export function calendarConfigured() {
  return true;
}

async function postDiscord(text: string) {
  const webhook = discordWebhook();
  if (!webhook) return "demo" as const;
  const response = await fetch(webhook, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ content: clip(text, 1900) }),
  });
  return response.ok ? ("ok" as const) : ("erreur" as const);
}

async function redditToken() {
  const id = process.env.REDDIT_CLIENT_ID?.trim() ?? "";
  const secret = process.env.REDDIT_CLIENT_SECRET?.trim() ?? "";
  const username = process.env.REDDIT_USERNAME?.trim() ?? "";
  const password = process.env.REDDIT_PASSWORD?.trim() ?? "";
  const body = new URLSearchParams({ grant_type: "password", username, password });
  const response = await fetch("https://www.reddit.com/api/v1/access_token", {
    method: "POST",
    headers: {
      authorization: `Basic ${Buffer.from(`${id}:${secret}`).toString("base64")}`,
      "content-type": "application/x-www-form-urlencoded",
      "user-agent": `hubi-ift/1.0 (by /u/${username})`,
    },
    body,
  });
  if (!response.ok) return "";
  const payload = (await response.json()) as { access_token?: string };
  return payload.access_token ?? "";
}

async function postReddit(text: string) {
  if (!redditConfigured()) return "demo" as const;
  const token = await redditToken();
  if (!token) return "erreur" as const;
  const username = process.env.REDDIT_USERNAME?.trim() ?? "";
  const subreddit = (process.env.REDDIT_SUBREDDIT?.trim() ?? "").replace(/^r\//, "");
  const [titleLine, ...rest] = text.split("\n");
  const body = new URLSearchParams({
    sr: subreddit,
    kind: "self",
    title: clip(titleLine || "Hubi", 280),
    text: clip(rest.join("\n") || text, 8000),
    api_type: "json",
  });
  const response = await fetch("https://oauth.reddit.com/api/submit", {
    method: "POST",
    headers: {
      authorization: `Bearer ${token}`,
      "content-type": "application/x-www-form-urlencoded",
      "user-agent": `hubi-ift/1.0 (by /u/${username})`,
    },
    body,
  });
  return response.ok ? ("ok" as const) : ("erreur" as const);
}

function oauthEncode(value: string) {
  return encodeURIComponent(value).replace(/[!'()*]/g, (char) => `%${char.charCodeAt(0).toString(16).toUpperCase()}`);
}

function xAuthHeader(url: string) {
  const oauth: Record<string, string> = {
    oauth_consumer_key: process.env.X_API_KEY?.trim() ?? "",
    oauth_nonce: randomBytes(16).toString("hex"),
    oauth_signature_method: "HMAC-SHA1",
    oauth_timestamp: Math.floor(Date.now() / 1000).toString(),
    oauth_token: process.env.X_ACCESS_TOKEN?.trim() ?? "",
    oauth_version: "1.0",
  };
  const base = Object.keys(oauth)
    .sort()
    .map((key) => `${oauthEncode(key)}=${oauthEncode(oauth[key])}`)
    .join("&");
  const signatureBase = `POST&${oauthEncode(url)}&${oauthEncode(base)}`;
  const signingKey = `${oauthEncode(process.env.X_API_SECRET?.trim() ?? "")}&${oauthEncode(process.env.X_ACCESS_TOKEN_SECRET?.trim() ?? "")}`;
  oauth.oauth_signature = createHmac("sha1", signingKey).update(signatureBase).digest("base64");
  return `OAuth ${Object.keys(oauth)
    .sort()
    .map((key) => `${oauthEncode(key)}="${oauthEncode(oauth[key])}"`)
    .join(", ")}`;
}

async function postX(text: string) {
  if (!xConfigured()) return "demo" as const;
  const url = "https://api.x.com/2/tweets";
  const response = await fetch(url, {
    method: "POST",
    headers: {
      authorization: xAuthHeader(url),
      "content-type": "application/json",
    },
    body: JSON.stringify({ text: clip(text.replace(/\n+/g, " "), 280) }),
  });
  return response.ok ? ("ok" as const) : ("erreur" as const);
}

async function postTelegram(text: string) {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim() ?? "";
  const chat = process.env.TELEGRAM_CHAT_ID?.trim() ?? "";
  if (!token || !chat) return "demo" as const;
  const response = await fetch(`https://api.telegram.org/bot${encodeURIComponent(token)}/sendMessage`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ chat_id: chat, text: clip(text, 4000) }),
  });
  return response.ok ? ("ok" as const) : ("erreur" as const);
}

async function one(db: AppDb, provider: string, text: string, send: () => Promise<"demo" | "ok" | "erreur">): Promise<ChannelResult> {
  try {
    const mode = await send();
    const summary = mode === "demo" ? `${text}\n\nMode démo : rien n'a été publié.` : mode === "ok" ? text : "Le service a refusé ou n'a pas répondu.";
    await remember(db, provider, mode, summary);
    return { provider, mode };
  } catch {
    await remember(db, provider, "erreur", "Le service n'a pas répondu.");
    return { provider, mode: "erreur" };
  }
}

export async function publishChannels(db: AppDb, text: string) {
  const message = clip(text, 4000);
  return Promise.all([
    one(db, "discord", message, () => postDiscord(message)),
    one(db, "reddit", message, () => postReddit(message)),
    one(db, "x", message, () => postX(message)),
    one(db, "telegram", message, () => postTelegram(message)),
  ]);
}

export function verifyDiscordRequest(raw: string, signature: string, timestamp: string) {
  const publicKey = process.env.DISCORD_PUBLIC_KEY?.trim() ?? "";
  if (!/^[a-fA-F0-9]{64}$/.test(publicKey) || !/^[a-fA-F0-9]+$/.test(signature)) return false;
  try {
    const key = createPublicKey({
      key: Buffer.concat([DISCORD_SPKI_PREFIX, Buffer.from(publicKey, "hex")]),
      format: "der",
      type: "spki",
    });
    return verify(null, Buffer.from(timestamp + raw), key, Buffer.from(signature, "hex"));
  } catch {
    return false;
  }
}

export function telegramSecretOk(header: string | null) {
  const expected = process.env.TELEGRAM_WEBHOOK_SECRET?.trim() ?? "";
  const got = header ?? "";
  if (!expected || !got) return false;
  const left = Buffer.from(got);
  const right = Buffer.from(expected);
  return left.length === right.length && timingSafeEqual(left, right);
}

export async function rememberIncoming(db: AppDb, provider: string, summary: string) {
  await db.insert(integrationEvents).values({
    id: crypto.randomUUID(),
    provider,
    action: "entrant",
    status: "recu",
    summary: clip(summary, 500),
  });
}
