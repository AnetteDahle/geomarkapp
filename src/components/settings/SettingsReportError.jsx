import React, { useState } from 'react';
import { AlertTriangle, Send, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { base44 } from '@/api/base44Client';
import { Link } from 'react-router-dom';

const ERROR_TYPES = ['App crash', 'Map not loading', 'Reminders not saving', 'Location not working', 'Sync issue', 'Other'];

export default function SettingsReportError({ user }) {
  const [errorType, setErrorType] = useState('');
  const [description, setDescription] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const email = import.meta.env.VITE_EMAIL;

  const handleSend = async () => {
    if (!description.trim()) return;
    setSending(true);
    setError('');
    try {

      await base44.integrations.Core.SendEmail({
        to: email,
        subject: `Error Report: ${errorType || 'General'} — ${user?.email || 'Guest'}`,
        body: `Type: ${errorType || 'Not specified'}\n\nDescription:\n${description}\n\nUser: ${user?.email || 'Guest'}\nDate: ${new Date().toISOString()}`,
      });

      await base44.functions.invoke('sendErrorReport', {
        errorType,
        description,
      });
      setSent(true);
      setDescription('');
      setErrorType('');
    } catch {
      setError('Could not send your report. Please try again.');
    } finally {
      setSending(false);
    }
  };

  if (!user) {
    return (
      <div className="text-center py-6">
        <AlertTriangle className="w-10 h-10 text-primary mx-auto mb-3" />
        <p className="text-sm text-muted-foreground mb-4">Sign in to send an error report.</p>
        <Link to="/login">
          <Button className="h-11 px-6">Sign in</Button>
        </Link>
      </div>
    );
  }

  if (sent) {
    return (
      <div className="flex flex-col items-center gap-4 py-10 text-center">
        <CheckCircle className="w-12 h-12 text-primary" />
        <h3 className="font-semibold text-base">Report sent!</h3>
        <p className="text-sm text-muted-foreground">Thank you — we'll look into it.</p>
        <Button variant="outline" className="h-11" onClick={() => setSent(false)}>
          Send another report
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-base font-semibold text-foreground mb-1">Report an Error</h2>
        <p className="text-sm text-muted-foreground">Help us improve by describing what went wrong.</p>
      </div>

      <div className="space-y-2">
        <Label>Error type</Label>
        <div className="flex flex-wrap gap-2">
          {ERROR_TYPES.map((t) => (
            <button
              key={t}
              onClick={() => setErrorType(errorType === t ? '' : t)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
                errorType === t
                  ? 'bg-primary text-primary-foreground border-primary'
                  : 'bg-background text-muted-foreground border-border hover:border-primary/50'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="error-desc">Description *</Label>
        <Textarea
          id="error-desc"
          placeholder="Describe what happened, what you expected, and steps to reproduce…"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="h-32 resize-none"
          style={{ userSelect: 'text', WebkitUserSelect: 'text' }}
        />
      </div>

      <Button
        onClick={handleSend}
        disabled={!description.trim() || sending}
        className="w-full h-11"
      >
        <Send className="w-4 h-4 mr-2" />
        {sending ? 'Sending…' : 'Send report'}
      </Button>

      {error && <p className="text-xs text-destructive">{error}</p>}

      <div className="flex items-start gap-2 p-3 rounded-lg bg-muted/40 border border-border">
        <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
        <p className="text-xs text-muted-foreground">
          Reports are sent anonymously unless you include personal details in the description.
        </p>
      </div>
    </div>
  );
}