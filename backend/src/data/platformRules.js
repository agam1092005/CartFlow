// CartFlow Backend — Platform fee rules (mirrors frontend/src/data/catalog.js)
module.exports = {
  blinkit: {
    name: 'Blinkit', logo: '🟡',
    freeDelivery: 99,  smallCartFee: 20, handling: 4,  deliveryFee: 25,
    eta: [8, 12],
    color: '#facc15', bgColor: '#fefce8', textColor: '#713f12',
  },
  zepto: {
    name: 'Zepto', logo: '🟣',
    freeDelivery: 99,  smallCartFee: 25, handling: 5,  deliveryFee: 30,
    eta: [10, 15],
    color: '#a855f7', bgColor: '#faf5ff', textColor: '#581c87',
  },
  instamart: {
    name: 'Swiggy Instamart', logo: '🟠',
    freeDelivery: 149, smallCartFee: 20, handling: 6,  deliveryFee: 35,
    eta: [12, 18],
    color: '#f97316', bgColor: '#fff7ed', textColor: '#7c2d12',
  },
  bigbasket: {
    name: 'BigBasket Now', logo: '🟢',
    freeDelivery: 149, smallCartFee: 15, handling: 0,  deliveryFee: 20,
    eta: [15, 25],
    color: '#16a34a', bgColor: '#f0fdf4', textColor: '#14532d',
  },
  flipkart: {
    name: 'Flipkart Minutes', logo: '🔵',
    freeDelivery: 99,  smallCartFee: 19, handling: 0,  deliveryFee: 25,
    eta: [10, 16],
    color: '#2563eb', bgColor: '#eff6ff', textColor: '#1e3a8a',
  },
};
