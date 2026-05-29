import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { CloudUpload, MapPin, X } from 'lucide-react';

export default function TransferLocalPinsDialog({ open, onTransfer, onSkip }) {
  const [loading, setLoading] = useState(false);

  if (!open) return null;

  const handleTransfer = async () => {
    setLoading(true);
    await onTransfer();
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 z-[2000] flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm px-4 pb-4 sm:pb-0">
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 40 }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        className="bg-card rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden"
      >
        <div className="p-6">
          <div className="flex items-start justify-between mb-4">
            <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center">
              <CloudUpload className="w-6 h-6 text-primary" />
            </div>
            <button onClick={onSkip} className="text-muted-foreground hover:text-foreground transition-colors p-1">
              <X className="w-5 h-5" />
            </button>
          </div>

          <h2 className="font-heading font-bold text-lg text-foreground mb-2">
            You have local pins
          </h2>
          <p className="text-sm text-muted-foreground mb-6">
            We found pins saved on this device. Would you like to sync them to your account so they're available everywhere?
          </p>

          <div className="space-y-3">
            <Button
              className="w-full h-12 font-medium"
              onClick={handleTransfer}
              disabled={loading}
            >
              <CloudUpload className="w-4 h-4 mr-2" />
              {loading ? 'Syncing…' : 'Sync pins to my account'}
            </Button>
            <Button
              variant="outline"
              className="w-full h-12 font-medium"
              onClick={onSkip}
              disabled={loading}
            >
              Keep pins locally
            </Button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}