import Stripe from 'npm:stripe@14.21.0';

// Prices are server-owned: the client may only pick a plan name.
const PLAN_PRICES = {
  monthly: 'price_1TdHrmARaO84dWAXQYruJAXO',
  yearly: 'price_1TdHrmARaO84dWAX5Ttuz1zp',
};

// Only the app's own origin may receive the post-payment redirect. Add any
// custom domain here before enabling checkout on it.
const PUBLISHED_APP_URL = 'https://geopin.base44.app';

const allowedAppOrigin = (headerValue) => {
  if (!headerValue) return null;
  try {
    const url = new URL(headerValue);
    if (url.protocol === 'https:' && url.origin === PUBLISHED_APP_URL) {
      return url.origin;
    }
  } catch {
    // fall through
  }
  return null;
};

import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
     const user = await base44.auth.me().catch(() => null);
    if (!user) {
      return Response.json({ error: 'Authentication required' }, { status: 401 });
    }
    const { plan } = await req.json().catch(() => ({}));

    const priceId = PLAN_PRICES[plan];
    if (!priceId) {
      return Response.json({ error: 'Invalid plan' }, { status: 400 });
    }

    const appUrl = req.headers.get('X-Base44-App-Url');
    if (!appUrl) {
      console.error('Missing X-Base44-App-Url header');
      return Response.json({ error: 'Unable to start checkout' }, { status: 500 });
    }
    const base = allowedAppOrigin(appUrl);
    if (!base) {
      console.error('Rejected untrusted X-Base44-App-Url:', appUrl);
      return Response.json({ error: 'Unable to start checkout' }, { status: 400 });
    }

    const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY'));
    const appId = Deno.env.get('BASE44_APP_ID');

    const session = await stripe.checkout.sessions.create({
      mode: 'subscription',
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: `${base}/app?subscription=success`,
      cancel_url: `${base}/app?subscription=cancelled`,
      metadata: {
        base44_app_id: appId,
        plan,
      },
      subscription_data: {
        metadata: {
          base44_app_id: appId,
          plan,
        },
      },
    });

    console.log('Created checkout session:', session.id);
    return Response.json({ url: session.url, sessionId: session.id });
  } catch (error) {
    console.error('Checkout session error:', error);
    return Response.json({ error: 'Unable to start checkout' }, { status: 500 });
  }
}