import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

// Narrow, app-specific operation: the recipient is fixed server-side and the
// caller can only supply the report text. Reports require a signed-in user so
// anonymous callers cannot flood the support inbox.
const DEFAULT_SUPPORT_EMAIL = 'support@geomark.app';
const MAX_DESCRIPTION_LENGTH = 4000;
const ERROR_TYPES = ['App crash', 'Map not loading', 'Reminders not saving', 'Location not working', 'Sync issue', 'Other'];

// Plain text only: strip control characters (keep line breaks) and cap length.
const toPlainText = (value, max) => typeof value === 'string'
  ? value.replace(/\r\n/g, '\n').replace(/[^\S\n\t]+/g, ' ').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, max)
  : '';

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch(() => null);
    if (!user) {
      return Response.json({ error: 'Authentication required' }, { status: 401 });
    }

    const { errorType, description } = await req.json().catch(() => ({}));

    const text = toPlainText(description, MAX_DESCRIPTION_LENGTH);
    if (!text) {
      return Response.json({ error: 'A description is required' }, { status: 400 });
    }

    const type = ERROR_TYPES.includes(errorType) ? errorType : 'Other';
    const reporter = user.email || 'Signed-in user';
    const supportEmail = Deno.env.get('SUPPORT_EMAIL') || DEFAULT_SUPPORT_EMAIL;

    await base44.asServiceRole.integrations.Core.SendEmail({
      to: supportEmail,
      subject: `Error Report: ${type} - ${reporter}`,
      text: `Type: ${type}\n\nDescription:\n${text}\n\nUser: ${reporter}\nDate: ${new Date().toISOString()}`,
    });

    return Response.json({ success: true });
  } catch (error) {
    console.error('Error report failed:', error);
    return Response.json({ error: 'Could not send report' }, { status: 502 });
  }
}