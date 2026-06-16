import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";

const adapter = new PrismaBetterSqlite3({
  url: process.env.DATABASE_URL || "file:./dev.db",
});
const prisma = new PrismaClient({ adapter });

const plans = [
  {
    name: "Monthly",
    slug: "monthly",
    description: "Get a feel for the iron. Full floor access, month to month.",
    priceInr: 1200,
    durationDays: 30,
    features: ["Full gym floor access", "Locker & shower", "No joining fee"],
    sortOrder: 1,
  },
  {
    name: "Quarterly",
    slug: "quarterly",
    description: "Our most popular plan. Commit to the grind for 3 months.",
    priceInr: 3000,
    durationDays: 90,
    features: [
      "Everything in Monthly",
      "1 free body composition check",
      "Save ₹600 vs monthly",
    ],
    popular: true,
    sortOrder: 2,
  },
  {
    name: "Half-Yearly",
    slug: "half-yearly",
    description: "Six months of serious training at a serious value.",
    priceInr: 5500,
    durationDays: 180,
    features: [
      "Everything in Quarterly",
      "1 personal training session",
      "Diet consultation",
    ],
    sortOrder: 3,
  },
  {
    name: "Annual",
    slug: "annual",
    description: "The lifer's plan. Best price, full year of iron.",
    priceInr: 9999,
    durationDays: 365,
    features: [
      "Everything in Half-Yearly",
      "2 months effectively free",
      "Arnold Gym vest",
      "Priority class booking",
    ],
    sortOrder: 4,
  },
];

function addDays(date: Date, days: number) {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

async function main() {
  for (const p of plans) {
    await prisma.plan.upsert({
      where: { slug: p.slug },
      update: { ...p, features: JSON.stringify(p.features) },
      create: { ...p, features: JSON.stringify(p.features) },
    });
  }
  console.log(`Seeded ${plans.length} plans.`);

  // Sample members (skipped if any member already exists)
  const existing = await prisma.member.count();
  if (existing === 0) {
    const quarterly = await prisma.plan.findUniqueOrThrow({
      where: { slug: "quarterly" },
    });
    const monthly = await prisma.plan.findUniqueOrThrow({
      where: { slug: "monthly" },
    });
    const annual = await prisma.plan.findUniqueOrThrow({
      where: { slug: "annual" },
    });

    const samples = [
      { name: "Suresh Kumar", phone: "9876500001", plan: monthly, startOffset: -20 },
      { name: "Priya Nair", phone: "9876500002", plan: quarterly, startOffset: -85 }, // expiring soon
      { name: "Arjun Mehta", phone: "9876500003", plan: annual, startOffset: -400 }, // expired
      { name: "Fatima Sheikh", phone: "9876500004", plan: quarterly, startOffset: -10 },
    ];

    for (const s of samples) {
      const start = addDays(new Date(), s.startOffset);
      const end = addDays(start, s.plan.durationDays);
      const expired = end < new Date();
      await prisma.member.create({
        data: {
          fullName: s.name,
          phone: s.phone,
          joinedAt: start,
          subscriptions: {
            create: {
              planId: s.plan.id,
              startDate: start,
              endDate: end,
              amountInr: s.plan.priceInr,
              status: expired ? "expired" : "active",
              source: "import",
              payments: {
                create: {
                  amountInr: s.plan.priceInr,
                  method: "cash",
                  status: "paid",
                  paidAt: start,
                },
              },
            },
          },
        },
      });
    }
    console.log(`Seeded ${samples.length} sample members.`);
  }
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
