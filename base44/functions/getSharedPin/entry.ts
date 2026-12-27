import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

// Deliberately public lookup: the long random share token is the check.
// Returns only the shared snapshot, never the token or owner details.
export default async function (req) {
  try {
    const { token } = await req.json().catch(() => ({}));

    if (typeof token !== 'string' || !token.trim() || token.length > 64) {
      return Response.json({ found: false });
    }

    const base44 = createClientFromRequest(req);
    const result = await base44.asServiceRole.entities.SharedPin.filter({
      share_token: token,
      share_type: 'public_link',
    });
    const matches = Array.isArray(result) ? result : result?.items || [];
    const record = matches[0];

    if (!record) {
      return Response.json({ found: false });
    }
    if (record.expires_at && new Date(record.expires_at).getTime() < Date.now()) {
      return Response.json({ found: false });
    }

    return Response.json({ found: true, pin: record.reminder_snapshot || {} });
  } catch (error) {
    console.error('Shared pin lookup failed:', error);
    return Response.json({ found: false });
  }
}