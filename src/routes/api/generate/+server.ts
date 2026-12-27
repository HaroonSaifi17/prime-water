import { json } from '@sveltejs/kit';
import { env } from '$env/dynamic/private';
import { GoogleGenerativeAI } from '@google/generative-ai';

export async function POST({ request }) {
    try {
        const { brandName, vibe, bottleSize } = await request.json();

        if (typeof brandName !== 'string' || !brandName.trim()) {
            return json({ error: 'Brand name is required' }, { status: 400 });
        }

        const apiKey = env.GEMINI_API_KEY;
        
        if (!apiKey) {
            return json({ error: 'Server API key not configured' }, { status: 500 });
        }

        const genAI = new GoogleGenerativeAI(apiKey);
        
        const prompt = `Generate a professional product photography image of a ${bottleSize || '200ml square'} plastic water bottle with a custom label for brand "${brandName}". The bottle should have a clean, premium look with a white/transparent body. The label design should be ${vibe || 'clean, minimalist, premium'}. Show the bottle on a clean white or light gray background with soft studio lighting. High quality, photorealistic, commercial product shot.`;

        const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash-image' });
        const result = await model.generateContent(prompt);
        const image = result.response.candidates?.[0]?.content?.parts
            ?.find(part => part.inlineData?.mimeType.startsWith('image/'))?.inlineData;

        if (image) {
            return json({
                success: true,
                image: `data:${image.mimeType};base64,${image.data}`,
                model: 'gemini-2.5-flash-image',
                design: {
                    id: `design_${Date.now()}`,
                    brandName,
                    vibe,
                    bottleSize,
                    createdAt: new Date().toISOString()
                }
            });
        } else {
            return json({ 
                success: true,
                model: 'gemini-2.5-flash-image',
                design: {
                    id: `design_${Date.now()}`,
                    brandName,
                    vibe,
                    bottleSize,
                    createdAt: new Date().toISOString()
                },
                message: 'Design logic processed, but no visual generated.'
            });
        }

    } catch (error) {
        const ref = Math.random().toString(36).substr(2, 8).toUpperCase();
        const message = error instanceof Error ? error.message : '';
        if (message.includes('429') || message.includes('quota') || message.includes('rate_limit')) {
            return json({ error: `Daily generation quota exhausted (${ref}). Try again later or upgrade your plan.` }, { status: 429 });
        }
        return json({ error: `Generation failed (${ref})` }, { status: 500 });
    }
}