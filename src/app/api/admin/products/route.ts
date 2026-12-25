import { NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/auth";
import { createProduct, listProducts } from "@/lib/storage";
import type { ProductInput } from "@/lib/types";

export async function GET() {
  if (!(await isAdminRequest())) {
    return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
  }
  const products = await listProducts({ includeInactive: true });
  return NextResponse.json({ products });
}

export async function POST(request: Request) {
  if (!(await isAdminRequest())) {
    return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
  }
  const body = (await request.json()) as ProductInput;
  if (!body.name || !body.description || !body.imageUrl) {
    return NextResponse.json({ error: "Name, description, and image are required" }, { status: 400 });
  }
  const product = await createProduct(body);
  return NextResponse.json({ product });
}
