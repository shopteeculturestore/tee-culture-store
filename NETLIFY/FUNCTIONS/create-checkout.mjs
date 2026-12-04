export default async function handler(request) {
  const headers = { "Content-Type": "application/json" };

  const respond = (data, status = 200) =>
    new Response(JSON.stringify(data), { status, headers });

  if (request.method !== "POST") {
    return respond({ error: "Method not allowed." }, 405);
  }

  const secretKey = process.env.STRIPE_SECRET_KEY;
  const siteUrl = process.env.URL || process.env.DEPLOY_PRIME_URL;

  if (!secretKey || !siteUrl) {
    return respond({ error: "Stripe or site configuration is missing." }, 500);
  }

  try {
    const body = await request.json();
    const quantity = Number(body.quantity);

    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 100) {
      return respond({ error: "Enter a quantity between 1 and 100." }, 400);
    }

    const unitPrice = quantity >= 3 ? 1709 : 1799;
    const shippingAmount = unitPrice * quantity >= 5000 ? 0 : 599;

    const form = new URLSearchParams();

    form.set("mode", "payment");
    form.set("success_url", `${siteUrl}/?checkout=success&session_id={CHECKOUT_SESSION_ID}`);
    form.set("cancel_url", `${siteUrl}/?checkout=cancelled`);

    form.set("line_items[0][price_data][currency]", "usd");
    form.set("line_items[0][price_data][unit_amount]", String(unitPrice));
    form.set("line_items[0][price_data][product_data][name]", "Tee Culture Graphic T-Shirt");
    form.set("line_items[0][quantity]", String(quantity));

    form.set("shipping_address_collection[allowed_countries][0]", "US");
    form.set("shipping_options[0][shipping_rate_data][type]", "fixed_amount");
    form.set("shipping_options[0][shipping_rate_data][fixed_amount][amount]", String(shippingAmount));
    form.set("shipping_options[0][shipping_rate_data][fixed_amount][currency]", "usd");
    form.set("shipping_options[0][shipping_rate_data][display_name]", shippingAmount === 0 ? "Free shipping" : "Standard shipping");

    const stripeResponse = await fetch("https://api.stripe.com/v1/checkout/sessions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${secretKey}`,
        "Content-Type": "application/x-www-form-urlencoded"
      },
      body: form
    });

    const result = await stripeResponse.json();

    if (!stripeResponse.ok) {
      return respond({ error: result.error?.message || "Stripe checkout could not be created." }, 400);
    }

    return respond({ url: result.url });
  } catch {
    return respond({ error: "Unable to create checkout. Please try again." }, 400);
  }
}
