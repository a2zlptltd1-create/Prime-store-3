import ZAI from 'z-ai-web-dev-sdk';
import fs from 'fs';

// 12 new products — clean minimal product photography on white background
const jobs: { prompt: string; size: string; out: string }[] = [
  { size: '1024x1024', out: 'public/products-v2/eyeshadow-palette.png', prompt: 'Premium eyeshadow palette with warm neutral bronze and gold tones, open palette showing 12 shimmering shades, clean pure white background, professional product photography, soft studio lighting, ultra detailed, minimal, centered' },
  { size: '1024x1024', out: 'public/products-v2/night-cream.png', prompt: 'Luxury night cream jar with elegant gold lid, skincare product, clean pure white background, professional product photography, soft studio lighting, ultra detailed, minimal, centered' },
  { size: '1024x1024', out: 'public/products-v2/lipstick.png', prompt: 'Premium red lipstick in elegant gold tube, standing upright, clean pure white background, professional product photography, soft studio lighting, ultra detailed, minimal, centered' },
  { size: '1024x1024', out: 'public/products-v2/elixir-noir-perfume.png', prompt: 'Luxury black and gold perfume bottle, elegant faceted glass with gold cap, clean pure white background, professional product photography, soft studio lighting, ultra detailed, minimal, centered' },
  { size: '1024x1024', out: 'public/products-v2/brown-brogue-shoes.png', prompt: 'Premium brown leather brogue oxford dress shoes for men, single pair, clean pure white background, professional product photography, soft studio lighting, ultra detailed, minimal, centered' },
  { size: '1024x1024', out: 'public/products-v2/white-sneakers.png', prompt: 'Premium clean white leather sneakers, single pair, clean pure white background, professional product photography, soft studio lighting, ultra detailed, minimal, centered' },
  { size: '1024x1024', out: 'public/products-v2/gold-heel-sandals.png', prompt: 'Elegant gold metallic strappy high heel sandals for women, single pair, clean pure white background, professional product photography, soft studio lighting, ultra detailed, minimal, centered' },
  { size: '1024x1024', out: 'public/products-v2/black-strap-heels.png', prompt: 'Elegant black strappy high heel sandals for women, single pair, clean pure white background, professional product photography, soft studio lighting, ultra detailed, minimal, centered' },
  { size: '1024x1024', out: 'public/products-v2/navy-blue-shirt.png', prompt: 'Premium navy blue dress shirt for men on invisible mannequin, neatly pressed, clean pure white background, professional product photography, soft studio lighting, ultra detailed, minimal, centered' },
  { size: '1024x1024', out: 'public/products-v2/black-blazer.png', prompt: 'Premium black double-breasted blazer for men on invisible mannequin, tailored, clean pure white background, professional product photography, soft studio lighting, ultra detailed, minimal, centered' },
  { size: '1024x1024', out: 'public/products-v2/blue-jeans.png', prompt: 'Premium blue denim jeans neatly folded, clean pure white background, professional product photography, soft studio lighting, ultra detailed, minimal, centered' },
  { size: '1024x1024', out: 'public/products-v2/camel-sweater.png', prompt: 'Beige camel oversized chunky knit sweater for women, neatly folded, clean pure white background, professional product photography, soft studio lighting, ultra detailed, minimal, centered' },
];

const idx = parseInt(process.argv[2] || '0');
const job = jobs[idx];
if (!job) { console.error('no job for idx', idx); process.exit(1); }
const fullPath = '/home/z/my-project/' + job.out;
if (fs.existsSync(fullPath)) { console.log('SKIP', job.out); process.exit(0); }

async function main() {
  const zai = await ZAI.create();
  for (let attempt = 1; attempt <= 4; attempt++) {
    try {
      console.log(`GEN ${job.out} attempt ${attempt}`);
      const res = await zai.images.generations.create({ prompt: job.prompt, size: job.size });
      fs.writeFileSync(fullPath, Buffer.from(res.data[0].base64, 'base64'));
      console.log('OK', job.out);
      process.exit(0);
    } catch (e: any) {
      console.error(`FAIL attempt ${attempt}: ${e.message}`);
      if (e.message.includes('429')) await new Promise((r) => setTimeout(r, 20000));
      else await new Promise((r) => setTimeout(r, 4000));
    }
  }
  console.error('GAVE UP', job.out);
  process.exit(1);
}
main();
