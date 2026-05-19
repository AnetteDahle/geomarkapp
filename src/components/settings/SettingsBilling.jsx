import React from 'react';
import { CreditCard, Star, Check, LogIn } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';

const PLANS = [
  {
    id: 'free',
    name: 'Free',
    price: 'Free',
    features: ['Up to 10 pins', 'Basic categories', 'Local storage'],
    current: true,
  },
  {
    id: 'pro',
    name: 'Pro',
    price: '$2.99/mo',
    features: ['Unlimited pins', 'Custom pin colors', 'Cloud sync', 'Priority support'],
    current: false,
  },
];

export default function SettingsBilling({ user }) {
  if (!user) {
    return (
      <div className="flex flex-col items-center gap-5 py-8 px-2 text-center">
        <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center">
          <CreditCard className="w-7 h-7 text-primary" />
        </div>
        <div>
          <h3 className="font-semibold text-base text-foreground">Account required</h3>
          <p className="text-sm text-muted-foreground mt-1">
            Create an account to manage subscriptions and billing.
          </p>
        </div>
        <Link to="/register" className="w-full">
          <Button className="w-full h-11">
            <LogIn className="w-4 h-4 mr-2" />
            Create account
          </Button>
        </Link>
        <Link to="/login" className="w-full">
          <Button variant="outline" className="w-full h-11">Sign in</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-base font-semibold text-foreground mb-1">Billing & Subscriptions</h2>
        <p className="text-sm text-muted-foreground">Manage your plan and payment details.</p>
      </div>

      <div className="space-y-3">
        {PLANS.map((plan) => (
          <div
            key={plan.id}
            className={`rounded-xl border p-4 ${plan.current ? 'border-primary bg-primary/5' : 'border-border bg-card'}`}
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                {plan.id === 'pro' && <Star className="w-4 h-4 text-amber-500" />}
                <span className="font-semibold text-sm">{plan.name}</span>
                {plan.current && (
                  <span className="text-xs bg-primary text-primary-foreground px-2 py-0.5 rounded-full">Current</span>
                )}
              </div>
              <span className="font-bold text-sm text-foreground">{plan.price}</span>
            </div>
            <ul className="space-y-1 mb-3">
              {plan.features.map((f) => (
                <li key={f} className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Check className="w-3 h-3 text-primary shrink-0" />
                  {f}
                </li>
              ))}
            </ul>
            {!plan.current && (
              <Button className="w-full h-9 text-sm">Upgrade to Pro</Button>
            )}
          </div>
        ))}
      </div>

      <div className="border-t border-border pt-4 space-y-3">
        <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wide">Payment Method</h3>
        <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/40 border border-border">
          <CreditCard className="w-5 h-5 text-muted-foreground" />
          <span className="text-sm text-muted-foreground">No payment method on file</span>
        </div>
        <Button variant="outline" className="w-full h-11">
          <CreditCard className="w-4 h-4 mr-2" />
          Add payment method
        </Button>
      </div>
    </div>
  );
}