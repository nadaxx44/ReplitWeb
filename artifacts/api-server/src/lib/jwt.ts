import jwt from "jsonwebtoken";

const SECRET = process.env.JWT_SECRET;
if (!SECRET) throw new Error("JWT_SECRET env var is required");

export interface JwtPayload {
  userId: number;
  email: string;
  role: string;
  firstName: string | null;
}

const EXPIRY = "7d";

export function signToken(payload: JwtPayload): string {
  return jwt.sign(payload, SECRET as string, { expiresIn: EXPIRY });
}

export function verifyToken(token: string): JwtPayload | null {
  try {
    return jwt.verify(token, SECRET as string) as JwtPayload;
  } catch {
    return null;
  }
}
