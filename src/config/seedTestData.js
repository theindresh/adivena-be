import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import { encrypt } from '../utils/crypto.js';
import { closeDb, getCollections } from './db.js';

dotenv.config();

const CATEGORY_IMAGES = {
  nursery: [
    'https://res.cloudinary.com/xeacnst2/image/upload/v1796419155/adivena/storefront/file_w5kl0y.jpg',
    'https://res.cloudinary.com/xeacnst2/image/upload/v1796419159/adivena/storefront/file_a5cijj.jpg',
  ],
  clothing: [
    'https://res.cloudinary.com/xeacnst2/image/upload/v1796419160/adivena/storefront/file_chkfid.jpg',
    'https://res.cloudinary.com/xeacnst2/image/upload/v1796419158/adivena/storefront/file_smyrx0.jpg',
  ],
  feeding: [
    'https://res.cloudinary.com/xeacnst2/image/upload/v1796419164/adivena/storefront/file_j7qsn6.jpg',
    'https://res.cloudinary.com/xeacnst2/image/upload/v1796419165/adivena/storefront/file_opzgbt.jpg',
  ],
  'bath-care': [
    'https://res.cloudinary.com/xeacnst2/image/upload/v1796419165/adivena/storefront/file_opzgbt.jpg',
    'https://res.cloudinary.com/xeacnst2/image/upload/v1796419155/adivena/storefront/file_w5kl0y.jpg',
  ],
  diapering: [
    'https://res.cloudinary.com/xeacnst2/image/upload/v1796419163/adivena/storefront/file_ujkcsx.jpg',
    'https://res.cloudinary.com/xeacnst2/image/upload/v1796419155/adivena/storefront/file_w5kl0y.jpg',
  ],
  toys: [
    'https://res.cloudinary.com/xeacnst2/image/upload/v1796419162/adivena/storefront/file_sozqps.jpg',
    'https://res.cloudinary.com/xeacnst2/image/upload/v1796419159/adivena/storefront/file_a5cijj.jpg',
  ],
};

const AGE_GROUPS = [
  '0 – 3 Months',
  '3 – 6 Months',
  '6 – 9 Months',
  '9 – 12 Months',
  '0 – 12 Months',
];

const CATEGORY_CATALOG = {
  clothing: {
    tint: 'bg-blush',
    items: [
      'Organic Cotton Kimono Bodysuit',
      'Breathable Muslin Footie Romper',
      'Cloud-Soft Bamboo Sleepsuit',
      'Hand-Knit Booties & Mittens Set',
      'Pastel Ribbed Onesie (Pack of 3)',
      'Organic Waffle Knit Jumpsuit',
      'Gentle Tie-Front Jhabla Set',
      'Soft Terry Hooded Cardigan',
      'Newborn Knotted Gown & Cap',
      'Floral Cotton Bloomers Set',
      'All-Season Envelope Neck Bodysuit',
      'Pima Cotton Pajama Set',
      'Cozy Fleece Pram Bunting',
      'Muslin Summer Sun Hat & Romper',
      'Tagless Everyday Crewneck Tee',
      'Stretchable Organic Leggings (2 Pack)',
      'Festive Cotton Kurta Onesie',
    ],
  },
  feeding: {
    tint: 'bg-butter',
    items: [
      'Anti-Colic Borosilicate Glass Bottle',
      'Food-Grade Silicone Suction Plate',
      'Soft-Tip First Weaning Spoon Set',
      'Waterproof Silicone Catch-All Bib',
      'Insulated Stainless Sippy Tumbler',
      'Organic Muslin Burp Cloths (4 Pack)',
      'Slow-Flow Natural Latch Nipple Pack',
      'Steam-Sterilizable Formula Dispenser',
      'Split-Section Bamboo Toddler Bowl',
      'Easy-Grip Training Cup with Straw',
      'Silicone Fruit Nibbler & Teether',
      'Travel Bottle Warmer Sleeve',
      'Soft Mesh Baby Food Feeder',
      'BPA-Free Breastmilk Storage Bags',
      'Ergonomic Nursing Support Pillow',
      'Natural Bristle Bottle Brush Kit',
      'Leakproof Snack Catcher Bowl',
    ],
  },
  'bath-care': {
    tint: 'bg-sage-light',
    items: [
      'Bamboo Hooded Bear Bath Towel',
      'Tear-Free Oat & Chamomile Wash',
      'Cold-Pressed Sweet Almond Massage Oil',
      'Ultra-Soft Natural Goat Hair Brush',
      'Calendula Soothing Diaper Balm',
      'Organic Muslin Washcloths (6 Pack)',
      'Floating Digital Bath Thermometer',
      'Shea & Coconut Daily Baby Lotion',
      'Silicone Gentle Cradle Cap Massager',
      'Foldable Non-Slip Baby Bath Tub',
      'Rounded Safety Nail Clipper Set',
      'Unscented Plant-Based Laundry Liquid',
      'Plant-Derived Tear-Free Shampoo',
      'Plush Organic Cotton Bath Poncho',
      'Soft Sponge Newborn Bath Cushion',
      'Chamomile Calming Bedtime Mist',
      'Travel Baby Grooming Kit',
    ],
  },
  diapering: {
    tint: 'bg-oat',
    items: [
      'Breathable Cotton Langot (Pack of 6)',
      'Reusable Pocket Cloth Diaper Set',
      '99% Pure Water Baby Wipes (3 Pack)',
      'Waterproof Quick-Dry Changing Mat',
      'Charcoal Bamboo Diaper Inserts',
      'Zinc-Free Organic Rash Relief Cream',
      'Portable Fold-Out Diaper Clutch',
      'Unbleached Muslin Nappy Squares',
      'Odor-Lock Nursery Diaper Pail',
      'Biodegradable Diaper Liners (100 Ct)',
      'Organic Cotton Training Pants',
      'Travel Wet & Dry Diaper Bag',
      'Soft Bamboo Fleece Booster Pads',
      'Gentle Aloe & Oat Cleansing Wipes',
      'Night-Time Heavy Wetting Nappy',
      'Padded Nursery Changing Pad Cover',
      'Compact Wipe Warmer Case',
    ],
  },
  nursery: {
    tint: 'bg-linen',
    items: [
      'Organic Muslin Swaddle Blanket',
      'Breathable Cellular Cotton Crib Blanket',
      'Fitted Organic Jersey Crib Sheet',
      'Soothing White Noise Night Lamp',
      'Handwoven Cotton Rope Storage Basket',
      'All-Around Breathable Mesh Crib Liner',
      'Quilted Playtime Floor Quilt',
      'Wooden Montessori Crib Mobile',
      'Waterproof Quilted Mattress Protector',
      'Warm Amber Nursery Touch Lamp',
      'Lightweight Dohar Summer Blanket',
      'Ergonomic Head-Shaping Muslin Pillow',
      'Foldable Travel Bassinet Nest',
      'Soft Linen Canopy Mosquito Net',
      'Room Humidity & Temp Monitor',
      'Reversible Organic Play Mat',
      'Keepsake Milestone Blanket Set',
    ],
  },
  toys: {
    tint: 'bg-blush',
    items: [
      'Beechwood & Silicone Bunny Teether',
      'Crinkle Organic Cotton Sensory Book',
      'Natural Rubber Giraffe Teething Toy',
      'Montessori Wooden Rolling Rattle',
      'High-Contrast Black & White Flashcards',
      'Plush Organic Lamb Lovey Comforter',
      'Soft Silicone Stacking Rainbow Cups',
      'Sensory Silicone Pull-String Toy',
      'Smooth Wooden Bead Maze Roller',
      'Musical Star Crib Pull-Down Toy',
      'BPA-Free Textured Sensory Balls (4 Pack)',
      'Washable Cloth Peek-a-Boo Cube',
      'Beechwood Grasping Ring with Bell',
      'Tummy-Time Foldout Mirror Book',
      'Floating Bath Duck & Boat Trio',
      'Soft Knitted Fox Plush Toy',
      'Montessori Object Permanence Box',
    ],
  },
};

const TEST_CUSTOMERS = [
  { name: 'Ishita Verma', email: 'ishita.verma@example.com', phone: '+91 98110 22001', address: 'B-42, Greater Kailash I, New Delhi 110048' },
  { name: 'Kabir Malhotra', email: 'kabir.malhotra@example.com', phone: '+91 98201 33002', address: '702 Sea Breeze, Bandra West, Mumbai 400050' },
  { name: 'Nisha Patel', email: 'nisha.patel@example.com', phone: '+91 98980 44003', address: '14 Gulmohar Park, Satellite, Ahmedabad 380015' },
  { name: 'Dev Kapoor', email: 'dev.kapoor@example.com', phone: '+91 98180 55004', address: '210 DLF Phase 4, Gurugram 122009' },
  { name: 'Tara Nair', email: 'tara.nair@example.com', phone: '+91 98450 66005', address: '3rd Cross, Indiranagar, Bengaluru 560038' },
  { name: 'Aditya Joshi', email: 'aditya.joshi@example.com', phone: '+91 98220 77006', address: '18 Prabhat Road, Deccan Gymkhana, Pune 411004' },
  { name: 'Riya Chatterjee', email: 'riya.chatterjee@example.com', phone: '+91 98300 88007', address: '91 Ballygunge Circular Rd, Kolkata 700019' },
  { name: 'Manish Gupta', email: 'manish.gupta@example.com', phone: '+91 98290 99008', address: 'C-19 Malviya Nagar, Jaipur 302017' },
  { name: 'Sneha Desai', email: 'sneha.desai@example.com', phone: '+91 98490 11009', address: 'Plot 55 Jubilee Hills, Hyderabad 500033' },
  { name: 'Varun Khanna', email: 'varun.khanna@example.com', phone: '+91 98140 12010', address: 'Sector 9-C, Chandigarh 160009' },
];

function buildProducts(now) {
  const products = [];
  let skuNum = 301;

  for (const [categorySlug, config] of Object.entries(CATEGORY_CATALOG)) {
    config.items.forEach((name, idx) => {
      const sku = `ADV-${skuNum++}`;
      const ageGroup = AGE_GROUPS[(idx + skuNum) % AGE_GROUPS.length];
      const basePrice = 249 + ((idx * 130 + skuNum * 17) % 1650);
      const price = Math.round(basePrice / 10) * 10 - 1; // e.g. 499, 649, 1299
      const discountPct = 15 + ((idx * 5) % 25);
      const mrp = Math.round((price / (1 - discountPct / 100)) / 10) * 10 - 1;

      // Include realistic stock states for testing: out-of-stock, low-stock, and healthy stock
      let stock;
      if (idx === 15) {
        stock = 0; // out of stock test item in every category
      } else if (idx === 13 || idx === 14) {
        stock = (idx % 4) + 2; // low stock (2..5) -> triggers "Only X left" badge
      } else {
        stock = 14 + ((idx * 7 + skuNum) % 65);
      }

      const imgs = CATEGORY_IMAGES[categorySlug];
      const primaryImg = imgs[idx % imgs.length];
      const secondaryImg = imgs[(idx + 1) % imgs.length];
      const images = idx % 3 === 0 ? [primaryImg, secondaryImg] : [primaryImg];

      products.push({
        sku,
        name,
        category_slug: categorySlug,
        age_group: ageGroup,
        description: `Crafted with baby-safe materials for ${ageGroup.toLowerCase()}. Dermatologist-tested, ultra-gentle ${name.toLowerCase()} designed for everyday parent peace of mind.`,
        price,
        mrp: Math.max(mrp, price + 50),
        stock,
        tint: config.tint,
        image_url: primaryImg,
        images,
        rating: Number((4.4 + ((idx * 3) % 7) * 0.1).toFixed(1)),
        reviews_count: 18 + ((idx * 29 + skuNum * 3) % 480),
        created_at: now,
        updated_at: now,
      });
    });
  }

  return products;
}

async function seedTestData() {
  const {
    users,
    products,
    orders,
    newsletterSubscribers,
    contactMessages,
    offers,
    testimonials,
  } = await getCollections();

  const now = new Date();
  const passwordHash = await bcrypt.hash('Test@1234', 10);

  // 1. Upsert 10 test customers
  let customersUpserted = 0;
  for (const c of TEST_CUSTOMERS) {
    const res = await users.updateOne(
      { email: c.email },
      {
        $setOnInsert: {
          name: c.name,
          email: c.email,
          password_hash: passwordHash,
          google_id: null,
          avatar_url: null,
          auth_provider: 'local',
          phone_encrypted: encrypt(c.phone),
          address_encrypted: encrypt(c.address),
          role: 'customer',
          cart: [],
          wishlist: [],
          created_at: now,
          updated_at: now,
        },
      },
      { upsert: true }
    );
    if (res.upsertedCount > 0) customersUpserted++;
  }

  // 2. Upsert 102 test products (17 per category x 6 categories)
  const productDocs = buildProducts(now);
  let productsUpserted = 0;
  for (const p of productDocs) {
    const res = await products.updateOne(
      { sku: p.sku },
      { $setOnInsert: p },
      { upsert: true }
    );
    if (res.upsertedCount > 0) productsUpserted++;
  }

  // Fetch inserted customers & products for relational test data (carts, wishlists, orders)
  const customerRows = await users
    .find({ email: { $in: TEST_CUSTOMERS.map((c) => c.email) } })
    .toArray();
  const seededProducts = await products
    .find({ sku: { $in: productDocs.map((p) => p.sku) } })
    .toArray();

  // Populate saved cart & wishlist on first 3 test customers so account sync testing works immediately
  for (let i = 0; i < Math.min(3, customerRows.length); i++) {
    const cust = customerRows[i];
    if ((!cust.cart || cust.cart.length === 0) && seededProducts.length >= 6) {
      const p1 = seededProducts[i * 3];
      const p2 = seededProducts[i * 3 + 1];
      const p3 = seededProducts[i * 3 + 2];
      await users.updateOne(
        { _id: cust._id },
        {
          $set: {
            cart: [
              { productId: p1._id.toHexString(), qty: 1 },
              { productId: p2._id.toHexString(), qty: 2 },
            ],
            wishlist: [p2._id.toHexString(), p3._id.toHexString()],
            updated_at: new Date(),
          },
        }
      );
    }
  }

  // 3. Upsert 15 test orders covering all 5 statuses + coupons + shipping tiers
  const ORDER_STATUSES = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];
  const COUPONS = [null, 'ADI10', 'NEWBORN25', 'BATH20', 'SLEEP15'];
  let ordersUpserted = 0;

  for (let i = 0; i < 15; i++) {
    const orderNumber = `ORD-${9101 + i}`;
    const cust = customerRows[i % customerRows.length];
    const custMeta = TEST_CUSTOMERS[i % TEST_CUSTOMERS.length];

    const itemA = seededProducts[(i * 5) % seededProducts.length];
    const itemB = seededProducts[(i * 5 + 7) % seededProducts.length];
    const qtyA = (i % 3) + 1;
    const qtyB = i % 2 === 0 ? 1 : 2;

    const items = [
      {
        product_id: itemA._id,
        name: itemA.name,
        quantity: qtyA,
        unit_price: Number(itemA.price),
      },
      {
        product_id: itemB._id,
        name: itemB.name,
        quantity: qtyB,
        unit_price: Number(itemB.price),
      },
    ];

    const subtotal = items.reduce((sum, it) => sum + it.quantity * it.unit_price, 0);
    const couponCode = COUPONS[i % COUPONS.length];
    const discountPct =
      couponCode === 'NEWBORN25' ? 25 : couponCode === 'BATH20' ? 20 : couponCode === 'SLEEP15' ? 15 : couponCode === 'ADI10' ? 10 : 0;
    const discountAmount = Math.round((subtotal * discountPct) / 100);
    const discountedSubtotal = Math.max(0, subtotal - discountAmount);
    const shippingFee = discountedSubtotal >= 999 ? 0 : 79;
    const total = discountedSubtotal + shippingFee;

    const res = await orders.updateOne(
      { order_number: orderNumber },
      {
        $setOnInsert: {
          order_number: orderNumber,
          user_id: cust._id,
          shipping_address_encrypted: encrypt(custMeta.address),
          phone_encrypted: encrypt(custMeta.phone),
          subtotal,
          discount_amount: discountAmount,
          coupon_code: couponCode,
          shipping_fee: shippingFee,
          total,
          status: ORDER_STATUSES[i % ORDER_STATUSES.length],
          items,
          created_at: new Date(now.getTime() - i * 86400000),
          updated_at: now,
        },
      },
      { upsert: true }
    );
    if (res.upsertedCount > 0) ordersUpserted++;
  }

  // 4. Upsert 10 newsletter subscribers
  const SUBSCRIBER_EMAILS = [
    ...TEST_CUSTOMERS.slice(0, 8).map((c) => c.email),
    'parent.club1@example.com',
    'parent.club2@example.com',
  ];
  let subscribersUpserted = 0;
  for (const email of SUBSCRIBER_EMAILS) {
    const res = await newsletterSubscribers.updateOne(
      { email },
      { $setOnInsert: { email, subscribed_at: now } },
      { upsert: true }
    );
    if (res.upsertedCount > 0) subscribersUpserted++;
  }

  // 5. Insert contact messages (idempotent by subject+email)
  const CONTACT_SAMPLES = [
    {
      name: 'Ishita Verma',
      email: 'ishita.verma@example.com',
      phone: '+91 98110 22001',
      subject: '[TEST] Bulk baby shower gifting inquiry',
      message: 'Looking for 25 curated newborn gift hampers for next month. Please share bulk pricing.',
      status: 'New',
    },
    {
      name: 'Kabir Malhotra',
      email: 'kabir.malhotra@example.com',
      phone: '+91 98201 33002',
      subject: '[TEST] Size exchange for romper order ORD-9102',
      message: 'Need to exchange 0-3M romper for 3-6M size. Can pickup be arranged?',
      status: 'Replied',
    },
    {
      name: 'Tara Nair',
      email: 'tara.nair@example.com',
      phone: '+91 98450 66005',
      subject: '[TEST] Express delivery to Bengaluru',
      message: 'Do you support same-day or next-day delivery for Indiranagar pin code 560038?',
      status: 'Closed',
    },
    {
      name: 'Nisha Patel',
      email: 'nisha.patel@example.com',
      phone: '+91 98980 44003',
      subject: '[TEST] Ingredient check on oat baby wash',
      message: 'Is the Tear-Free Oat & Chamomile Wash completely sulfate and paraben free?',
      status: 'New',
    },
    {
      name: 'Aditya Joshi',
      email: 'aditya.joshi@example.com',
      phone: '+91 98220 77006',
      subject: '[TEST] GST invoice request',
      message: 'Please send a GST invoice copy for order ORD-9106.',
      status: 'Replied',
    },
    {
      name: 'Riya Chatterjee',
      email: 'riya.chatterjee@example.com',
      phone: '+91 98300 88007',
      subject: '[TEST] Restock alert for wooden rattle',
      message: 'When will the out-of-stock sensory toys be back in stock?',
      status: 'New',
    },
  ];

  let contactsInserted = 0;
  for (const msg of CONTACT_SAMPLES) {
    const res = await contactMessages.updateOne(
      { email: msg.email, subject: msg.subject },
      {
        $setOnInsert: {
          name: msg.name,
          email: msg.email,
          phone_encrypted: encrypt(msg.phone),
          subject: msg.subject,
          message: msg.message,
          status: msg.status,
          created_at: now,
        },
      },
      { upsert: true }
    );
    if (res.upsertedCount > 0) contactsInserted++;
  }

  // 6. Upsert extra edge-case offers (active + inactive)
  const EXTRA_OFFERS = [
    {
      badge: 'Mega Test Deal',
      code: 'BABY50',
      title: 'Flat 50% Off on Storewide Essentials',
      description: 'Active high-discount coupon for checkout and total calculation testing.',
      discount_percent: 50,
      is_active: true,
    },
    {
      badge: 'Expired Test',
      code: 'EXPIRED20',
      title: 'Expired 20% Off Coupon (Inactive)',
      description: 'Inactive offer to verify invalid/expired coupon handling during checkout.',
      discount_percent: 20,
      is_active: false,
    },
  ];
  let offersUpserted = 0;
  for (const off of EXTRA_OFFERS) {
    const res = await offers.updateOne(
      { code: off.code },
      { $setOnInsert: { ...off, created_at: now, updated_at: now } },
      { upsert: true }
    );
    if (res.upsertedCount > 0) offersUpserted++;
  }

  // 7. Upsert parent testimonials
  const TESTIMONIAL_SAMPLES = [
    {
      author_name: 'Ishita V.',
      initials: 'IV',
      rating: 5,
      quote: 'The organic muslin swaddles stay unbelievably soft even after 20+ washes. My newborn sleeps so peacefully in them!',
    },
    {
      author_name: 'Kabir M.',
      initials: 'KM',
      rating: 5,
      quote: 'Fast delivery to Mumbai and thoughtful packaging. The bamboo hooded towel and wooden teether are daily staples now.',
    },
    {
      author_name: 'Tara N.',
      initials: 'TN',
      rating: 5,
      quote: 'Finally a baby store that balances gentle dermatologist-safe materials with sensible pricing.',
    },
    {
      author_name: 'Aditya J.',
      initials: 'AJ',
      rating: 4,
      quote: 'Great silicone feeding set—zero spills and super easy to sterilize. Customer support was quick with size advice too.',
    },
    {
      author_name: 'Sneha D.',
      initials: 'SD',
      rating: 5,
      quote: 'Bought the Newborn Essentials Kit for my sister’s baby shower. Everyone loved the keepsake box quality.',
    },
  ];
  let testimonialsInserted = 0;
  for (const t of TESTIMONIAL_SAMPLES) {
    const res = await testimonials.updateOne(
      { author_name: t.author_name, quote: t.quote },
      { $setOnInsert: { ...t, created_at: now } },
      { upsert: true }
    );
    if (res.upsertedCount > 0) testimonialsInserted++;
  }

  const counts = {
    totalUsers: await users.countDocuments(),
    totalProducts: await products.countDocuments(),
    totalOrders: await orders.countDocuments(),
    totalSubscribers: await newsletterSubscribers.countDocuments(),
    totalContacts: await contactMessages.countDocuments(),
    totalOffers: await offers.countDocuments(),
    totalTestimonials: await testimonials.countDocuments(),
  };

  console.log('Seeded test data summary:', {
    inserted: {
      customers: customersUpserted,
      products: productsUpserted,
      orders: ordersUpserted,
      subscribers: subscribersUpserted,
      contacts: contactsInserted,
      offers: offersUpserted,
      testimonials: testimonialsInserted,
    },
    totals: counts,
  });
}

seedTestData()
  .catch((err) => {
    console.error('Failed to seed test data:', err);
    process.exitCode = 1;
  })
  .finally(() => closeDb());
