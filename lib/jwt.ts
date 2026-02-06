import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET as string;

if (!JWT_SECRET) {
  throw new Error("JWT_SECRET is not defined in environment variables");
}

export function createJWT(userId: string) {
  return jwt.sign(
    { sub: userId },
    JWT_SECRET,
    { expiresIn: "7d" }
  );
}

export function verifyJWT(token: string) {
  return jwt.verify(token, JWT_SECRET) as {
    sub: string;
    exp: number;
  };
}
import { NextResponse } from "next/server";

export async function createJwtAndSetCookie(
  res: NextResponse,
  userUuid: string,
  role: string
) {
  const token = createJWT(userUuid);

  res.cookies.set({
    name: "auth",
    value: token,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7, // 7 days
  });

  // Optional: store role separately (useful for middleware)
  res.cookies.set({
    name: "user_role",
    value: role,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}
