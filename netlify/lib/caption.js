// Writes title/description/tags/alt for one photo with Claude.
// Shared by the admin function and scripts/tag-images.cjs.
const sdk = require('@anthropic-ai/sdk');

const Anthropic = sdk.default || sdk;
const MODEL = 'claude-sonnet-5-5';

const PROMPT = `You are writing metadata for a professional photography portfolio website.

VOICE: a photographer with a dry sense of humor, jotting a note under their own photo.
- Plain everyday words. Fewer is better.
- Say what is there. At most one dry remark. Never explain it.
- Present tense. No passive voice. No scene-setting, no interpretation of the photo.
- Never use: beautiful, stunning, majestic, breathtaking, amazing, captivating, serene, tranquil, vibes, paradise.

LENGTH LIMITS (hard):
- title: 2–3 words.
- description: at most 16 words. A mood fragment of 2–4 words, then one short sentence.
- alt: at most 15 words, plain and literal, for screen readers.
- tags: 5–7 lowercase strings.

TAG RULES — tags describe what is IN the image, never the writing style:
- 1 tag for subject (what is in the frame)
- 1 tag for genre (wildlife / landscape / portrait / travel / architecture / street / night photography)
- 1 tag for photographic style (long exposure / bokeh / black and white / backlit / candid / studio)
- 1 tag for place (specific location or region)
- 1 tag for mood/light (golden hour / overcast / blue hour / dusk / midday / dramatic / misty)
- Up to 2 additional tags if genuinely useful for filtering

EXAMPLES — match this length and tone exactly:
title: "Pier Nap"
description: "Midday sun, zero ambition. Two sea lions commit fully to doing nothing."
alt: "Two sea lions resting on a harbour dock, one lying on the other."

title: "Crime Scene Halloween"
description: "Red tape, white masks. The haunted house is now under investigation."

title: "Golden Hour Skeptic"
description: "Warm light, cold reception. The dog remains unconvinced."`;

const SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['title', 'description', 'tags', 'alt'],
  properties: {
    title: { type: 'string' },
    description: { type: 'string' },
    tags: { type: 'array', items: { type: 'string' } },
    alt: { type: 'string' },
  },
};

// Ask Cloudinary for a smaller copy so large originals stay within API limits.
function resizedUrl(url) {
  return url.replace(/\/upload\/(v\d+\/)/, '/upload/c_limit,w_1500,h_1500,q_80/$1');
}

async function captionImage(url, { client = new Anthropic({ timeout: 45000, maxRetries: 0 }) } = {}) {
  const response = await client.beta.messages.create({
    model: MODEL,
    max_tokens: 4000,
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    output_config: { effort: 'low', format: { type: 'json_schema', schema: SCHEMA } },
    messages: [
      {
        role: 'user',
        content: [
          { type: 'image', source: { type: 'url', url: resizedUrl(url) } },
          { type: 'text', text: PROMPT },
        ],
      },
    ],
  });
  if (response.stop_reason !== 'end_turn') {
    throw new Error(`No caption (stop reason: ${response.stop_reason})`);
  }
  const text = response.content.filter((b) => b.type === 'text').map((b) => b.text).join('');
  return JSON.parse(text);
}

module.exports = { captionImage };
