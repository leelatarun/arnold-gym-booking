import "server-only";
import { prisma } from "./prisma";

export type PlanView = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  priceInr: number;
  durationDays: number;
  features: string[];
  popular: boolean;
};

/** Active plans, ordered for the pricing grid, with features parsed. */
export async function getPlans(): Promise<PlanView[]> {
  const plans = await prisma.plan.findMany({
    where: { active: true },
    orderBy: { sortOrder: "asc" },
  });
  return plans.map((p) => ({
    id: p.id,
    name: p.name,
    slug: p.slug,
    description: p.description,
    priceInr: p.priceInr,
    durationDays: p.durationDays,
    popular: p.popular,
    features: safeParse(p.features),
  }));
}

function safeParse(json: string | null): string[] {
  if (!json) return [];
  try {
    const v = JSON.parse(json);
    return Array.isArray(v) ? v.map(String) : [];
  } catch {
    return [];
  }
}
