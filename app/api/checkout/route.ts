import { NextResponse, type NextRequest } from "next/server";
import type Stripe from "stripe";
import { getStripe } from "@/lib/stripe";
import { getProduct, colourLabel, shipping, TEST_PLACEHOLDER_PRICE_PENCE } from "@/data/products";
import { MAX_QTY } from "@/lib/bag-limits";

/**
 * Creates a Stripe Checkout Session (TEST MODE ONLY).
 * Prices are never taken from the client: every line is re-read from data/products.ts.
 */
export async function POST(req: NextRequest) {
  const stripe = getStripe();
  if (!stripe) {
    return NextResponse.json(
      { error: "Checkout is not configured. Add a Stripe test key (sk_test_…) to .env.local." },
      { status: 503 },
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const raw = (body as { lines?: unknown })?.lines;
  if (!Array.isArray(raw) || raw.length === 0 || raw.length > 20) {
    return NextResponse.json({ error: "Your bag is empty." }, { status: 400 });
  }

  const line_items: Stripe.Checkout.SessionCreateParams.LineItem[] = [];
  const origin = req.nextUrl.origin;
  const canShowImages = origin.startsWith("https://");

  for (const item of raw) {
    const { slug, size, qty } = (item ?? {}) as { slug?: unknown; size?: unknown; qty?: unknown };
    const p = typeof slug === "string" ? getProduct(slug) : undefined;
    const s = p?.sizes.find((x) => x.label === size);
    if (!p || !s || !s.available || !Number.isInteger(qty) || (qty as number) < 1 || (qty as number) > MAX_QTY) {
      return NextResponse.json({ error: "Something in your bag is no longer available. Please review it and try again." }, { status: 409 });
    }
    const placeholder = p.pricePence == null;
    line_items.push({
      quantity: qty as number,
      price_data: {
        currency: "gbp",
        unit_amount: p.pricePence ?? TEST_PLACEHOLDER_PRICE_PENCE,
        product_data: {
          name: `${p.name}, ${colourLabel(p.colour)}${placeholder ? " (test price)" : ""}`,
          description: `Size ${s.label}`,
          images: canShowImages ? [`${origin}${p.images[0].src}`] : undefined,
          metadata: { slug: p.slug, size: s.label },
        },
      },
    });
  }

  try {
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items,
      shipping_address_collection: { allowed_countries: [...shipping.countries] },
      shipping_options: [
        {
          shipping_rate_data: {
            type: "fixed_amount",
            fixed_amount: { amount: shipping.testShippingPence, currency: "gbp" },
            display_name: "UK delivery (rate TBC)",
          },
        },
      ],
      success_url: `${origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/checkout/cancelled`,
      locale: "en-GB",
    });
    if (!session.url) throw new Error("No session URL");
    return NextResponse.json({ url: session.url });
  } catch (e) {
    console.error("[checkout]", e instanceof Error ? e.message : e);
    return NextResponse.json({ error: "Checkout is unavailable right now. Please try again." }, { status: 502 });
  }
}
