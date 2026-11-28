// CartFlow — Mock catalog: 40 Indian grocery SKUs
// Each SKU has realistic prices (₹) across all 5 quick-commerce platforms,
// out-of-stock flags, and an aliases array used by the Hinglish NLP parser.

/** @type {Record<string, { freeDelivery: number, smallCartFee: number, handling: number, deliveryFee: number, eta: [number,number], color: string, bgColor: string, textColor: string }>} */
export const PLATFORM_RULES = {
  blinkit: {
    name: 'Blinkit',
    freeDelivery:  99,
    smallCartFee:  20,
    handling:       4,
    deliveryFee:   25,   // charged only below threshold (smallCartFee)
    eta:          [8, 12],
    color:   '#facc15',
    bgColor: '#fefce8',
    textColor: '#713f12',
    logo: '🟡',
  },
  zepto: {
    name: 'Zepto',
    freeDelivery:  99,
    smallCartFee:  25,
    handling:       5,
    deliveryFee:   30,
    eta:          [10, 15],
    color:   '#a855f7',
    bgColor: '#faf5ff',
    textColor: '#581c87',
    logo: '🟣',
  },
  instamart: {
    name: 'Swiggy Instamart',
    freeDelivery: 149,
    smallCartFee:  20,
    handling:       6,
    deliveryFee:   35,
    eta:          [12, 18],
    color:   '#f97316',
    bgColor: '#fff7ed',
    textColor: '#7c2d12',
    logo: '🟠',
  },
  bigbasket: {
    name: 'BigBasket Now',
    freeDelivery: 149,
    smallCartFee:  15,
    handling:       0,
    deliveryFee:   20,
    eta:          [15, 25],
    color:   '#16a34a',
    bgColor: '#f0fdf4',
    textColor: '#14532d',
    logo: '🟢',
  },
  flipkart: {
    name: 'Flipkart Minutes',
    freeDelivery:  99,
    smallCartFee:  19,
    handling:       0,
    deliveryFee:   25,
    eta:          [10, 16],
    color:   '#2563eb',
    bgColor: '#eff6ff',
    textColor: '#1e3a8a',
    logo: '🔵',
  },
};

export const PLATFORMS = Object.keys(PLATFORM_RULES);

/**
 * Compute exact landed cost for a sub-cart on a single platform.
 * @param {number} itemsTotal  sum of item prices (before fees)
 * @param {string} platform
 * @returns {{ itemsTotal, handling, smallCart, total }}
 */
export function computeLandedCost(itemsTotal, platform) {
  const r = PLATFORM_RULES[platform];
  const handling  = r.handling;
  const smallCart = itemsTotal < r.freeDelivery ? r.smallCartFee : 0;
  return {
    itemsTotal,
    handling,
    smallCart,
    total: itemsTotal + handling + smallCart,
  };
}

/** Seed catalog — 40 Indian grocery SKUs */
const CATALOG = [
  /* ── DAIRY ─────────────────────────────────────────────────────── */
  {
    id: 'amul-gold-500ml',
    name: 'Amul Gold Full Cream Milk',
    displayName: 'Amul Gold Milk',
    unit: '500ml',
    category: 'dairy',
    emoji: '🥛',
    defaultQty: 1,
    aliases: [
      'amul gold', 'amul gold milk', 'full cream milk', 'gold milk',
      'amul milk 500', 'amul doodh', 'gold doodh',
    ],
    prices:  { blinkit: 32,  zepto: 32,  instamart: 34,  bigbasket: 31,  flipkart: 33  },
    stock:   { blinkit: true, zepto: true, instamart: true, bigbasket: true, flipkart: true },
  },
  {
    id: 'amul-gold-1l',
    name: 'Amul Gold Full Cream Milk',
    displayName: 'Amul Gold Milk',
    unit: '1L',
    category: 'dairy',
    emoji: '🥛',
    defaultQty: 1,
    aliases: [
      'amul gold 1 litre', 'amul gold 1l', 'milk 1 litre', 'doodh 1 liter',
      'amul 1l', 'amul milk 1 litre', 'full cream milk 1l',
    ],
    prices:  { blinkit: 62,  zepto: 62,  instamart: 65,  bigbasket: 60,  flipkart: 63  },
    stock:   { blinkit: true, zepto: true, instamart: true, bigbasket: true, flipkart: true },
  },
  {
    id: 'amul-butter-100g',
    name: 'Amul Butter',
    displayName: 'Amul Butter',
    unit: '100g',
    category: 'dairy',
    emoji: '🧈',
    defaultQty: 1,
    aliases: [
      'amul butter', 'butter 100g', 'makkhan', 'makhan amul',
      'butter small', 'amul makkhan',
    ],
    prices:  { blinkit: 56,  zepto: 56,  instamart: 58,  bigbasket: 55,  flipkart: 57  },
    stock:   { blinkit: true, zepto: true, instamart: true, bigbasket: true, flipkart: true },
  },
  {
    id: 'amul-butter-500g',
    name: 'Amul Butter',
    displayName: 'Amul Butter',
    unit: '500g',
    category: 'dairy',
    emoji: '🧈',
    defaultQty: 1,
    aliases: [
      'amul butter 500', 'butter 500g', 'butter big', 'amul makkhan 500',
    ],
    prices:  { blinkit: 268, zepto: 268, instamart: 272, bigbasket: 265, flipkart: 270 },
    stock:   { blinkit: true, zepto: true, instamart: true, bigbasket: true, flipkart: true },
  },
  {
    id: 'curd-400g',
    name: 'Mother Dairy Curd',
    displayName: 'Curd / Dahi',
    unit: '400g',
    category: 'dairy',
    emoji: '🫙',
    defaultQty: 1,
    aliases: [
      'dahi', 'curd', 'yogurt', 'mother dairy curd', 'doi',
      'dahi 400', 'plain curd',
    ],
    prices:  { blinkit: 42,  zepto: 40,  instamart: 45,  bigbasket: 38,  flipkart: 43  },
    stock:   { blinkit: true, zepto: true, instamart: true, bigbasket: true, flipkart: true },
  },
  {
    id: 'paneer-200g',
    name: 'Amul Paneer',
    displayName: 'Paneer',
    unit: '200g',
    category: 'dairy',
    emoji: '🧀',
    defaultQty: 1,
    aliases: [
      'paneer', 'amul paneer', 'cottage cheese', 'paneer 200',
    ],
    prices:  { blinkit: 85,  zepto: 88,  instamart: 90,  bigbasket: 82,  flipkart: 87  },
    stock:   { blinkit: true, zepto: true, instamart: true, bigbasket: true, flipkart: true },
  },
  /* ── EGGS & BREAD ───────────────────────────────────────────────── */
  {
    id: 'eggs-6',
    name: 'Farm Fresh Eggs',
    displayName: 'Eggs',
    unit: '6-pack',
    category: 'eggs',
    emoji: '🥚',
    defaultQty: 1,
    aliases: [
      'eggs 6', 'ande 6', '6 eggs', 'anda 6', 'half dozen eggs',
      'chhe ande', '6 anda',
    ],
    prices:  { blinkit: 68,  zepto: 70,  instamart: 72,  bigbasket: 66,  flipkart: 69  },
    stock:   { blinkit: true, zepto: true, instamart: true, bigbasket: true, flipkart: true },
  },
  {
    id: 'eggs-12',
    name: 'Farm Fresh Eggs',
    displayName: 'Eggs',
    unit: '12-pack',
    category: 'eggs',
    emoji: '🥚',
    defaultQty: 1,
    aliases: [
      'eggs', 'ande', 'anda', 'dozen eggs', '12 ande', 'barah ande',
      'ek dozen ande', 'dozen anda', '12 eggs', 'ek darzan ande',
    ],
    prices:  { blinkit: 134, zepto: 136, instamart: 140, bigbasket: 130, flipkart: 135 },
    stock:   { blinkit: true, zepto: true, instamart: true, bigbasket: true, flipkart: true },
  },
  {
    id: 'white-bread-400g',
    name: 'Modern White Bread',
    displayName: 'White Bread',
    unit: '400g',
    category: 'bakery',
    emoji: '🍞',
    defaultQty: 1,
    aliases: [
      'white bread', 'bread', 'double roti', 'safed bread', 'plain bread',
    ],
    prices:  { blinkit: 35,  zepto: 36,  instamart: 38,  bigbasket: 34,  flipkart: 37  },
    stock:   { blinkit: true, zepto: true, instamart: true, bigbasket: true, flipkart: true },
  },
  {
    id: 'brown-bread-400g',
    name: 'Britannia Brown Bread',
    displayName: 'Brown Bread',
    unit: '400g',
    category: 'bakery',
    emoji: '🍞',
    defaultQty: 1,
    aliases: [
      'brown bread', 'britannia brown', 'wheat bread', 'brown double roti',
    ],
    prices:  { blinkit: 45,  zepto: 46,  instamart: 48,  bigbasket: 44,  flipkart: 47  },
    stock:   { blinkit: true, zepto: true, instamart: true, bigbasket: true, flipkart: true },
  },
  {
    id: 'multigrain-bread-400g',
    name: 'Britannia Multigrain Bread',
    displayName: 'Multigrain Bread',
    unit: '400g',
    category: 'bakery',
    emoji: '🍞',
    defaultQty: 1,
    aliases: [
      'multigrain bread', 'multi grain bread', 'multigrain', 'healthy bread',
      'grain bread', 'multigrain double roti',
    ],
    prices:  { blinkit: 65,  zepto: 66,  instamart: 68,  bigbasket: 62,  flipkart: 67  },
    stock:   { blinkit: true, zepto: true, instamart: true, bigbasket: true, flipkart: true },
  },
  /* ── INSTANT NOODLES & SNACKS ───────────────────────────────────── */
  {
    id: 'maggi-4pk',
    name: 'Maggi 2-Minute Noodles',
    displayName: 'Maggi Noodles',
    unit: '4-pack (280g)',
    category: 'snacks',
    emoji: '🍜',
    defaultQty: 1,
    aliases: [
      'maggi 4', 'maggi 4 pack', 'maggi four pack', 'maggi noodles 4',
      'megi 4 pack', 'noodles 4 pack', 'maggi pack of 4',
    ],
    prices:  { blinkit: 72,  zepto: 74,  instamart: 76,  bigbasket: 70,  flipkart: 73  },
    stock:   { blinkit: true, zepto: true, instamart: true, bigbasket: true, flipkart: true },
  },
  {
    id: 'maggi-2pk',
    name: 'Maggi 2-Minute Noodles',
    displayName: 'Maggi Noodles',
    unit: '2-pack (140g)',
    category: 'snacks',
    emoji: '🍜',
    defaultQty: 1,
    aliases: [
      'maggi', 'maggi 2', 'maggi 2 pack', 'maggi small', 'noodles',
      'megi', 'maggi noodles', 'instant noodles',
    ],
    prices:  { blinkit: 38,  zepto: 39,  instamart: 40,  bigbasket: 37,  flipkart: 39  },
    stock:   { blinkit: true, zepto: true, instamart: true, bigbasket: true, flipkart: true },
  },
  {
    id: 'peanut-butter-sundrop',
    name: 'Sundrop Peanut Butter',
    displayName: 'Sundrop Peanut Butter',
    unit: '462g',
    category: 'spreads',
    emoji: '🥜',
    defaultQty: 1,
    aliases: [
      'sundrop peanut butter', 'peanut butter sundrop', 'peanut butter 462',
      'peanut butter big', 'pb sundrop',
    ],
    prices:  { blinkit: 198, zepto: 195, instamart: 205, bigbasket: 190, flipkart: 199 },
    stock:   { blinkit: true, zepto: true, instamart: true, bigbasket: true, flipkart: true },
  },
  {
    id: 'peanut-butter-alpino',
    name: 'Alpino Peanut Butter',
    displayName: 'Alpino Peanut Butter',
    unit: '250g',
    category: 'spreads',
    emoji: '🥜',
    defaultQty: 1,
    aliases: [
      'alpino peanut butter', 'peanut butter alpino', 'alpino pb',
      'peanut butter small', 'peanut butter 250', 'sasta peanut butter',
      'cheap peanut butter', 'budget peanut butter', 'peanut butter',
    ],
    prices:  { blinkit: 149, zepto: 145, instamart: 155, bigbasket: 140, flipkart: 0   },
    stock:   { blinkit: true, zepto: true, instamart: true, bigbasket: true, flipkart: false },
  },
  {
    id: 'lays-classic-73g',
    name: "Lay's Classic Salted",
    displayName: "Lay's Classic Chips",
    unit: '73g',
    category: 'snacks',
    emoji: '🥔',
    defaultQty: 1,
    aliases: [
      'lays', 'lays classic', 'chips', 'potato chips', 'lays chips',
      'lay chips', 'crisps',
    ],
    prices:  { blinkit: 20,  zepto: 20,  instamart: 20,  bigbasket: 18,  flipkart: 20  },
    stock:   { blinkit: true, zepto: true, instamart: true, bigbasket: true, flipkart: true },
  },
  {
    id: 'parle-g-400g',
    name: 'Parle-G Glucose Biscuits',
    displayName: 'Parle-G Biscuits',
    unit: '400g',
    category: 'snacks',
    emoji: '🍪',
    defaultQty: 1,
    aliases: [
      'parle g', 'parle-g', 'parle biscuit', 'glucose biscuit',
      'biscuit', 'biskut', 'parle',
    ],
    prices:  { blinkit: 35,  zepto: 34,  instamart: 36,  bigbasket: 32,  flipkart: 35  },
    stock:   { blinkit: true, zepto: true, instamart: true, bigbasket: true, flipkart: true },
  },
  {
    id: 'cornflakes-300g',
    name: "Kellogg's Cornflakes",
    displayName: 'Cornflakes',
    unit: '300g',
    category: 'breakfast',
    emoji: '🥣',
    defaultQty: 1,
    aliases: [
      'cornflakes', 'corn flakes', 'kelloggs', 'kelogs', 'breakfast cereal',
      'cereal',
    ],
    prices:  { blinkit: 115, zepto: 110, instamart: 120, bigbasket: 0,   flipkart: 118 },
    stock:   { blinkit: true, zepto: true, instamart: true, bigbasket: false, flipkart: true },
  },
  /* ── VEGETABLES ─────────────────────────────────────────────────── */
  {
    id: 'potato-1kg',
    name: 'Fresh Potatoes',
    displayName: 'Potato',
    unit: '1kg',
    category: 'vegetables',
    emoji: '🥔',
    defaultQty: 1,
    aliases: [
      'aloo', 'alu', 'aaloo', 'potato', 'potatoes', 'aloo 1kg',
    ],
    prices:  { blinkit: 32,  zepto: 30,  instamart: 35,  bigbasket: 28,  flipkart: 33  },
    stock:   { blinkit: true, zepto: true, instamart: true, bigbasket: true, flipkart: true },
  },
  {
    id: 'onion-1kg',
    name: 'Fresh Onions',
    displayName: 'Onion',
    unit: '1kg',
    category: 'vegetables',
    emoji: '🧅',
    defaultQty: 1,
    aliases: [
      'pyaaz', 'pyaz', 'kanda', 'dungri', 'onion', 'onions', 'pyaaz 1kg',
    ],
    prices:  { blinkit: 38,  zepto: 36,  instamart: 40,  bigbasket: 34,  flipkart: 39  },
    stock:   { blinkit: true, zepto: true, instamart: true, bigbasket: true, flipkart: true },
  },
  {
    id: 'tomato-500g',
    name: 'Fresh Tomatoes',
    displayName: 'Tomato',
    unit: '500g',
    category: 'vegetables',
    emoji: '🍅',
    defaultQty: 1,
    aliases: [
      'tamatar', 'tamaatar', 'tomato', 'tomatoes', 'tamatar 500',
    ],
    prices:  { blinkit: 25,  zepto: 24,  instamart: 27,  bigbasket: 22,  flipkart: 26  },
    stock:   { blinkit: true, zepto: true, instamart: true, bigbasket: true, flipkart: true },
  },
  {
    id: 'coriander-100g',
    name: 'Fresh Coriander',
    displayName: 'Coriander / Dhaniya',
    unit: '100g',
    category: 'vegetables',
    emoji: '🌿',
    defaultQty: 1,
    aliases: [
      'dhaniya', 'dhania', 'hara dhaniya', 'coriander', 'cilantro',
      'dhaniya patta', 'kothmir',
    ],
    prices:  { blinkit: 15,  zepto: 14,  instamart: 16,  bigbasket: 12,  flipkart: 15  },
    stock:   { blinkit: true, zepto: true, instamart: true, bigbasket: true, flipkart: true },
  },
  {
    id: 'green-chilli-100g',
    name: 'Fresh Green Chilli',
    displayName: 'Green Chilli',
    unit: '100g',
    category: 'vegetables',
    emoji: '🌶️',
    defaultQty: 1,
    aliases: [
      'hari mirch', 'mirchi', 'mirch', 'green chilli', 'green chili',
      'hari mirchi', 'chilli',
    ],
    prices:  { blinkit: 18,  zepto: 16,  instamart: 20,  bigbasket: 14,  flipkart: 19  },
    stock:   { blinkit: true, zepto: true, instamart: true, bigbasket: true, flipkart: true },
  },
  {
    id: 'ginger-100g',
    name: 'Fresh Ginger',
    displayName: 'Ginger / Adrak',
    unit: '100g',
    category: 'vegetables',
    emoji: '🫚',
    defaultQty: 1,
    aliases: [
      'adrak', 'ginger', 'adrak 100', 'ginger piece',
    ],
    prices:  { blinkit: 22,  zepto: 20,  instamart: 25,  bigbasket: 18,  flipkart: 23  },
    stock:   { blinkit: true, zepto: true, instamart: true, bigbasket: true, flipkart: true },
  },
  {
    id: 'garlic-100g',
    name: 'Fresh Garlic',
    displayName: 'Garlic / Lehsun',
    unit: '100g',
    category: 'vegetables',
    emoji: '🧄',
    defaultQty: 1,
    aliases: [
      'lehsun', 'lasun', 'garlic', 'lahasun', 'garlic 100',
    ],
    prices:  { blinkit: 28,  zepto: 26,  instamart: 30,  bigbasket: 24,  flipkart: 29  },
    stock:   { blinkit: true, zepto: true, instamart: true, bigbasket: true, flipkart: true },
  },
  /* ── FRUITS ─────────────────────────────────────────────────────── */
  {
    id: 'lemon-4pk',
    name: 'Fresh Lemon',
    displayName: 'Lemon / Nimbu',
    unit: '4-pack',
    category: 'fruits',
    emoji: '🍋',
    defaultQty: 1,
    aliases: [
      'nimbu', 'nimboo', 'lemon', 'nimbu 4', 'char nimbu', '4 lemon',
    ],
    prices:  { blinkit: 25,  zepto: 24,  instamart: 27,  bigbasket: 22,  flipkart: 26  },
    stock:   { blinkit: true, zepto: true, instamart: true, bigbasket: true, flipkart: true },
  },
  {
    id: 'banana-6pk',
    name: 'Cavendish Banana',
    displayName: 'Banana',
    unit: '6-pack (approx 500g)',
    category: 'fruits',
    emoji: '🍌',
    defaultQty: 1,
    aliases: [
      'kela', 'kele', 'banana', 'bananas', 'kela 6', 'chhe kele',
    ],
    prices:  { blinkit: 35,  zepto: 34,  instamart: 38,  bigbasket: 32,  flipkart: 36  },
    stock:   { blinkit: true, zepto: true, instamart: true, bigbasket: true, flipkart: true },
  },
  {
    id: 'apple-4pk',
    name: 'Shimla Apple',
    displayName: 'Apple',
    unit: '4-pack (approx 600g)',
    category: 'fruits',
    emoji: '🍎',
    defaultQty: 1,
    aliases: [
      'seb', 'saib', 'apple', 'apples', 'shimla apple', 'sev',
    ],
    prices:  { blinkit: 95,  zepto: 92,  instamart: 100, bigbasket: 88,  flipkart: 96  },
    stock:   { blinkit: true, zepto: true, instamart: true, bigbasket: true, flipkart: true },
  },
  /* ── STAPLES ─────────────────────────────────────────────────────── */
  {
    id: 'atta-5kg',
    name: 'Aashirvaad Whole Wheat Atta',
    displayName: 'Wheat Flour (Atta)',
    unit: '5kg',
    category: 'staples',
    emoji: '🌾',
    defaultQty: 1,
    aliases: [
      'atta', 'atta 5kg', 'gehun ka atta', 'wheat flour', 'flour',
      'aashirvaad atta', 'chakki atta',
    ],
    prices:  { blinkit: 220, zepto: 215, instamart: 225, bigbasket: 210, flipkart: 218 },
    stock:   { blinkit: true, zepto: true, instamart: true, bigbasket: true, flipkart: true },
  },
  {
    id: 'basmati-rice-1kg',
    name: 'Daawat Basmati Rice',
    displayName: 'Basmati Rice',
    unit: '1kg',
    category: 'staples',
    emoji: '🍚',
    defaultQty: 1,
    aliases: [
      'basmati rice', 'chawal', 'rice', 'basmati', 'daawat rice',
      'chawal 1kg',
    ],
    prices:  { blinkit: 85,  zepto: 82,  instamart: 90,  bigbasket: 80,  flipkart: 86  },
    stock:   { blinkit: true, zepto: true, instamart: true, bigbasket: true, flipkart: true },
  },
  {
    id: 'sugar-1kg',
    name: 'Refined Sugar',
    displayName: 'Sugar',
    unit: '1kg',
    category: 'staples',
    emoji: '🍬',
    defaultQty: 1,
    aliases: [
      'chini', 'shakkar', 'sugar', 'white sugar', 'cheeni',
    ],
    prices:  { blinkit: 42,  zepto: 40,  instamart: 45,  bigbasket: 38,  flipkart: 43  },
    stock:   { blinkit: true, zepto: true, instamart: true, bigbasket: true, flipkart: true },
  },
  {
    id: 'salt-1kg',
    name: 'Tata Rock Salt',
    displayName: 'Salt',
    unit: '1kg',
    category: 'staples',
    emoji: '🧂',
    defaultQty: 1,
    aliases: [
      'namak', 'noon', 'salt', 'tata salt', 'rock salt',
    ],
    prices:  { blinkit: 20,  zepto: 18,  instamart: 22,  bigbasket: 17,  flipkart: 21  },
    stock:   { blinkit: true, zepto: true, instamart: true, bigbasket: true, flipkart: true },
  },
  {
    id: 'sunflower-oil-1l',
    name: 'Fortune Sunflower Oil',
    displayName: 'Sunflower Oil',
    unit: '1L',
    category: 'staples',
    emoji: '🫙',
    defaultQty: 1,
    aliases: [
      'tel', 'cooking oil', 'sunflower oil', 'fortune oil', 'refined oil',
      'oil 1 litre', 'tel 1 liter',
    ],
    prices:  { blinkit: 148, zepto: 145, instamart: 155, bigbasket: 140, flipkart: 150 },
    stock:   { blinkit: true, zepto: true, instamart: true, bigbasket: true, flipkart: true },
  },
  /* ── BEVERAGES ───────────────────────────────────────────────────── */
  {
    id: 'tata-tea-100g',
    name: 'Tata Gold Tea',
    displayName: 'Tata Tea',
    unit: '100g',
    category: 'beverages',
    emoji: '🍵',
    defaultQty: 1,
    aliases: [
      'chai patti', 'tea', 'tata tea', 'tata gold tea', 'chai',
      'chai leaves', 'loose tea', 'kali chai',
    ],
    prices:  { blinkit: 68,  zepto: 65,  instamart: 72,  bigbasket: 62,  flipkart: 70  },
    stock:   { blinkit: true, zepto: true, instamart: true, bigbasket: true, flipkart: true },
  },
  {
    id: 'nescafe-50g',
    name: 'Nescafé Classic Coffee',
    displayName: 'Nescafé Coffee',
    unit: '50g',
    category: 'beverages',
    emoji: '☕',
    defaultQty: 1,
    aliases: [
      'nescafe', 'coffee', 'instant coffee', 'nescafe classic',
      'nescafe 50g', 'kala coffee',
    ],
    prices:  { blinkit: 165, zepto: 160, instamart: 170, bigbasket: 155, flipkart: 168 },
    stock:   { blinkit: true, zepto: true, instamart: true, bigbasket: true, flipkart: true },
  },
  {
    id: 'frooti-200ml',
    name: 'Frooti Mango Drink',
    displayName: 'Frooti',
    unit: '200ml',
    category: 'beverages',
    emoji: '🥭',
    defaultQty: 1,
    aliases: [
      'frooti', 'mango drink', 'mango juice', 'frooty',
    ],
    prices:  { blinkit: 15,  zepto: 15,  instamart: 16,  bigbasket: 14,  flipkart: 15  },
    stock:   { blinkit: true, zepto: true, instamart: true, bigbasket: true, flipkart: true },
  },
  /* ── PERSONAL CARE ───────────────────────────────────────────────── */
  {
    id: 'strawberry-yogurt-90g',
    name: 'Epigamia Strawberry Yogurt',
    displayName: 'Strawberry Yogurt',
    unit: '90g',
    category: 'dairy',
    emoji: '🍓',
    defaultQty: 1,
    aliases: [
      'strawberry yogurt', 'epigamia', 'flavored yogurt', 'fruit yogurt',
      'strawberry dahi',
    ],
    prices:  { blinkit: 25,  zepto: 24,  instamart: 28,  bigbasket: 22,  flipkart: 26  },
    stock:   { blinkit: true, zepto: true, instamart: true, bigbasket: true, flipkart: true },
  },
  {
    id: 'dettol-soap-75g',
    name: 'Dettol Original Soap',
    displayName: 'Dettol Soap',
    unit: '75g',
    category: 'personal-care',
    emoji: '🧼',
    defaultQty: 1,
    aliases: [
      'dettol soap', 'dettol', 'soap', 'antiseptic soap', 'sabun',
    ],
    prices:  { blinkit: 48,  zepto: 46,  instamart: 50,  bigbasket: 44,  flipkart: 49  },
    stock:   { blinkit: true, zepto: true, instamart: true, bigbasket: true, flipkart: true },
  },
  {
    id: 'dove-shampoo-180ml',
    name: 'Dove Smooth & Silky Shampoo',
    displayName: 'Dove Shampoo',
    unit: '180ml',
    category: 'personal-care',
    emoji: '🧴',
    defaultQty: 1,
    aliases: [
      'dove shampoo', 'shampoo', 'dove', 'hair shampoo',
    ],
    prices:  { blinkit: 185, zepto: 0,   instamart: 192, bigbasket: 175, flipkart: 188 },
    stock:   { blinkit: true, zepto: false, instamart: true, bigbasket: true, flipkart: true },
  },
  {
    id: 'colgate-150g',
    name: 'Colgate MaxFresh Toothpaste',
    displayName: 'Colgate Toothpaste',
    unit: '150g',
    category: 'personal-care',
    emoji: '🪥',
    defaultQty: 1,
    aliases: [
      'colgate', 'toothpaste', 'toothpaste 150', 'colgate maxfresh',
      'paste', 'manjan', 'tut brush wala paste',
    ],
    prices:  { blinkit: 78,  zepto: 75,  instamart: 82,  bigbasket: 72,  flipkart: 80  },
    stock:   { blinkit: true, zepto: true, instamart: true, bigbasket: true, flipkart: true },
  },
];

export default CATALOG;

/** Look up a SKU by ID */
export function getSkuById(id) {
  return CATALOG.find(s => s.id === id) || null;
}

/** Get all in-stock platforms for a SKU */
export function getAvailablePlatforms(skuId) {
  const sku = getSkuById(skuId);
  if (!sku) return [];
  return PLATFORMS.filter(p => sku.stock[p]);
}

/** Get cheapest available platform for a SKU */
export function getCheapestPlatform(skuId) {
  const sku = getSkuById(skuId);
  if (!sku) return null;
  const available = PLATFORMS.filter(p => sku.stock[p]);
  if (!available.length) return null;
  return available.reduce((best, p) =>
    sku.prices[p] < sku.prices[best] ? p : best, available[0]
  );
}
