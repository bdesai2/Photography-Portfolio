// Writes title/description/tags/alt for one photo with Claude.
// Shared by the admin function and scripts/tag-images.js.
const sdk = require('@anthropic-ai/sdk');

const Anthropic = sdk.default || sdk;
const MODEL = 'claude-sonnet-5-5';

const PROMPT = `You are writing metadata for a professional photography portfolio website.

TONE RULES — read these first:
- Short, direct sentences. Present tense. Specific detail.
- Dry wit is welcome. One raised eyebrow, not a joke. Never explain the punchline.
- No poetic or flowery language. No passive voice.
- Never use: beautiful, stunning, majestic, breathtaking, amazing, captivating.

FIELDS:
- title: 3-4 words. Dry and specific. Not dramatic.
- description: "[Mood in 4–6 words]. [One sentence: what is happening + optional dry punchline.]"
- tags: 5–7 lowercase strings
- alt: one plain sentence describing what is visually in the image for screen readers.

TAG RULES — tags describe what is IN the image, never the writing style:
- 1 tag for subject (what is in the frame)
- 1 tag for genre (wildlife / landscape / portrait / travel / architecture / street / night photography)
- 1 tag for photographic style (long exposure / bokeh / black and white / backlit / candid / studio)
- 1 tag for place (specific location or region)
- 1 tag for mood/light (golden hour / overcast / blue hour / dusk / midday / dramatic / misty)
- Up to 2 additional tags if genuinely useful for filtering

EXAMPLE — use this as the exact tone reference:
Image: Two sea lions hauled out on a harbour dock, one resting its head on the other.
title: "Pier Nap"
description: "Midday sun, salt air, zero ambition. A pair of sea lions doing what sea lions do best — absolutely nothing, with total commitment."
tags: ["sea lion", "wildlife", "candid", "pacific coast", "midday"]
alt: "Two California sea lions resting on a sun-warmed harbour dock, one lying with its head on the other."`;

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
