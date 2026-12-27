import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

// Narrow, app-specific operation: the recipient is fixed server-side and the
// caller can only supply the report text.
const SUPPORT_EMAIL = 'support@geomark.app';
const MAX_DESCRIPTION_LENGTH = 4000;

export default async function (req) {
  try {
    const { errorType, description } = await req.json().catch(() => ({}));

    if (typeof description !== 'string' || !description.trim() || description.length > MAX_DESCRIPTION_LENGTH) {
      return Response.json({ error: 'A description is required' }, { status: 400 });
    }

    const type = typeof errorType === 'string' ? errorType.slice(0, 80) : '';
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch(() => null);
    const reporter = user?.email || 'Guest';

    await base44.asServiceRole.integrations.Core.SendEmail({
      to: SUPPORT_EMAIL,
      subject: `Error Report: ${type || 'General'} - ${reporter}`,
      body: `Type: ${type || 'Not specified'}\n\nDescription:\n${description}\n\nUser: ${reporter}\nDate: ${new Date().toISOString()}`,
    });

    return Response.json({ success: true });
  } catch (error) {
    console.error('Error report failed:', error);
    return Response.json({ success: false });
  }
}