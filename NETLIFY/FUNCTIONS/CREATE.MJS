
export default async function handler(request) {
  const headers = { "Content-Type": "application/json" };

  if (request.method !== "POST") {
    return new Response(
      JSON.stringify({ error: "Method not allowed" }),
      { status: 405, headers }
    );
  }

  const secretKey = process.env.STRIPE_SECRET_KEY;
  const siteUrl = process.env.URL;

  if (!secretKey || !siteUrl) {
    return new Response(
      JSON.stringify({ error: "Payment settings are incomplete." }),
      { status: 500, headers }
    );
  }

  try {
    const { quantity } = await request.json();

    if (
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > 100
    ) {
      return new Response(
        JSON.stringify({ error: "Please enter a valid shirt quantity." }),
        { status: 400, headers }
      );
    }

    const regularPrice = 1799;
    const discountedPrice = 1709;
    const qualifiesForDiscount = quantity >= 3;

    const unitPrice = qualifiesForDiscount
      ? discountedPrice
      : regularPrice;

    const merchandiseTotal = regularPrice * quantity;
    const shippingAmount = merchandiseTotal >= 5000 ? 0 : 599;

    const form = new URLSearchParams();

    form.set("mode", "payment");
    form.set(
      "success_url",
      `${siteUrl}/?checkout=success&session_id={CHECKOUT_SESSION_ID}`
    );
    form.set("cancel_url", `${siteUrl}/?checkout=cancelled`);

    form.set(
      "line_items[0][price_data][currency]",
      "usd"
    );
    form.set(
      "line_items[0][price_data][unit_amount]",
      String(unitPrice)
    );
    form.set(
      "line_items[0][price_data][product_data][name]",
      "Tee Culture Graphic T-Shirt"
    );
    form.set("line_items[0][quantity]", String(quantity));

    form.set("shipping_address_collection[allowed_countries][0]", "US");

    form.set("shipping_options[0][shipping_rate_data][type]", "fixed_amount");
    form.set(
      "shipping_options[0][shipping_rate_data][fixed_amount][amount]",
      String(shippingAmount)
    );
    form.set(
      "shipping_options[0][shipping_rate_data][fixed_amount][currency]",
      "usd"
    );
    form.set(
      "shipping_options[0][shipping_rate_data][display_name]",
      shippingAmount === 0 ? "Free shipping" : "Standard shipping"
    );

    const stripeResponse = await fetch(
      "https://api.stripe.com/v1/checkout/sessions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${secretKey}`,
          "Content-Type": "application/x-www-form-urlencoded"
        },
        body: form
      }
    );

    const session = await stripeResponse.json();

    if (!stripeResponse.ok) {
      return new Response(
        JSON.stringify({
          error: session.error?.message || "Stripe checkout could not be created."
        }),
        { status: 400, headers }
      );
    }

    return new Response(
      JSON.stringify({ url: session.url }),
      { status: 200, headers }
    );

  } catch (error) {
    return new Response(
      JSON.stringify({ error: "Unable to create checkout session." }),
      { status: 400, headers }
    );
  }
}
