import { NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/auth";
import { getSettings, updateSettings } from "@/lib/storage";

export async function GET() {
  if (!(await isAdminRequest())) {
    return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
  }
  return NextResponse.json({ settings: await getSettings() });
}

export async function PUT(request: Request) {
  if (!(await isAdminRequest())) {
    return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
  }
  const body = (await request.json()) as {
    whatsappNumber?: string;
    batchRemaining?: number;
    batchTotal?: number;
  };
  const settings = await updateSettings(body);
  return NextResponse.json({ settings });
}
