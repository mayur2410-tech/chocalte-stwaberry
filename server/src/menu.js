// Single source of truth for prices. The server always uses these prices,
// never a price sent from the browser.
export const MENU = [
  {
    id: 'glass',
    title: 'Chocolate Strawberry Glass',
    image: '/img/glass.webp',
    color: 'sage',
    items: [
      { id: 'glass-milk', name: 'Milk Chocolate', price: 110 },
      { id: 'glass-dark', name: 'Dark Chocolate', price: 110 },
      { id: 'glass-white', name: 'White Chocolate', price: 110 },
      { id: 'glass-triple', name: 'Triple Chocolate', price: 120 },
    ],
  },
  {
    id: 'brownie',
    title: 'Chocolate Brownie Bowl',
    image: '/img/brownie.webp',
    color: 'butter',
    items: [
      { id: 'brownie-milk', name: 'Milk Chocolate', price: 180 },
      { id: 'brownie-dark', name: 'Dark Chocolate', price: 180 },
      { id: 'brownie-white', name: 'White Chocolate', price: 180 },
      { id: 'brownie-triple', name: 'Triple Chocolate', price: 200 },
    ],
  },
  {
    id: 'special',
    title: 'Must Try',
    image: '/img/strawberry-bowl.webp',
    color: 'rose',
    items: [
      {
        id: 'triple-strawberry-bowl',
        name: 'Triple Chocolate Strawberry Bowl',
        note: 'Fresh strawberries, fudgy brownies & three chocolates',
        price: 220,
      },
    ],
  },
];

export const ITEMS = Object.fromEntries(
  MENU.flatMap((c) => c.items.map((i) => [i.id, { ...i, category: c.title }]))
);
