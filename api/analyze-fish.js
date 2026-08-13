import { analyzeFishPhoto } from './_lib/analyzeFishCore.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const body = req.body;
  const { imageBase64, mimeType = 'image/jpeg', speciesId, expectedSex } = body ?? {};

  if (!imageBase64 || !speciesId) {
    return res.status(400).json({ error: 'imageBase64 and speciesId are required.' });
  }

  try {
    const analysis = await analyzeFishPhoto({
      imageBase64,
      mimeType,
      speciesId,
      expectedSex,
    });
    return res.status(200).json(analysis);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Photo analysis failed.';
    const isConfig =
      message.includes('OPENAI_API_KEY') ||
      message.includes('API key') ||
      message.includes('Incorrect API key') ||
      message.includes('401');

    return res.status(isConfig ? 503 : 500).json({
      error: isConfig
        ? 'OpenAI is not configured. Add OPENAI_API_KEY in your Vercel project environment variables.'
        : message,
    });
  }
}
