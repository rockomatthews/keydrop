import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { redis, dropKey } from "../_redis";

const Body = z.object({
  label: z.string().max(80).optional(),
  nonce: z.string().min(8),
  ciphertext: z.string().min(8),
});

function newId() {
  const bytes = crypto.getRandomValues(new Uint8Array(12));
  return "kd_" + Array.from(bytes).map((b) => b.toString(16).padStart(2, "0")).join("");
}

export async function POST(req: NextRequest) {
  try {
    const json = await req.json().catch(() => null);
    const parsed = Body.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json({ error: "Bad request" }, { status: 400 });
    }

    const id = newId();
    const ttl = Number(process.env.DROP_TTL_SECONDS || "3600");

    await redis.set(dropKey(id), parsed.data);
    await redis.expire(dropKey(id), ttl);

    return NextResponse.json({ ok: true, dropId: id, expiresInSeconds: ttl });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Server error" }, { status: 500 });
  }
}
