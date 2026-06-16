"use server";

import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { addDays } from "@/lib/format";

const schema = z.object({
  fullName: z.string().trim().min(2, "Please enter your full name"),
  phone: z
    .string()
    .trim()
    .regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit mobile number"),
  email: z.string().trim().email("Enter a valid email").optional().or(z.literal("")),
  planId: z.string().min(1, "Please choose a plan"),
  goal: z.string().trim().max(500).optional().or(z.literal("")),
});

export type BookingState = {
  ok: boolean;
  message?: string;
  error?: string;
  fieldErrors?: Record<string, string>;
};

export async function createBooking(
  _prev: BookingState,
  formData: FormData,
): Promise<BookingState> {
  const parsed = schema.safeParse({
    fullName: formData.get("fullName"),
    phone: formData.get("phone"),
    email: formData.get("email"),
    planId: formData.get("planId"),
    goal: formData.get("goal"),
  });

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      fieldErrors[String(issue.path[0])] = issue.message;
    }
    return { ok: false, error: "Please fix the highlighted fields.", fieldErrors };
  }

  const { fullName, phone, email, planId, goal } = parsed.data;

  const plan = await prisma.plan.findUnique({ where: { id: planId } });
  if (!plan) return { ok: false, error: "That plan is no longer available." };

  const start = new Date();
  const end = addDays(start, plan.durationDays);

  try {
    // Upsert member by phone, then attach a pending subscription request.
    const member = await prisma.member.upsert({
      where: { phone },
      update: {
        fullName,
        email: email || undefined,
        notes: goal || undefined,
      },
      create: {
        fullName,
        phone,
        email: email || null,
        notes: goal || null,
      },
    });

    await prisma.subscription.create({
      data: {
        memberId: member.id,
        planId: plan.id,
        startDate: start,
        endDate: end,
        amountInr: plan.priceInr,
        status: "pending",
        source: "website",
      },
    });

    return {
      ok: true,
      message:
        "Request received! Our desk will confirm your membership shortly. See you on the floor.",
    };
  } catch (err) {
    console.error("Booking failed", err);
    return { ok: false, error: "Something went wrong. Please try again or WhatsApp us." };
  }
}
