import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function GET() {
  const items = await prisma.menuItem.findMany({
    where: { available: true },
    orderBy: { id: "asc" },
  });
  return NextResponse.json(items);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const item = await prisma.menuItem.create({
    data: {
      name: body.name,
      price: body.price,
      category: body.category || "ร้อน",
    },
  });
  return NextResponse.json(item);
}
