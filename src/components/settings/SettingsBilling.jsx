import React, { useState } from 'react';
import { Check, Zap, Star, Crown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { base44 } from '@/api/base44Client';

const MONTHLY_PRICE_ID = 'price_1TdHrmARaO84dWAXQYruJAXO';
const YEARLY_PRICE_ID = 'price_1TdHrmARaO84dWAX5Ttuz1zp';

const PREMIUM_FEATURES = [
  'Custom pin colors',
  'Unlimited reminders',
  'Pin groups & organization',
  'Advanced tag filters',
  'Priority proximity alerts',
  'Data export (JSON/CSV)',
  'Cloud sync across devices',
];

function GuestView() {
  return (
    <div className="text-center py-6">
      <Crown className="w-10 h-10 text-primary mx-auto mb-3" />
      <p className="text-sm text-muted-foreground">Sign in to manage your subscription.</p>
    </div>
  );
}

export default function SettingsBilling({ user }) {
  const [billing, setBilling] = useState('monthly');
  const [loading, setLoading] = useState(null);

  if (!user) return <GuestView />;

  const handleSubscribe = async (priceId, interval) => {
    const isIframe = window.self !== window.top;
    if (isIframe) {
      alert('Checkout only works from the published app. Please open the app directly.');
      return;
    }

    setLoading(interval);
    try {
      const res = await base44.functions.invoke('createCheckoutSession', {
        priceId,
        userEmail: user.email,
        successUrl: `${window.location.origin}/app?subscription=success`,
        cancelUrl: `${window.location.origin}/app?subscription=cancelled`,
      });
      if (res.data?.url) {
        window.location.href = res.data.url;
      }
    } catch (err) {
      console.error('Checkout error:', err);
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-heading font-bold text-lg text-foreground">Billing & Subscription</h2>
        <p className="text-sm text-muted-foreground mt-1">Upgrade to GeoPin Premium for all features.</p>
      </div>

      {/* Billing toggle */}
      <div className="flex items-center gap-2 p-1 bg-muted rounded-lg w-fit">
        <button
          onClick={() => setBilling('monthly')}
          className={`px-4 py-1.5 text-sm font-medium rounded-md transition-colors ${billing === 'monthly' ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground'}`}
        >
          Monthly
        </button>
        <button
          onClick={() => setBilling('yearly')}
          className={`px-4 py-1.5 text-sm font-medium rounded-md transition-colors flex items-center gap-1 ${billing === 'yearly' ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground'}`}
        >
          Yearly
          <span className="text-[10px] font-bold text-primary bg-primary/10 px-1.5 py-0.5 rounded-full">-27%</span>
        </button>
      </div>

      {/* Plan cards */}
      <div className="grid grid-cols-1 gap-3">
        {/* Free */}
        <div className="border border-border rounded-xl p-4">
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="font-semibold text-sm">Free</p>
              <p className="text-xs text-muted-foreground">Basic features</p>
            </div>
            <span className="text-lg font-bold">$0</span>
          </div>
          <ul className="space-y-1.5 text-xs text-muted-foreground">
            <li className="flex items-center gap-1.5"><Check className="w-3 h-3 text-green-500" /> Up to 10 reminders</li>
            <li className="flex items-center gap-1.5"><Check className="w-3 h-3 text-green-500" /> Basic map features</li>
            <li className="flex items-center gap-1.5"><Check className="w-3 h-3 text-green-500" /> Local storage</li>
          </ul>
        </div>

        {/* Premium */}
        <div className="border-2 border-primary rounded-xl p-4 relative overflow-hidden">
          <div className="absolute top-3 right-3">
            <span className="flex items-center gap-1 text-[10px] font-bold text-primary bg-primary/10 px-2 py-1 rounded-full">
              <Star className="w-3 h-3" /> PREMIUM
            </span>
          </div>
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="font-semibold text-sm">Premium</p>
              <p className="text-xs text-muted-foreground">All features unlocked</p>
            </div>
            <div className="text-right">
              {billing === 'monthly' ? (
                <span className="text-lg font-bold">$3.99<span className="text-xs font-normal text-muted-foreground">/mo</span></span>
              ) : (
                <div>
                  <span className="text-lg font-bold">$34.99<span className="text-xs font-normal text-muted-foreground">/yr</span></span>
                  <p className="text-[10px] text-muted-foreground">~$2.92/mo</p>
                </div>
              )}
            </div>
          </div>
          <ul className="space-y-1.5 text-xs text-foreground mb-4">
            {PREMIUM_FEATURES.map(f => (
              <li key={f} className="flex items-center gap-1.5">
                <Check className="w-3 h-3 text-primary shrink-0" /> {f}
              </li>
            ))}
          </ul>
          <Button
            className="w-full"
            onClick={() => handleSubscribe(
              billing === 'monthly' ? MONTHLY_PRICE_ID : YEARLY_PRICE_ID,
              billing
            )}
            disabled={!!loading}
          >
            {loading === billing ? (
              <span className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Redirecting…
              </span>
            ) : (
              <span className="flex items-center gap-1.5">
                <Zap className="w-4 h-4" />
                {billing === 'monthly' ? 'Subscribe for $3.99/mo' : 'Subscribe for $34.99/yr'}
              </span>
            )}
          </Button>
        </div>
      </div>

      <p className="text-[11px] text-muted-foreground text-center">
        Secure payment via Stripe. Cancel anytime.
      </p>
    </div>
  );
}