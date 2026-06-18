import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const endOfDay = new Date();
  endOfDay.setHours(23, 59, 59, 999);

  const todayOrders = await prisma.order.findMany({
    where: { createdAt: { gte: today, lte: endOfDay } },
    include: { items: { include: { menuItem: true } } },
  });

  const totalSalesToday = todayOrders.reduce((sum, o) => sum + o.total, 0);
  const orderCountToday = todayOrders.length;

  const itemCounts: Record<string, { name: string; quantity: number; revenue: number }> = {};
  for (const order of todayOrders) {
    for (const item of order.items) {
      const key = item.menuItemId.toString();
      if (!itemCounts[key]) {
        itemCounts[key] = { name: item.menuItem.name, quantity: 0, revenue: 0 };
      }
      itemCounts[key].quantity += item.quantity;
      itemCounts[key].revenue += item.price * item.quantity;
    }
  }

  const topItems = Object.values(itemCounts)
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, 5);

  return NextResponse.json({
    totalSalesToday,
    orderCountToday,
    topItems,
  });
}
