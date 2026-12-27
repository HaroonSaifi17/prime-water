import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

// Ephemeral demo storage. Keep each browser's designs private and bound memory use.
const designs = new Map<string, { owner: string; data: object }>();
const cookie = 'design-session';

export const POST: RequestHandler = async ({ request, cookies }) => {
    const input = await request.json().catch(() => null);
    if (typeof input?.brandName !== 'string' || !input.brandName.trim()) {
        return json({ error: 'Brand name is required' }, { status: 400 });
    }

    const owner = cookies.get(cookie) || crypto.randomUUID();
    cookies.set(cookie, owner, { path: '/api/save-design', sameSite: 'strict', httpOnly: true });
    const designId = `design_${crypto.randomUUID()}`;
    const data = { ...input, id: designId, savedAt: new Date().toISOString() };
    const oldest = designs.keys().next().value;
    if (designs.size >= 50 && oldest) designs.delete(oldest);
    designs.set(designId, { owner, data });
    return json({ success: true, designId, message: 'Design saved successfully' });
};

export const GET: RequestHandler = ({ cookies }) => {
    const owner = cookies.get(cookie);
    const saved = Array.from(designs.values())
        .filter(entry => entry.owner === owner)
        .map(entry => entry.data);
    return json({ designs: saved }, { headers: { 'Cache-Control': 'private, no-store' } });
};
