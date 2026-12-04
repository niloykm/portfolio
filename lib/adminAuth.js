import { cookies } from "next/headers";
import crypto from "crypto";

export function isReadOnlyFilesystem() {
  return Boolean(
    process.env.VERCEL === "1" ||
      process.env.VERCEL_ENV ||
      process.env.PORTFOLIO_READ_ONLY === "true"
  );
}

export function createAdminToken(secret) {
  const payload = {
    admin: true,
    exp: Date.now() + 24 * 60 * 60 * 1000, // 24 hours
  };

  const signature = crypto
    .createHmac("sha256", secret)
    .update(JSON.stringify(payload))
    .digest("hex");

  return Buffer.from(JSON.stringify({ payload, signature })).toString("base64");
}

export async function verifyAdminSession() {
  const secret = process.env.JWT_SECRET;
  if (!secret) return false;

  const cookieStore = await cookies();
  const tokenCookie = cookieStore.get("admin_token");
  if (!tokenCookie) return false;

  try {
    const tokenStr = Buffer.from(tokenCookie.value, "base64").toString("utf-8");
    const { payload, signature } = JSON.parse(tokenStr);

    if (
      !payload ||
      payload.admin !== true ||
      typeof payload.exp !== "number" ||
      payload.exp < Date.now()
    ) {
      return false;
    }
    if (typeof signature !== "string") return false;

    const expectedSignature = crypto
      .createHmac("sha256", secret)
      .update(JSON.stringify(payload))
      .digest("hex");

    const sigBuf = Buffer.from(signature, "utf-8");
    const expectedBuf = Buffer.from(expectedSignature, "utf-8");
    if (sigBuf.length !== expectedBuf.length) return false;

    return crypto.timingSafeEqual(sigBuf, expectedBuf);
  } catch {
    return false;
  }
}
