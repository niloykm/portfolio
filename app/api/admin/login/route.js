import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import crypto from "crypto";
import { createAdminToken } from "@/lib/adminAuth";

const MAX_FAILED_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const failedAttemptsByIp = new Map();

function getClientIp(req) {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = req.headers.get("x-real-ip")?.trim();
  return realIp || "unknown";
}

function pruneExpiredAttempts(now) {
  if (failedAttemptsByIp.size <= 200) return;
  for (const [ip, record] of failedAttemptsByIp.entries()) {
    if (record.resetAt <= now) {
      failedAttemptsByIp.delete(ip);
    }
  }
}

function timingSafeStringEqual(a, b) {
  const hashA = crypto.createHash("sha256").update(String(a)).digest();
  const hashB = crypto.createHash("sha256").update(String(b)).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

export async function POST(req) {
  const now = Date.now();
  const clientIp = getClientIp(req);
  pruneExpiredAttempts(now);

  const existingRecord = failedAttemptsByIp.get(clientIp);
  if (existingRecord && existingRecord.resetAt > now && existingRecord.count >= MAX_FAILED_ATTEMPTS) {
    const retryAfterSeconds = Math.max(1, Math.ceil((existingRecord.resetAt - now) / 1000));
    return NextResponse.json(
      { success: false, error: "Too many login attempts. Please try again later." },
      {
        status: 429,
        headers: {
          "Retry-After": String(retryAfterSeconds),
        },
      }
    );
  }

  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { success: false, error: "Invalid request payload." },
      { status: 400 }
    );
  }

  const password = body?.password;
  if (typeof password !== "string" || password.length === 0) {
    return NextResponse.json(
      { success: false, error: "Password is required." },
      { status: 400 }
    );
  }

  try {
    const adminPassword = process.env.ADMIN_PASSWORD;
    const secret = process.env.JWT_SECRET;

    if (!adminPassword || !secret) {
      return NextResponse.json(
        { success: false, error: "Admin authentication is not configured." },
        { status: 503 }
      );
    }

    if (timingSafeStringEqual(password, adminPassword)) {
      failedAttemptsByIp.delete(clientIp);

      const token = createAdminToken(secret);
      const cookieStore = await cookies();
      cookieStore.set("admin_token", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        path: "/",
        maxAge: 60 * 60 * 24, // 1 day
      });

      return NextResponse.json({ success: true });
    }

    const activeRecord =
      existingRecord && existingRecord.resetAt > now
        ? existingRecord
        : { count: 0, resetAt: now + WINDOW_MS };
    activeRecord.count += 1;
    failedAttemptsByIp.set(clientIp, activeRecord);

    return NextResponse.json({ success: false, error: "Invalid password" }, { status: 401 });
  } catch {
    return NextResponse.json({ success: false, error: "Authentication failed." }, { status: 500 });
  }
}
