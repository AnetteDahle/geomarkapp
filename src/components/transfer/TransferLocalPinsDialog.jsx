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

  return null;
























































}