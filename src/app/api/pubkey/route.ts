import { NextResponse } from "next/server";

export async function GET() {
  const publicKey = process.env.KEYDROP_PUBLIC_KEY;
  if (!publicKey) {
    return NextResponse.json({ error: "Missing KEYDROP_PUBLIC_KEY" }, { status: 500 });
  }
  return NextResponse.json({ publicKey });
}
