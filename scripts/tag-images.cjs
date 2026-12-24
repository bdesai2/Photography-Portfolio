#!/usr/bin/env node

/**
 * tag-images.cjs
 * 
 * Reads heroImages from src/data/images.json, sends each image URL to
 * Claude's vision API to generate a description and tags, then writes
 * the updated JSON back to disk.
 * 
 * Usage:
 *   node scripts/tag-images.cjs
 * 
 * Requires the ANTHROPIC_API_KEY environment variable.
 */

const fs = require('fs');
const path = require('path');
const { captionImage } = require('../netlify/lib/caption');

const IMAGES_JSON_PATH = path.join(__dirname, '..', 'src', 'data', 'images.json');

if (!process.env.ANTHROPIC_API_KEY) {
  console.error('❌ ANTHROPIC_API_KEY environment variable is required.');
  console.error('   Set it before running:  $env:ANTHROPIC_API_KEY="sk-ant-..."');
  process.exit(1);
}

/** Small delay between API calls to avoid rate-limiting */
function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// ── Main ───────────────────────────────────────────────────────────────────────

async function main() {
  console.log('📖 Reading images.json …');
  const raw = fs.readFileSync(IMAGES_JSON_PATH, 'utf-8');
  const imagesData = JSON.parse(raw);

  const images = imagesData.albums[0].images; // process images in the first album
  if (!images || images.length === 0) {
    console.error('❌ No images found in the first album of images.json');
    process.exit(1);
  }

  console.log(`🖼️  Found ${images.length} images. Processing…\n`);
  for (let i = 0; i < images.length; i++) {
    const img = images[i];
    console.log(`[${i + 1}/${images.length}] Analyzing: ${img.alt || img.url.split('/').pop()}`);
    try {
      const result = await captionImage(img.url);

      // Update the image entry
      img.description = result.description || img.description;
      img.tags = result.tags || [];
      img.alt = result.alt || img.alt;
      img.title = result.title || img.title;

      console.log(`   ✅ Description: ${img.description}`);
      console.log(`   ✅ Tags: ${img.tags.join(', ')}`);
      console.log(`   ✅ Alt: ${img.alt}`);
      console.log(`   ✅ Title: ${img.title}\n`);
    } catch (err) {
      console.error(`   ❌ Error processing image ${i + 1}: ${err.message}\n`);
      // Keep existing data on failure
    }

    // Rate-limit: wait 1s between calls
    if (i < images.length - 1) {
      await sleep(1000);
    }
  }

  // Write back
  console.log('💾 Writing updated images.json …');
  fs.writeFileSync(IMAGES_JSON_PATH, JSON.stringify(imagesData, null, 2) + '\n', 'utf-8');
  console.log('✅ Done! Images have been tagged and described.');
}

main().catch((err) => {
  console.error('Fatal error:', err);
  process.exit(1);
});
