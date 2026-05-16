import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { MapPin, User, Smartphone } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Landing() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background px-6 relative overflow-hidden">
      {/* Decorative background */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-primary/5 blur-3xl" />
        <div className="absolute -bottom-32 -left-32 w-96 h-96 rounded-full bg-primary/5 blur-3xl" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="relative z-10 text-center max-w-lg mx-auto"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
          className="w-20 h-20 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-8"
        >
          <MapPin className="w-10 h-10 text-primary" />
        </motion.div>

        <h1 className="font-heading text-4xl md:text-5xl font-bold tracking-tight text-foreground">
          GeoPin
        </h1>
        <p className="mt-4 text-muted-foreground text-lg leading-relaxed max-w-md mx-auto">
          Drop pins on the map and get reminded when you're nearby. Never forget a thing at a place again.
        </p>

        <div className="mt-10 flex flex-col gap-3 max-w-xs mx-auto">
          <Link to="/login">
            <Button className="w-full h-12 text-base font-medium" size="lg">
              <User className="w-5 h-5 mr-2" />
              Sign in to sync reminders
            </Button>
          </Link>

          <Link to="/app">
            <Button variant="outline" className="w-full h-12 text-base font-medium" size="lg">
              <Smartphone className="w-5 h-5 mr-2" />
              Use without an account
            </Button>
          </Link>
        </div>

        <p className="mt-6 text-xs text-muted-foreground max-w-xs mx-auto">
          Without an account, your reminders are stored on this device only and won't sync across devices.
        </p>
      </motion.div>
    </div>
  );
}