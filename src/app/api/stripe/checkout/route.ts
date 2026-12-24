import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUserId } from "@/lib/auth";
import { getAppBaseUrl, getStripe, getStripePriceId } from "@/lib/stripe";

export const dynamic = "force-dynamic";

const checkoutSchema = z.object({
  interval: z.enum(["monthly", "yearly"]),
});

/**
 * Creates a Stripe Checkout Session in subscription mode for the authenticated user.
 */
export async function POST(request: Request) {
  try {
    const userId = await getAuthenticatedUserId();
    if (!userId) {
      return NextResponse.json(
        { error: "Unauthorized. Please sign in to upgrade." },
        { status: 401 },
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = checkoutSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid billing interval." },
        { status: 400 },
      );
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, email: true, isPro: true, stripeCustomerId: true },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found." }, { status: 404 });
    }

    if (user.isPro) {
      return NextResponse.json(
        { error: "You already have an active Pro subscription." },
        { status: 400 },
      );
    }

    const stripe = getStripe();
    const priceId = getStripePriceId(parsed.data.interval);
    const baseUrl = getAppBaseUrl();

    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: `${baseUrl}/settings?checkout=success`,
      cancel_url: `${baseUrl}/settings?checkout=canceled`,
      allow_promotion_codes: true,
      client_reference_id: user.id,
      metadata: { userId: user.id },
      ...(user.stripeCustomerId
        ? { customer: user.stripeCustomerId }
        : { customer_email: user.email }),
    });

    if (!session.url) {
      return NextResponse.json(
        { error: "Failed to create checkout URL." },
        { status: 500 },
      );
    }

    return NextResponse.json({ url: session.url }, { status: 200 });
  } catch (error) {
    console.error("Error creating Stripe checkout session:", error);
    return NextResponse.json(
      { error: "Failed to initiate checkout. Please try again." },
      { status: 500 },
    );
  }
}
