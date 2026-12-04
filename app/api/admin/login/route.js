import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import crypto from "crypto";

function timingSafeStringEqual(a, b) {
  const hashA = crypto.createHash("sha256").update(String(a)).digest();
  const hashB = crypto.createHash("sha256").update(String(b)).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

export async function POST(req) {
  try {
    const adminPassword = process.env.ADMIN_PASSWORD;
    const secret = process.env.JWT_SECRET;

    if (!adminPassword || !secret) {
      return NextResponse.json(
        { success: false, error: "Admin authentication is not configured." },
        { status: 503 }
      );
    }

    const { password } = await req.json();

    if (typeof password === "string" && timingSafeStringEqual(password, adminPassword)) {
      const payload = {
        admin: true,
        exp: Date.now() + 24 * 60 * 60 * 1000, // 24 hours
      };

      const signature = crypto
        .createHmac("sha256", secret)
        .update(JSON.stringify(payload))
        .digest("hex");

      const token = Buffer.from(JSON.stringify({ payload, signature })).toString("base64");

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

    return NextResponse.json({ success: false, error: "Invalid password" }, { status: 401 });
  } catch {
    return NextResponse.json({ success: false, error: "Authentication failed." }, { status: 500 });
  }
}
