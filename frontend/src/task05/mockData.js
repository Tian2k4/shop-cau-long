const cartSeed = [
  {
    id: 'mock-cart-racket',
    productId: 'mock-racket-01',
    name: 'Vợt cầu lông Demo Pro',
    category: 'Vợt cầu lông',
    unitPrice: 890000,
    quantity: 1,
    availableQuantity: 4,
  },
  {
    id: 'mock-cart-shuttle',
    productId: 'mock-shuttle-01',
    name: 'Ống cầu Demo 12 quả',
    category: 'Ống cầu lông',
    unitPrice: 320000,
    quantity: 2,
    availableQuantity: 8,
  },
];

const orderSeed = [
  {
    id: 'DEMO-2026-001',
    status: 'pending_payment',
    createdAt: '2026-12-20T09:30:00+07:00',
    items: [
      {
        productId: 'mock-shoe-01',
        name: 'Giày cầu lông Demo Court',
        unitPrice: 1250000,
        quantity: 1,
      },
    ],
  },
];

export const formatMoney = value => `${new Intl.NumberFormat('vi-VN').format(value)} ₫`;

export const getItemsTotal = items => items.reduce(
  (total, item) => total + item.unitPrice * item.quantity,
  0,
);

export const createDemoCart = () => cartSeed.map(item => ({ ...item }));

export const addDemoCartItem = (items, product, quantity = 1) => {
  if (!Number.isInteger(product.stock) || product.stock < 1 || !Number.isInteger(quantity) || quantity < 1) {
    return items;
  }

  const existing = items.find(item => item.productId === product.id);
  if (existing) {
    if (existing.quantity >= product.stock) return items;
    return items.map(item => (
      item.productId === product.id
        ? {
          ...item,
          quantity: Math.min(product.stock, item.quantity + quantity),
          availableQuantity: product.stock,
        }
        : item
    ));
  }

  return [
    ...items,
    {
      id: `mock-cart-${product.id}`,
      productId: product.id,
      name: product.name,
      category: product.category,
      unitPrice: product.price,
      quantity: Math.min(product.stock, quantity),
      availableQuantity: product.stock,
    },
  ];
};

export const createDemoOrders = () => orderSeed.map(order => ({
  ...order,
  items: order.items.map(item => ({ ...item })),
}));

export const createDemoOrder = items => ({
  id: `DEMO-${Date.now()}`,
  status: 'pending_payment',
  createdAt: new Date().toISOString(),
  items: items.map(item => ({
    productId: item.productId,
    name: item.name,
    unitPrice: item.unitPrice,
    quantity: item.quantity,
  })),
  total: getItemsTotal(items),
});
