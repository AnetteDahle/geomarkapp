import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { MapPin, Bell, List, Settings, Users, ChevronRight, X, Layers } from 'lucide-react';

const STEPS = [
  {
    icon: MapPin,
    color: 'bg-primary/10 text-primary',
    title: 'Drop Pins on the Map',
    description: 'Tap the + button to place a reminder pin anywhere on the map. Move the crosshair to set the exact location.',
  },
  {
    icon: Bell,
    color: 'bg-amber-100 text-amber-600',
    title: 'Get Proximity Alerts',
    description: 'When you move near a pin, you\'ll get notified automatically — even without opening the app.',
  },
  {
    icon: Layers,
    color: 'bg-blue-100 text-blue-600',
    title: 'Add Multiple Items',
    description: 'Each pin can hold a checklist of sub-items. Perfect for shopping lists, errands, or task groups at one location.',
  },
  {
    icon: List,
    color: 'bg-green-100 text-green-600',
    title: 'Manage Your Reminders',
    description: 'The List tab shows all your pins. Archive completed ones, filter by category, and zoom to any location.',
  },
  {
    icon: Users,
    color: 'bg-purple-100 text-purple-600',
    title: 'Share with Friends',
    description: 'Add friends and share specific pins with them. Or create a public link so anyone can view a pin — no sign-in required.',
  },
  {
    icon: Settings,
    color: 'bg-muted text-muted-foreground',
    title: 'Your Account & Settings',
    description: 'Sign in to sync pins across devices. You can also export pins to local storage as a backup, or switch between cloud and local mode.',
  },
];

export default function OnboardingModal({ open, onDismiss }) {
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);

  if (!open) return null;

  const goTo = (next) => {
    setDir(next > step ? 1 : -1);
    setStep(next);
  };

  const current = STEPS[step];
  const Icon = current.icon;
  const isLast = step === STEPS.length - 1;

  return (
    <div className="fixed inset-0 z-[2000] flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm px-4 pb-4 sm:pb-0">
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 40 }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        className="bg-card rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden"
      >
        {/* Progress bar */}
        <div className="flex gap-1 p-4 pb-0">
          {STEPS.map((_, i) => (
            <div
              key={i}
              className={`h-1 flex-1 rounded-full transition-all duration-300 ${i <= step ? 'bg-primary' : 'bg-muted'}`}
            />
          ))}
        </div>

        <button
          onClick={onDismiss}
          className="absolute top-4 right-4 text-muted-foreground hover:text-foreground transition-colors p-1"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="p-8 pt-6">
          <AnimatePresence mode="wait" custom={dir}>
            <motion.div
              key={step}
              custom={dir}
              initial={{ opacity: 0, x: dir * 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: dir * -40 }}
              transition={{ duration: 0.2 }}
              className="flex flex-col items-center text-center"
            >
              <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-6 ${current.color}`}>
                <Icon className="w-8 h-8" />
              </div>
              <h2 className="font-heading font-bold text-xl text-foreground mb-3">{current.title}</h2>
              <p className="text-muted-foreground text-sm leading-relaxed">{current.description}</p>
            </motion.div>
          </AnimatePresence>

          <div className="flex items-center justify-between mt-8">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => step > 0 ? goTo(step - 1) : onDismiss()}
              className="text-muted-foreground"
            >
              {step === 0 ? 'Skip' : 'Back'}
            </Button>

            <div className="flex gap-1.5">
              {STEPS.map((_, i) => (
                <button
                  key={i}
                  onClick={() => goTo(i)}
                  className={`w-1.5 h-1.5 rounded-full transition-all ${i === step ? 'bg-primary w-4' : 'bg-muted-foreground/30'}`}
                />
              ))}
            </div>

            <Button
              size="sm"
              onClick={() => isLast ? onDismiss() : goTo(step + 1)}
              className="gap-1"
            >
              {isLast ? 'Get started' : 'Next'}
              {!isLast && <ChevronRight className="w-3 h-3" />}
            </Button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}