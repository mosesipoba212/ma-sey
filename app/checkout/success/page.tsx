import type { Metadata } from "next";
import Link from "next/link";
import { getStripe } from "@/lib/stripe";
import { formatPrice } from "@/lib/format";
import { ClearBag } from "@/components/bag/ClearBag";

export const metadata: Metadata = { title: "Order confirmed", robots: { index: false, follow: false } };

function Shell({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="gutter mx-auto max-w-[960px] pt-12 pb-24 md:pt-20 md:pb-40">
      <span className="steel mb-8 block w-3" aria-hidden="true" />
      <h1 className="text-h1 leading-none tracking-[0.02em]">{title}</h1>
      {children}
    </div>
  );
}

export default async function Success({ searchParams }: PageProps<"/checkout/success">) {
  const raw = (await searchParams).session_id;
  const id = Array.isArray(raw) ? raw[0] : raw;
  const stripe = getStripe();

  if (!id || !/^cs_test_[A-Za-z0-9]+$/.test(id) || !stripe) {
    return (
      <Shell title="No order found">
        <p className="mt-8 max-w-[52ch]">We could not find this order. If you completed a payment, please contact info@ma-sey.com.</p>
        <Link href="/shop" className="btn btn-secondary mt-10">Back to the shop</Link>
      </Shell>
    );
  }

  let session;
  try {
    session = await stripe.checkout.sessions.retrieve(id, { expand: ["line_items"] });
  } catch {
    return (
      <Shell title="No order found">
        <p className="mt-8 max-w-[52ch]">We could not find this order. If you completed a payment, please contact info@ma-sey.com.</p>
        <Link href="/shop" className="btn btn-secondary mt-10">Back to the shop</Link>
      </Shell>
    );
  }

  const paid = session.payment_status === "paid" || session.payment_status === "no_payment_required";
  const ship = session.collected_information?.shipping_details;
  const items = session.line_items?.data ?? [];
  const ref = session.id.slice(-8).toUpperCase();

  return (
    <Shell title={paid ? "Thank you" : "Order received"}>
      {paid && <ClearBag />}
      <p className="mt-8 max-w-[52ch] text-lead">
        {paid ? "Your order is confirmed." : "We are waiting for your payment to be confirmed."}
      </p>
      <p className="caps mt-4 text-mute">
        Order <span className="tnum text-ink">{ref}</span>
        {session.customer_details?.email && <> · Confirmation to {session.customer_details.email}</>}
      </p>
      <p className="caps-sm mt-2 text-mute">Test mode · no real payment was taken</p>

      <div className="mt-16 grid gap-12 md:grid-cols-[1fr_280px]">
        <section aria-labelledby="sum-title">
          <h2 id="sum-title" className="caps mb-4">Order summary</h2>
          <ul className="divide-y divide-line border-y border-line">
            {items.map((li) => (
              <li key={li.id} className="flex justify-between gap-6 py-4">
                <span>
                  {li.description}
                  <span className="caps tnum block text-mute">Qty {li.quantity}</span>
                </span>
                <span className="tnum">{formatPrice(li.amount_total)}</span>
              </li>
            ))}
          </ul>
          <dl className="tnum mt-6 space-y-2">
            <div className="flex justify-between"><dt className="caps text-mute">Subtotal</dt><dd>{formatPrice(session.amount_subtotal)}</dd></div>
            <div className="flex justify-between"><dt className="caps text-mute">Shipping</dt><dd>{formatPrice(session.shipping_cost?.amount_total ?? 0)}</dd></div>
            <div className="flex justify-between border-t border-ink pt-3"><dt className="caps">Total</dt><dd>{formatPrice(session.amount_total)}</dd></div>
          </dl>
        </section>
        {ship && (
          <section aria-labelledby="ship-title">
            <h2 id="ship-title" className="caps mb-4">Delivery to</h2>
            <address className="not-italic leading-relaxed">
              {ship.name}
              <br />
              {ship.address.line1}
              {ship.address.line2 && <><br />{ship.address.line2}</>}
              <br />
              {ship.address.city} {ship.address.postal_code}
              <br />
              {ship.address.country}
            </address>
          </section>
        )}
      </div>

      <div className="mt-16 flex flex-wrap gap-4">
        <Link href="/shop" className="btn btn-secondary">Continue shopping</Link>
        <Link href="/contact" className="btn caps link-line">Questions? Contact us</Link>
      </div>
    </Shell>
  );
}
