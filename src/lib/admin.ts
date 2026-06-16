import "server-only";
import { prisma } from "./prisma";
import { addDays } from "./format";

/** Headline numbers for the dashboard. */
export async function getStats() {
  const now = new Date();
  const in7 = addDays(now, 7);
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

  const [totalMembers, active, expiringSoon, pending, revenueAgg] =
    await Promise.all([
      prisma.member.count(),
      prisma.subscription.count({
        where: { status: "active", endDate: { gte: now } },
      }),
      prisma.subscription.count({
        where: { status: "active", endDate: { gte: now, lte: in7 } },
      }),
      prisma.subscription.count({ where: { status: "pending" } }),
      prisma.payment.aggregate({
        _sum: { amountInr: true },
        where: { status: "paid", paidAt: { gte: monthStart } },
      }),
    ]);

  return {
    totalMembers,
    active,
    expiringSoon,
    pending,
    revenueThisMonth: revenueAgg._sum.amountInr ?? 0,
  };
}

export async function getPendingRequests() {
  return prisma.subscription.findMany({
    where: { status: "pending" },
    include: { member: true, plan: true },
    orderBy: { createdAt: "desc" },
  });
}

export async function getExpiringSoon(days = 14) {
  const now = new Date();
  return prisma.subscription.findMany({
    where: { status: "active", endDate: { gte: now, lte: addDays(now, days) } },
    include: { member: true, plan: true },
    orderBy: { endDate: "asc" },
  });
}

export type MemberRow = Awaited<ReturnType<typeof getMembers>>[number];

/** Members with their most recent subscription, optionally filtered by name/phone. */
export async function getMembers(search?: string) {
  const members = await prisma.member.findMany({
    where: search
      ? {
          OR: [
            { fullName: { contains: search } },
            { phone: { contains: search } },
          ],
        }
      : undefined,
    include: {
      subscriptions: {
        include: { plan: true },
        orderBy: { endDate: "desc" },
        take: 1,
      },
    },
    orderBy: { createdAt: "desc" },
    take: 200,
  });

  return members.map((m) => ({
    ...m,
    current: m.subscriptions[0] ?? null,
  }));
}
