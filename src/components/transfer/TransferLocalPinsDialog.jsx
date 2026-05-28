import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { CloudUpload, Trash2, X, MapPin } from 'lucide-react';

export default function TransferLocalPinsDialog({ localPins, onTransfer, onDismiss }) {
  const [loading, setLoading] = useState(false);

  const handleTransfer = async () => {
    setLoading(true);
    await onTransfer();
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 z-[2000] flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm px-4 pb-4 sm:pb-0 hidden">
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 40 }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        className="bg-card rounded-2xl shadow-2xl w-full max-w-sm p-6 relative">
        
        <button
          onClick={onDismiss}
          className="absolute top-4 right-4 text-muted-foreground hover:text-foreground">
          
          <X className="w-5 h-5" />
        </button>

        <div className="flex flex-col items-center text-center">
          <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mb-4">
            <CloudUpload className="w-7 h-7 text-primary" />
          </div>
          <h2 className="font-heading font-bold text-xl text-foreground mb-2">
            Transfer your pins?
          </h2>
          <p className="text-sm text-muted-foreground mb-1">
            You have <span className="font-semibold text-foreground">{localPins} pin{localPins !== 1 ? 's' : ''}</span> saved locally.
          </p>
          <p className="text-sm text-muted-foreground mb-6">
            Upload them to your account so they sync across devices. This will remove them from local storage.
          </p>

          <Button
            className="w-full h-11 mb-3"
            onClick={handleTransfer}
            disabled={loading}>
            
            <CloudUpload className="w-4 h-4 mr-2" />
            {loading ? 'Transferring…' : 'Yes, transfer to my account'}
          </Button>

          <Button
            variant="outline"
            className="w-full h-11"
            onClick={onDismiss}
            disabled={loading}>
            
            <X className="w-4 h-4 mr-2" />
            Keep them local only
          </Button>

          <p className="text-xs text-muted-foreground mt-4 flex items-center gap-1">
            <Trash2 className="w-3 h-3" />
            Local pins will be deleted after transfer
          </p>
        </div>
      </motion.div>
    </div>);

}