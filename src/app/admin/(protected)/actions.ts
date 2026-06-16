"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { isAuthed } from "@/lib/auth";
import { addDays } from "@/lib/format";

async function guard() {
  if (!(await isAuthed())) throw new Error("Unauthorized");
}

function revalidateAdmin() {
  revalidatePath("/admin");
  revalidatePath("/admin/members");
}

/** Approve a pending website request: activate it and record the payment. */
export async function approveRequest(formData: FormData) {
  await guard();
  const id = String(formData.get("subscriptionId"));
  const method = String(formData.get("method") || "cash");

  const sub = await prisma.subscription.findUnique({ where: { id } });
  if (!sub) return;

  const start = new Date();
  const plan = await prisma.plan.findUnique({ where: { id: sub.planId } });
  const end = addDays(start, plan?.durationDays ?? 30);

  await prisma.subscription.update({
    where: { id },
    data: {
      status: "active",
      startDate: start,
      endDate: end,
      payments: {
        create: {
          amountInr: sub.amountInr,
          method,
          status: "paid",
          paidAt: start,
        },
      },
    },
  });
  revalidateAdmin();
}

export async function cancelSubscription(formData: FormData) {
  await guard();
  const id = String(formData.get("subscriptionId"));
  await prisma.subscription.update({
    where: { id },
    data: { status: "cancelled" },
  });
  revalidateAdmin();
}

const walkInSchema = z.object({
  fullName: z.string().trim().min(2),
  phone: z.string().trim().regex(/^[6-9]\d{9}$/),
  planId: z.string().min(1),
  method: z.string().default("cash"),
});

export type WalkInState = { ok?: boolean; error?: string };

/** Add a walk-in member who pays at the desk — created active immediately. */
export async function addWalkIn(
  _prev: WalkInState,
  formData: FormData,
): Promise<WalkInState> {
  await guard();
  const parsed = walkInSchema.safeParse({
    fullName: formData.get("fullName"),
    phone: formData.get("phone"),
    planId: formData.get("planId"),
    method: formData.get("method") || "cash",
  });
  if (!parsed.success) return { error: "Check the name, 10-digit phone and plan." };

  const { fullName, phone, planId, method } = parsed.data;
  const plan = await prisma.plan.findUnique({ where: { id: planId } });
  if (!plan) return { error: "Plan not found." };

  const start = new Date();
  const end = addDays(start, plan.durationDays);

  const member = await prisma.member.upsert({
    where: { phone },
    update: { fullName },
    create: { fullName, phone },
  });

  await prisma.subscription.create({
    data: {
      memberId: member.id,
      planId: plan.id,
      startDate: start,
      endDate: end,
      amountInr: plan.priceInr,
      status: "active",
      source: "walkin",
      payments: {
        create: { amountInr: plan.priceInr, method, status: "paid", paidAt: start },
      },
    },
  });
  revalidateAdmin();
  return { ok: true };
}

/** Renew a member — extends from their current end date if still active. */
export async function renewMember(formData: FormData) {
  await guard();
  const memberId = String(formData.get("memberId"));
  const planId = String(formData.get("planId"));
  const method = String(formData.get("method") || "cash");

  const plan = await prisma.plan.findUnique({ where: { id: planId } });
  if (!plan) return;

  const latest = await prisma.subscription.findFirst({
    where: { memberId, status: "active" },
    orderBy: { endDate: "desc" },
  });

  const now = new Date();
  const start =
    latest && latest.endDate > now ? new Date(latest.endDate) : now;
  const end = addDays(start, plan.durationDays);

  await prisma.subscription.create({
    data: {
      memberId,
      planId: plan.id,
      startDate: start,
      endDate: end,
      amountInr: plan.priceInr,
      status: "active",
      source: "walkin",
      payments: {
        create: { amountInr: plan.priceInr, method, status: "paid", paidAt: now },
      },
    },
  });
  revalidateAdmin();
}
