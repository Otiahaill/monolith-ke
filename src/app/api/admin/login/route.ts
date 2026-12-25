import { NextResponse } from "next/server";
import {
  cookieSecure,
  createSessionToken,
  resolveAdminPasscode,
  timingSafeEqualString,
} from "@/lib/auth";
import { ADMIN_COOKIE } from "@/lib/constants";

export async function POST(request: Request) {
  const { passcode } = resolveAdminPasscode();
  if (!passcode) {
    return NextResponse.json({ error: "Admin passcode is not configured" }, { status: 503 });
  }

  const contentType = request.headers.get("content-type") || "";
  let submitted = "";
  if (contentType.includes("application/json")) {
    const body = (await request.json()) as { passcode?: string };
    submitted = body.passcode || "";
  } else {
    const form = await request.formData();
    submitted = String(form.get("passcode") || "");
  }

  if (!timingSafeEqualString(submitted, passcode)) {
    return new NextResponse(null, { status: 303, headers: { Location: "/admin?error=1" } });
  }

  const token = await createSessionToken();
  const response = new NextResponse(null, { status: 303, headers: { Location: "/admin" } });
  response.cookies.set(ADMIN_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: cookieSecure(request),
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  return response;
}
