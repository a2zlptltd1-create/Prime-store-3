import ZAI from 'z-ai-web-dev-sdk';
import fs from 'fs';

const jobs: { prompt: string; size: string; out: string }[] = [
  // Hero slides (wide landscape)
  { size: '1344x768', out: 'public/images/hero/hero-1.png', prompt: 'Luxury fashion editorial photography, elegant female model wearing a flowing black silk gown with gold jewelry, dramatic studio lighting, deep black background with soft golden glow, premium high-fashion magazine aesthetic, cinematic, ultra detailed, sophisticated, vogue style' },
  { size: '1344x768', out: 'public/images/hero/hero-2.png', prompt: 'Luxury cosmetics flatlay on black marble surface, gold perfume bottles, premium skincare jars, gold accents, soft glamorous lighting, elegant premium beauty brand aesthetic, ultra detailed product photography, black and gold color scheme' },
  { size: '1344x768', out: 'public/images/hero/hero-3.png', prompt: 'Premium designer leather shoes and heels displayed on a glossy black pedestal with golden light streaks, luxury fashion boutique aesthetic, dramatic lighting, ultra detailed, elegant, sophisticated, black and gold premium theme' },

  // Category banners
  { size: '1344x768', out: 'public/images/categories/clothes.png', prompt: 'Elegant clothing rack with premium designer garments, black and gold luxury boutique interior, soft warm lighting, high fashion apparel, sophisticated retail display, ultra detailed, premium aesthetic' },
  { size: '1344x768', out: 'public/images/categories/shoes.png', prompt: 'Collection of premium designer shoes, leather heels and sneakers, displayed on black glossy shelves with golden accents, luxury footwear boutique, dramatic lighting, ultra detailed product photography' },
  { size: '1344x768', out: 'public/images/categories/cosmetics.png', prompt: 'Luxury cosmetics collection, gold capped bottles, premium makeup products on black marble with gold accents, glamorous beauty brand, soft lighting, ultra detailed, elegant black and gold aesthetic' },

  // Clothes products (square)
  { size: '1024x1024', out: 'public/images/products/clothes-1.png', prompt: 'Premium black wool blazer on invisible mannequin, clean white background, professional product photography, studio lighting, ultra detailed, luxury fashion catalog' },
  { size: '1024x1024', out: 'public/images/products/clothes-2.png', prompt: 'Elegant white silk blouse on invisible mannequin, clean white background, professional product photography, studio lighting, ultra detailed, luxury fashion catalog' },
  { size: '1024x1024', out: 'public/images/products/clothes-3.png', prompt: 'Premium dark denim jeans folded neatly, clean white background, professional product photography, studio lighting, ultra detailed, luxury fashion catalog' },
  { size: '1024x1024', out: 'public/images/products/clothes-4.png', prompt: 'Luxury cashmere knit sweater in camel color folded, clean white background, professional product photography, studio lighting, ultra detailed, luxury fashion catalog' },

  // Shoes products
  { size: '1024x1024', out: 'public/images/products/shoes-1.png', prompt: 'Premium black leather stiletto heels, single shoe, clean white background, professional product photography, studio lighting, ultra detailed, luxury footwear catalog' },
  { size: '1024x1024', out: 'public/images/products/shoes-2.png', prompt: 'Premium white leather sneakers, clean white background, professional product photography, studio lighting, ultra detailed, luxury footwear catalog' },
  { size: '1024x1024', out: 'public/images/products/shoes-3.png', prompt: 'Premium brown leather oxford dress shoes, clean white background, professional product photography, studio lighting, ultra detailed, luxury footwear catalog' },
  { size: '1024x1024', out: 'public/images/products/shoes-4.png', prompt: 'Elegant gold strappy sandal heels, clean white background, professional product photography, studio lighting, ultra detailed, luxury footwear catalog' },

  // Cosmetics products
  { size: '1024x1024', out: 'public/images/products/cosmetics-1.png', prompt: 'Luxury gold capped perfume glass bottle, clean white background, professional product photography, studio lighting, ultra detailed, premium beauty catalog' },
  { size: '1024x1024', out: 'public/images/products/cosmetics-2.png', prompt: 'Premium red lipstick in gold tube, clean white background, professional product photography, studio lighting, ultra detailed, luxury beauty catalog' },
  { size: '1024x1024', out: 'public/images/products/cosmetics-3.png', prompt: 'Luxury skincare cream jar with gold lid, clean white background, professional product photography, studio lighting, ultra detailed, premium beauty catalog' },
  { size: '1024x1024', out: 'public/images/products/cosmetics-4.png', prompt: 'Premium eyeshadow palette with gold tones, clean white background, professional product photography, studio lighting, ultra detailed, luxury beauty catalog' },
];

async function main() {
  const zai = await ZAI.create();
  for (const job of jobs) {
    const fullPath = '/home/z/my-project/' + job.out;
    if (fs.existsSync(fullPath)) {
      console.log('SKIP exists:', job.out);
      continue;
    }
    try {
      console.log('GEN:', job.out);
      const res = await zai.images.generations.create({ prompt: job.prompt, size: job.size });
      const b64 = res.data[0].base64;
      fs.writeFileSync(fullPath, Buffer.from(b64, 'base64'));
      console.log('OK:', job.out);
    } catch (e: any) {
      console.error('FAIL:', job.out, e.message);
    }
  }
  console.log('ALL DONE');
}

main();
