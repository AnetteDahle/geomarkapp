import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, MailCheck, MailX, AlertTriangle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

const inPreview = () => window.self !== window.top || /^preview(-sandbox)?--/.test(window.location.hostname);

export default function Unsubscribe() {
  const [token, setToken] = useState(null);
  const [status, setStatus] = useState('sending');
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
    send(value);
  }, []);

  const renderBody = () => {
    if (status === 'sending') {
      return (
        <>
          <Loader2 className="w-12 h-12 text-primary mx-auto mb-4 animate-spin" />
          <h1 className="font-heading font-bold text-xl text-foreground mb-2">Updating your preferences</h1>
          <p className="text-sm text-muted-foreground">One moment please.</p>
        </>
      );
    }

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

    return (
      <>
        <div className="w-14 h-14 rounded-2xl bg-destructive/10 flex items-center justify-center mx-auto mb-4">
          <AlertTriangle className="w-7 h-7 text-destructive" />
        </div>
        <h1 className="font-heading font-bold text-xl text-foreground mb-2">Something went wrong</h1>
        <p className="text-sm text-muted-foreground mb-6">
          We could not update your preferences just now.
        </p>
        <div className="flex items-center justify-center gap-3">
          <Button className="h-11 px-6" onClick={() => send(token)}>Try again</Button>
          <Link to="/">
            <Button variant="outline" className="h-11 px-6">Back to GeoMark</Button>
          </Link>
        </div>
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
          {renderBody()}
        </div>
      </div>
    </div>
  );
}