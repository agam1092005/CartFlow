// CartFlow — 3 preset voice flows for testers without a mic
// Each preset simulates a realistic Hinglish grocery list
// and maps directly to parsed SKU items used in the split-cart demo.

export const PRESETS = [
  {
    id: 'hostel-snacks',
    label: '🏠 Hostel Snacks',
    description: 'Quick hostel top-up',
    transcript:
      'Do packet Maggi, Lays classic, Parle-G biscuit, Frooti do bottle, aur ek Cornflakes',
    items: [
      { skuId: 'maggi-2pk',       name: 'Maggi Noodles',       qty: 2, unit: '2-pack',  pricePreference: 'default',  confidence: 97 },
      { skuId: 'lays-classic-73g',name: "Lay's Classic Chips", qty: 1, unit: '73g',     pricePreference: 'default',  confidence: 95 },
      { skuId: 'parle-g-400g',    name: 'Parle-G Biscuits',    qty: 1, unit: '400g',    pricePreference: 'default',  confidence: 96 },
      { skuId: 'frooti-200ml',    name: 'Frooti Mango Drink',  qty: 2, unit: '200ml',   pricePreference: 'default',  confidence: 94 },
      { skuId: 'cornflakes-300g', name: 'Cornflakes',          qty: 1, unit: '300g',    pricePreference: 'default',  confidence: 92 },
    ],
  },
  {
    id: 'weekly-restock',
    label: '🛒 Weekly Restock',
    description: 'Full weekly groceries',
    transcript:
      'Do packet Amul Gold 1 litre, barah ande, multigrain bread, atta 5 kilo, aloo aur pyaaz ek kilo, Maggi 4-pack, aur sasta peanut butter',
    items: [
      { skuId: 'amul-gold-1l',          name: 'Amul Gold Milk',       qty: 2, unit: '1L',       pricePreference: 'default',  confidence: 98 },
      { skuId: 'eggs-12',               name: 'Eggs',                  qty: 1, unit: '12-pack',  pricePreference: 'default',  confidence: 97 },
      { skuId: 'multigrain-bread-400g', name: 'Multigrain Bread',      qty: 1, unit: '400g',     pricePreference: 'default',  confidence: 96 },
      { skuId: 'atta-5kg',              name: 'Wheat Flour (Atta)',    qty: 1, unit: '5kg',      pricePreference: 'default',  confidence: 97 },
      { skuId: 'potato-1kg',            name: 'Potato',                qty: 1, unit: '1kg',      pricePreference: 'default',  confidence: 96 },
      { skuId: 'onion-1kg',             name: 'Onion',                 qty: 1, unit: '1kg',      pricePreference: 'default',  confidence: 95 },
      { skuId: 'maggi-4pk',             name: 'Maggi Noodles',         qty: 1, unit: '4-pack',   pricePreference: 'default',  confidence: 97 },
      { skuId: 'peanut-butter-alpino',  name: 'Peanut Butter (Cheapest)', qty: 1, unit: '250g', pricePreference: 'cheapest', confidence: 82,
        needsDisambiguation: false,
      },
    ],
  },
  {
    id: 'morning-kitchen',
    label: '☀️ Morning Kitchen',
    description: 'Fridge morning essentials',
    transcript:
      'Doodh ek litre, bread, chhe ande, dahi, chai patti, aur char nimbu',
    items: [
      { skuId: 'amul-gold-1l',  name: 'Amul Gold Milk', qty: 1, unit: '1L',      pricePreference: 'default', confidence: 97 },
      { skuId: 'white-bread-400g', name: 'Bread',        qty: 1, unit: '400g',    pricePreference: 'default', confidence: 93 },
      { skuId: 'eggs-6',        name: 'Eggs',            qty: 1, unit: '6-pack',  pricePreference: 'default', confidence: 96 },
      { skuId: 'curd-400g',     name: 'Curd / Dahi',    qty: 1, unit: '400g',    pricePreference: 'default', confidence: 97 },
      { skuId: 'tata-tea-100g', name: 'Tata Tea',        qty: 1, unit: '100g',    pricePreference: 'default', confidence: 95 },
      { skuId: 'lemon-4pk',     name: 'Lemon / Nimbu',  qty: 1, unit: '4-pack',  pricePreference: 'default', confidence: 94 },
    ],
  },
];

export function getPresetById(id) {
  return PRESETS.find(p => p.id === id) || null;
}
