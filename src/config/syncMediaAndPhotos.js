import fs from 'node:fs/promises';
import path from 'node:path';
import dotenv from 'dotenv';
import { closeDb, getCollections } from './db.js';
import { uploadImageBuffer } from '../services/mediaStorage.js';

dotenv.config();

const ARTIFACT_DIR =
  'C:\\Users\\indre\\.gemini\\antigravity\\brain\\6248fc71-935f-4f5c-8357-151d7bae49e2';
const FE_PUBLIC_DIR = 'D:\\adivena\\adivena-fe\\public';

const GENERATED_PRODUCT_FILES = {
  clothing: [
    'gen_clothing_1796837745947.jpg',
    'gen_clothing_jhabla_1796837792737.jpg',
  ],
  feeding: [
    'gen_feeding_1796837748072.jpg',
    'gen_feeding_toddler_1796837789736.jpg',
  ],
  'bath-care': [
    'gen_bath_1796837747206.jpg',
    'gen_bath_care_2_1796837795614.jpg',
  ],
  diapering: [
    'gen_diapering_1796837752915.jpg',
    'gen_diapering_travel_1796837790885.jpg',
  ],
  nursery: [
    'gen_nursery_1796837749677.jpg',
    'gen_nursery_2_1796837792613.jpg',
  ],
  toys: [
    'gen_toys_1796837750112.jpg',
    'gen_toys_sensory_1796837795556.jpg',
  ],
};

const LOCAL_PUBLIC_FILES = {
  logo: { relPath: 'logo.png', mime: 'image/png', folder: 'adivena/storefront' },
  favicon: { relPath: 'favicon.png', mime: 'image/png', folder: 'adivena/storefront' },
  hero: { relPath: 'images/hero-baby.jpg', mime: 'image/jpeg', folder: 'adivena/storefront' },
  kit: { relPath: 'images/kit-newborn.jpg', mime: 'image/jpeg', folder: 'adivena/storefront' },
  age03: { relPath: 'images/age-0-3m.jpg', mime: 'image/jpeg', folder: 'adivena/storefront' },
  catClothing: { relPath: 'images/cat-clothing.jpg', mime: 'image/jpeg', folder: 'adivena/products' },
  catToys: { relPath: 'images/cat-toys.jpg', mime: 'image/jpeg', folder: 'adivena/products' },
  prodBath: { relPath: 'images/prod-bath-care.jpg', mime: 'image/jpeg', folder: 'adivena/products' },
  prodFeeding: { relPath: 'images/prod-feeding.jpg', mime: 'image/jpeg', folder: 'adivena/products' },
  prodSwaddle: { relPath: 'images/prod-swaddle.jpg', mime: 'image/jpeg', folder: 'adivena/products' },
};

const EXISTING_VERIFIED_URLS = {
  clothing: 'https://res.cloudinary.com/xeacnst2/image/upload/v1796419160/adivena/storefront/file_chkfid.jpg',
  feeding: 'https://res.cloudinary.com/xeacnst2/image/upload/v1796419164/adivena/storefront/file_j7qsn6.jpg',
  'bath-care': 'https://res.cloudinary.com/xeacnst2/image/upload/v1796419165/adivena/storefront/file_opzgbt.jpg',
  diapering: 'https://res.cloudinary.com/xeacnst2/image/upload/v1796419163/adivena/storefront/file_ujkcsx.jpg',
  nursery: 'https://res.cloudinary.com/xeacnst2/image/upload/v1796419155/adivena/storefront/file_w5kl0y.jpg',
  toys: 'https://res.cloudinary.com/xeacnst2/image/upload/v1796419162/adivena/storefront/file_sozqps.jpg',
};

async function uploadAndRecord(mediaAssets, { filePath, fileName, mimeType, folder }) {
  const existing = await mediaAssets.findOne({ file_name: fileName });
  if (existing?.url) {
    return existing.url;
  }

  const buffer = await fs.readFile(filePath);
  const uploaded = await uploadImageBuffer(buffer, { folder, filename: fileName });

  await mediaAssets.updateOne(
    { public_id: uploaded.publicId },
    {
      $setOnInsert: {
        provider: uploaded.provider,
        public_id: uploaded.publicId,
        url: uploaded.url,
        file_name: fileName,
        mime_type: mimeType,
        size_bytes: buffer.length,
        created_at: new Date(),
      },
    },
    { upsert: true }
  );

  return uploaded.url;
}

async function main() {
  const {
    products,
    categories,
    ageGroups,
    storeSettings,
    mediaAssets,
  } = await getCollections();

  // 1. Upload generated category product photos
  const categoryPhotoPools = {};
  for (const [slug, files] of Object.entries(GENERATED_PRODUCT_FILES)) {
    categoryPhotoPools[slug] = [];
    for (const fileName of files) {
      const url = await uploadAndRecord(mediaAssets, {
        filePath: path.join(ARTIFACT_DIR, fileName),
        fileName,
        mimeType: 'image/jpeg',
        folder: 'adivena/products',
      });
      categoryPhotoPools[slug].push(url);
    }
    categoryPhotoPools[slug].push(EXISTING_VERIFIED_URLS[slug]);
  }

  // 2. Upload local storefront & product images
  const publicUrls = {};
  for (const [key, spec] of Object.entries(LOCAL_PUBLIC_FILES)) {
    const fileName = path.basename(spec.relPath);
    publicUrls[key] = await uploadAndRecord(mediaAssets, {
      filePath: path.join(FE_PUBLIC_DIR, spec.relPath),
      fileName,
      mimeType: spec.mime,
      folder: spec.folder,
    });
  }

  // Expand each category pool with relevant local photos so every category has 4 distinct photos
  categoryPhotoPools.clothing.push(publicUrls.catClothing);
  categoryPhotoPools.feeding.push(publicUrls.prodFeeding);
  categoryPhotoPools['bath-care'].push(publicUrls.prodBath);
  categoryPhotoPools.diapering.push(publicUrls.prodSwaddle);
  categoryPhotoPools.nursery.push(publicUrls.kit, publicUrls.prodSwaddle);
  categoryPhotoPools.toys.push(publicUrls.catToys);

  // 3. Fix broken 0-3m age group image (was 404) & ensure all age groups have working URLs
  await ageGroups.updateOne(
    { slug: '0-3m' },
    { $set: { image_url: publicUrls.age03, updated_at: new Date() } }
  );

  // 4. Update store_settings broken/empty media URLs
  const settingUpdates = [
    ['logo_url', publicUrls.logo],
    ['favicon_url', publicUrls.favicon],
    ['hero_image_url', publicUrls.hero],
    ['kit_image_url', publicUrls.kit],
    ['newsletter_image_url', publicUrls.kit],
    ['age_0_3m_image_url', publicUrls.age03],
    ['age_6_9m_image_url', EXISTING_VERIFIED_URLS.nursery],
  ];
  const now = new Date();
  for (const [setting_key, setting_value] of settingUpdates) {
    await storeSettings.updateOne(
      { setting_key },
      { $set: { setting_value, updated_at: now } }
    );
  }

  // 5. Ensure all 6 categories have valid 200 OK image_url
  for (const [slug, pool] of Object.entries(categoryPhotoPools)) {
    await categories.updateOne(
      { slug },
      { $set: { image_url: pool[0], updated_at: now } }
    );
  }

  // 6. Update ALL products with varied category photos + 2-image gallery
  const allProducts = await products.find().sort({ sku: 1 }).toArray();
  const catCounter = new Map();
  let updatedProducts = 0;

  for (const prod of allProducts) {
    const slug = prod.category_slug;
    const pool = categoryPhotoPools[slug] || [EXISTING_VERIFIED_URLS.nursery];
    const idx = catCounter.get(slug) || 0;
    catCounter.set(slug, idx + 1);

    const primaryUrl = pool[idx % pool.length];
    const secondaryUrl = pool[(idx + 1) % pool.length];
    const images = primaryUrl === secondaryUrl ? [primaryUrl] : [primaryUrl, secondaryUrl];

    await products.updateOne(
      { _id: prod._id },
      {
        $set: {
          image_url: primaryUrl,
          images,
          updated_at: now,
        },
      }
    );
    updatedProducts++;
  }

  const totalMedia = await mediaAssets.countDocuments();
  console.log('Photo sync complete:', {
    updatedProducts,
    totalMediaAssets: totalMedia,
    age03Image: publicUrls.age03,
    heroImage: publicUrls.hero,
    logoImage: publicUrls.logo,
  });
}

main()
  .catch((err) => {
    console.error('Failed to sync photos:', err);
    process.exitCode = 1;
  })
  .finally(() => closeDb());
