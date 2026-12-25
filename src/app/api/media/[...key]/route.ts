import { NextResponse } from "next/server";
import { readMedia } from "@/lib/storage";

export async function GET(
  _request: Request,
  context: { params: Promise<{ key: string[] }> },
) {
  const { key } = await context.params;
  const media = await readMedia(key.join("/"));
  if (!media) return new NextResponse("Not found", { status: 404 });
  return new NextResponse(Buffer.from(media.bytes), {
    headers: {
      "Content-Type": media.contentType,
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
