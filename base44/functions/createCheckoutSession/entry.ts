import Stripe from 'npm:stripe@14.21.0';

Deno.serve(async (req) => {
  try {
    const { priceId, successUrl, cancelUrl, userEmail } = await req.json();

    if (!priceId) {
      return Response.json({ error: 'priceId is required' }, { status: 400 });
    }

    const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY'));

    const sessionParams = {
      mode: 'subscription',
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: successUrl || `${req.headers.get('origin')}/app?subscription=success`,
      cancel_url: cancelUrl || `${req.headers.get('origin')}/app?subscription=cancelled`,
      metadata: {
        base44_app_id: Deno.env.get('BASE44_APP_ID'),
      },
    };

    if (userEmail) {
      sessionParams.customer_email = userEmail;
    }

    const session = await stripe.checkout.sessions.create(sessionParams);
    console.log('Created checkout session:', session.id);

    return Response.json({ url: session.url, sessionId: session.id });
  } catch (error) {
    console.error('Checkout session error:', error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
});