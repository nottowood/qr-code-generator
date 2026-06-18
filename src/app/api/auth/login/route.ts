import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import crypto from "crypto";

const ADMIN_USER = "admin";
const ADMIN_PASS_HASH = crypto.createHash("sha256").update("1234").digest("hex");
const SECRET = process.env.SESSION_SECRET || "coffee-pos-secret-key-2024";

function createToken(username: string): string {
  const payload = { username, exp: Date.now() + 8 * 60 * 60 * 1000 };
  const data = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const signature = crypto
    .createHmac("sha256", SECRET)
    .update(data)
    .digest("base64url");
  return `${data}.${signature}`;
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { username, password } = body;

  const passHash = crypto.createHash("sha256").update(password || "").digest("hex");

  if (username !== ADMIN_USER || passHash !== ADMIN_PASS_HASH) {
    return NextResponse.json(
      { error: "ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง" },
      { status: 401 }
    );
  }

  const token = createToken(username);
  const cookieStore = await cookies();
  cookieStore.set("admin_token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 8 * 60 * 60,
    path: "/",
  });

  return NextResponse.json({ success: true });
}
