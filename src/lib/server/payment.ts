/**
 * Payment service — Stripe-ready.
 * In production, set STRIPE_SECRET_KEY + STRIPE_WEBHOOK_SECRET env vars
 * and `bun add stripe`. The code below gracefully degrades to a mock
 * payment-intent when Stripe is not configured (dev mode).
 */

export interface PaymentIntent {
  id: string;
  clientSecret: string;
  amount: number; // in fils (1 AED = 100 fils)
  currency: "aed";
  status: "requires_confirmation" | "succeeded" | "failed";
}

/** Create a payment intent. Uses real Stripe if configured, else mock. */
export async function createPaymentIntent(amountAED: number, reference: string): Promise<PaymentIntent> {
  const key = process.env.STRIPE_SECRET_KEY;

  // Mock mode (dev / no keys)
  if (!key || key === "sk_test_mock") {
    return {
      id: "pi_mock_" + Math.random().toString(36).slice(2, 12),
      clientSecret: "pi_mock_" + Math.random().toString(36).slice(2, 12) + "_secret_mock",
      amount: Math.round(amountAED * 100),
      currency: "aed",
      status: "requires_confirmation",
    };
  }

  // Real Stripe mode — dynamically import to avoid loading in dev
  const Stripe = (await import("stripe")).default;
  const stripe = new Stripe(key);
  const intent = await stripe.paymentIntents.create({
    amount: Math.round(amountAED * 100),
    currency: "aed",
    metadata: { booking_reference: reference },
    automatic_payment_methods: { enabled: true },
  });
  return {
    id: intent.id,
    clientSecret: intent.client_secret!,
    amount: intent.amount,
    currency: "aed",
    status: intent.status === "succeeded" ? "succeeded" : "requires_confirmation",
  };
}

/** Confirm a payment intent (mock mode auto-succeeds). */
export async function confirmPaymentIntent(intentId: string): Promise<PaymentIntent> {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key || key === "sk_test_mock") {
    return { id: intentId, clientSecret: "", amount: 0, currency: "aed", status: "succeeded" };
  }
  const Stripe = (await import("stripe")).default;
  const stripe = new Stripe(key);
  const intent = await stripe.paymentIntents.retrieve(intentId);
  return { id: intent.id, clientSecret: intent.client_secret!, amount: intent.amount, currency: "aed", status: intent.status === "succeeded" ? "succeeded" : "failed" };
}

/** Verify a Stripe webhook signature. Returns the event or null. */
export async function verifyWebhook(rawBody: string, signature: string): Promise<any | null> {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const key = process.env.STRIPE_SECRET_KEY;
  if (!secret || !key || key === "sk_test_mock") return null;
  const Stripe = (await import("stripe")).default;
  const stripe = new Stripe(key);
  try {
    return stripe.webhooks.constructEvent(rawBody, signature, secret);
  } catch {
    return null;
  }
}

/** Create a Stripe subscription for recurring billing. Returns mock if no keys. */
export async function createSubscription(p: { customerId: string; priceId: string; planName: string }): Promise<{ subscriptionId: string; status: string; currentPeriodEnd: Date }> {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key || key === "sk_test_mock") {
    return {
      subscriptionId: "sub_mock_" + Math.random().toString(36).slice(2, 12),
      status: "active",
      currentPeriodEnd: new Date(Date.now() + 30 * 86400000),
    };
  }
  const Stripe = (await import("stripe")).default;
  const stripe = new Stripe(key);
  const subscription = await stripe.subscriptions.create({
    customer: p.customerId,
    items: [{ price: p.priceId }],
    metadata: { plan: p.planName },
  });
  return {
    subscriptionId: subscription.id,
    status: subscription.status,
    currentPeriodEnd: new Date((subscription as unknown as { current_period_end: number }).current_period_end * 1000),
  };
}

/** Cancel a Stripe subscription. */
export async function cancelSubscription(subscriptionId: string): Promise<{ status: string }> {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key || key === "sk_test_mock") {
    return { status: "canceled" };
  }
  const Stripe = (await import("stripe")).default;
  const stripe = new Stripe(key);
  const sub = await stripe.subscriptions.cancel(subscriptionId);
  return { status: sub.status };
}

/** Process a refund via Stripe. */
export async function processRefund(paymentIntentId: string, amount?: number): Promise<{ id: string; status: string }> {
  if (!paymentIntentId) throw new Error("PaymentIntent ID is required for refunds");
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key || key === "sk_test_mock") {
    return { id: "re_mock_" + Math.random().toString(36).slice(2, 12), status: "succeeded" };
  }
  const Stripe = (await import("stripe")).default;
  const stripe = new Stripe(key);
  const refund = await stripe.refunds.create({
    payment_intent: paymentIntentId,
    amount: amount ? Math.round(amount * 100) : undefined,
  });
  return { id: refund.id, status: refund.status ?? "unknown" };
}
