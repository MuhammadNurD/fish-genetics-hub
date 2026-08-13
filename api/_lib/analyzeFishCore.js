import OpenAI from 'openai';
import { ANALYSIS_SYSTEM_PROMPT, BETTA_LOCUS_REFERENCE } from './betta-loci-context.js';

function parseAnalysis(content) {
  const trimmed = content.trim();
  const jsonText = trimmed.startsWith('```')
    ? trimmed.replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '')
    : trimmed;

  const parsed = JSON.parse(jsonText);

  if (!parsed.sex || !Array.isArray(parsed.suggestedLoci) || !parsed.learningNotes) {
    throw new Error('AI response was missing required fields.');
  }

  return parsed;
}

export async function analyzeFishPhoto(input) {
  const { imageBase64, mimeType, speciesId, expectedSex } = input;

  if (speciesId !== 'betta-splendens') {
    throw new Error('Only betta splendens is supported for photo analysis right now.');
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error('OPENAI_API_KEY is not configured.');
  }

  const sexHint = expectedSex
    ? `The user labeled this parent as ${expectedSex}. Use that as context but override if the photo clearly contradicts it.`
    : '';

  const openai = new OpenAI({ apiKey });
  const completion = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    response_format: { type: 'json_object' },
    messages: [
      {
        role: 'system',
        content: `${ANALYSIS_SYSTEM_PROMPT}\n\n${BETTA_LOCUS_REFERENCE}`,
      },
      {
        role: 'user',
        content: [
          {
            type: 'text',
            text: `Analyze this betta fish photo. ${sexHint} Return the JSON object only.`,
          },
          {
            type: 'image_url',
            image_url: {
              url: `data:${mimeType};base64,${imageBase64}`,
              detail: 'high',
            },
          },
        ],
      },
    ],
    max_tokens: 1500,
  });

  const content = completion.choices[0]?.message?.content;
  if (!content) {
    throw new Error('AI returned an empty response.');
  }

  return parseAnalysis(content);
}
