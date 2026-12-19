import { NextResponse } from "next/server";

export const clientIp = (req: Request): string =>
  req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unknown";

export const json = (body: unknown, status = 200) => NextResponse.json(body, { status });

export async function readJson(req: Request, maxBytes = 20_000): Promise<unknown | null> {
  const text = await req.text();
  if (text.length > maxBytes) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}
