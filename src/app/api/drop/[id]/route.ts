import { NextRequest, NextResponse } from "next/server";
import { redis, dropKey } from "../../_redis";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const key = dropKey(id);

  const value = await redis.get(key);
  if (!value) {
    return NextResponse.json({ error: "Not found (already consumed or expired)" }, { status: 404 });
  }

  // Burn after read
  await redis.del(key);

  return NextResponse.json({ ok: true, dropId: id, ...value });
}
