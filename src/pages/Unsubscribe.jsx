import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, MailCheck, MailX, AlertTriangle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';

const inPreview = () => window.self !== window.top || /^preview(-sandbox)?--/.test(window.location.hostname);

export default function Unsubscribe() {
  const [token, setToken] = useState(null);
  const [status, setStatus] = useState('confirm');
  const [previewMode, setPreviewMode] = useState(false);

  const send = async (value) => {
    setStatus('sending');
    try {
      const res = await fetch('/api/app-emails/unsubscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: value }),
      });
      if (res.ok) setStatus('done');
      else if (res.status === 400) setStatus('invalid');
      else setStatus('error');
    } catch {
      setStatus('error');
    }
  };

  useEffect(() => {
    const value = new URLSearchParams(window.location.hash.slice(1)).get('token');
    if (!value) {
      if (inPreview()) {
        setPreviewMode(true);
        setStatus('done');
      } else {
        setStatus('invalid');
      }
      return;
    }
    setToken(value);
    setStatus('confirm');
  }, []);

  const dialogOpen = status === 'confirm' || status === 'sending' || status === 'error';

  const renderCard = () => {
    if (status === 'done') {
      return (
        <>
          <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
            <MailCheck className="w-7 h-7 text-primary" />
          </div>
          {previewMode && (
            <span className="inline-block text-[10px] font-bold uppercase tracking-wide text-primary bg-primary/10 px-2 py-0.5 rounded-full mb-2">
              Preview
            </span>
          )}
          <h1 className="font-heading font-bold text-xl text-foreground mb-2">You are unsubscribed</h1>
          <p className="text-sm text-muted-foreground mb-6">
            You will no longer receive marketing emails from GeoMark. Receipts, password resets and other account emails will still arrive.
          </p>
          <Link to="/">
            <Button variant="outline" className="h-11 px-6">Back to GeoMark</Button>
          </Link>
        </>
      );
    }

    if (status === 'invalid') {
      return (
        <>
          <div className="w-14 h-14 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-4">
            <MailX className="w-7 h-7 text-muted-foreground" />
          </div>
          <h1 className="font-heading font-bold text-xl text-foreground mb-2">This link is not valid</h1>
          <p className="text-sm text-muted-foreground mb-6">
            The unsubscribe link may have expired or been copied incompletely. Open the link from the email again to unsubscribe.
          </p>
          <Link to="/">
            <Button variant="outline" className="h-11 px-6">Back to GeoMark</Button>
          </Link>
        </>
      );
    }

    if (status === 'cancelled') {
      return (
        <>
          <div className="w-14 h-14 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-4">
            <MailX className="w-7 h-7 text-muted-foreground" />
          </div>
          <h1 className="font-heading font-bold text-xl text-foreground mb-2">You are still subscribed</h1>
          <p className="text-sm text-muted-foreground mb-6">
            Nothing changed. You will keep receiving GeoMark emails.
          </p>
          <div className="flex items-center justify-center gap-3">
            <Button className="h-11 px-6" onClick={() => setStatus('confirm')}>Unsubscribe</Button>
            <Link to="/">
              <Button variant="outline" className="h-11 px-6">Back to GeoMark</Button>
            </Link>
          </div>
        </>
      );
    }

    return (
      <>
        <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
          <MailX className="w-7 h-7 text-primary" />
        </div>
        <h1 className="font-heading font-bold text-xl text-foreground mb-2">Email preferences</h1>
        <p className="text-sm text-muted-foreground mb-6">
          Manage which emails GeoMark sends to this address.
        </p>
        <Button className="h-11 px-6" onClick={() => setStatus('confirm')}>Unsubscribe</Button>
      </>
    );
  };

  const renderDialogBody = () => {
    if (status === 'sending') {
      return (
        <div className="py-6 text-center">
          <Loader2 className="w-8 h-8 text-primary mx-auto mb-3 animate-spin" />
          <p className="text-sm text-muted-foreground">Updating your preferences…</p>
        </div>
      );
    }

    if (status === 'error') {
      return (
        <>
          <DialogHeader>
            <DialogTitle className="font-heading flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-destructive" />
              Something went wrong
            </DialogTitle>
            <DialogDescription>
              We could not update your preferences just now. Nothing has changed yet.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-2">
            <Button variant="outline" className="h-11" onClick={() => setStatus('cancelled')}>Cancel</Button>
            <Button className="h-11" onClick={() => send(token)}>Try again</Button>
          </DialogFooter>
        </>
      );
    }

    return (
      <>
        <DialogHeader>
          <DialogTitle className="font-heading">Unsubscribe from GeoMark emails?</DialogTitle>
          <DialogDescription>
            This turns off marketing emails for this address only, such as product news and offers.
          </DialogDescription>
        </DialogHeader>

        <ul className="space-y-2 text-sm text-muted-foreground py-2">
          <li className="flex items-start gap-2">
            <MailX className="w-4 h-4 mt-0.5 shrink-0 text-muted-foreground" />
            You will stop receiving marketing emails from GeoMark.
          </li>
          <li className="flex items-start gap-2">
            <MailCheck className="w-4 h-4 mt-0.5 shrink-0 text-primary" />
            Receipts, password resets and other account emails will still arrive.
          </li>
        </ul>

        <p className="text-xs text-muted-foreground">
          You can subscribe again at any time from Settings in the app.
        </p>

        <DialogFooter className="gap-2 sm:gap-2">
          <Button variant="outline" className="h-11" onClick={() => setStatus('cancelled')}>Cancel</Button>
          <Button className="h-11" onClick={() => send(token)}>Confirm unsubscribe</Button>
        </DialogFooter>
      </>
    );
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <div className="px-4 py-4 flex items-center gap-2">
        <MapPin className="w-5 h-5 text-primary" />
        <span className="font-heading font-bold text-base text-foreground">GeoMark</span>
      </div>

      <div className="flex-1 flex items-center justify-center px-4 pb-16">
        <div className="w-full max-w-sm bg-card border border-border rounded-2xl p-6 text-center shadow-sm">
          {renderCard()}
        </div>
      </div>

      <Dialog open={dialogOpen} onOpenChange={(open) => { if (!open) setStatus('cancelled'); }}>
        <DialogContent className="max-w-md">
          {renderDialogBody()}
        </DialogContent>
      </Dialog>
    </div>
  );
}