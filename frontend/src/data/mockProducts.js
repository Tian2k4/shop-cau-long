// Dữ liệu mock của Gói 04, giữ schema để adapter API/mock dùng cùng một đầu vào.
// Ba mẫu có discount_price hợp lệ để kiểm tra badge và giá khuyến mãi trên UI.
export const mockCategories = [
  { id: 1, name: 'Vợt cầu lông', slug: 'vot-cau-long', supports_stringing: true },
  { id: 2, name: 'Giày cầu lông', slug: 'giay-cau-long', supports_stringing: false },
  { id: 3, name: 'Ống cầu lông', slug: 'ong-cau-long', supports_stringing: false },
  { id: 4, name: 'Cước đan vợt', slug: 'cuoc-dan-vot', supports_stringing: true },
  { id: 5, name: 'Phụ kiện', slug: 'phu-kien', supports_stringing: false },
];

export const mockProducts = [
  { id: 1, category_id: 1, name: 'Aero 88', slug: 'aero-88', price: 1890000, discount_price: 1690000, stock: 12, thumbnail_url: null, specs: { weight: '4U', balance: 'Hơi nặng đầu', stiffness: 'Trung bình', max_string_tension: '30 lbs' }, is_active: true },
  { id: 2, category_id: 1, name: 'Drive 70', slug: 'drive-70', price: 2650000, discount_price: null, stock: 5, thumbnail_url: null, specs: { weight: '3U', balance: 'Nặng đầu', stiffness: 'Cứng', max_string_tension: '32 lbs' }, is_active: true },
  { id: 3, category_id: 1, name: 'Blade Lite', slug: 'blade-lite', price: 1390000, discount_price: null, stock: 0, thumbnail_url: null, specs: { weight: '5U', balance: 'Nhẹ đầu', stiffness: 'Mềm', max_string_tension: '27 lbs' }, is_active: true },
  { id: 4, category_id: 1, name: 'Thunder Speed', slug: 'thunder-speed', price: 2150000, discount_price: 1950000, stock: 9, thumbnail_url: null, specs: { weight: '4U', balance: 'Cân bằng', stiffness: 'Trung bình', max_string_tension: '30 lbs' }, is_active: true },
  { id: 5, category_id: 1, name: 'Master 100', slug: 'master-100', price: 3200000, discount_price: null, stock: 4, thumbnail_url: null, specs: { weight: '3U', balance: 'Cân bằng', stiffness: 'Cứng', max_string_tension: '33 lbs' }, is_active: true },
  { id: 6, category_id: 1, name: 'Power Smash', slug: 'power-smash', price: 1750000, discount_price: null, stock: 16, thumbnail_url: null, specs: { weight: '4U', balance: 'Nặng đầu', stiffness: 'Cứng', max_string_tension: '31 lbs' }, is_active: true },
  { id: 7, category_id: 1, name: 'Control 66', slug: 'control-66', price: 980000, discount_price: 890000, stock: 20, thumbnail_url: null, specs: { weight: '5U', balance: 'Nhẹ đầu', stiffness: 'Mềm', max_string_tension: '26 lbs' }, is_active: true },
  { id: 8, category_id: 1, name: 'Elite Pro', slug: 'elite-pro', price: 2890000, discount_price: null, stock: 7, thumbnail_url: null, specs: { weight: '3U', balance: 'Nặng đầu', stiffness: 'Cứng', max_string_tension: '32 lbs' }, is_active: true },
  { id: 9, category_id: 2, name: 'Court Pro', slug: 'court-pro', price: 1450000, discount_price: null, stock: 8, thumbnail_url: null, specs: { upper: 'Mesh', sole: 'Cao su', fit: 'Thường' }, is_active: true },
  { id: 10, category_id: 2, name: 'Flex Court', slug: 'flex-court', price: 1190000, discount_price: null, stock: 7, thumbnail_url: null, specs: { upper: 'Tổng hợp', sole: 'Cao su', fit: 'Ôm chân' }, is_active: true },
  { id: 11, category_id: 2, name: 'Speed Court', slug: 'speed-court', price: 1680000, discount_price: 1890000, stock: 11, thumbnail_url: null, specs: { upper: 'Mesh', sole: 'Cao su', fit: 'Thường' }, is_active: true },
  { id: 12, category_id: 2, name: 'Attack Indoor', slug: 'attack-indoor', price: 1990000, discount_price: null, stock: 6, thumbnail_url: null, specs: { upper: 'Da tổng hợp', sole: 'Cao su', fit: 'Rộng' }, is_active: true },
  { id: 13, category_id: 3, name: 'Feather 12', slug: 'feather-12', price: 329000, discount_price: 390000, stock: 24, thumbnail_url: null, specs: { quantity: '12 quả', material: 'Lông vũ', level: 'Tập luyện' }, is_active: true },
  { id: 14, category_id: 3, name: 'Tournament Gold', slug: 'tournament-gold', price: 480000, discount_price: null, stock: 18, thumbnail_url: null, specs: { quantity: '12 quả', material: 'Lông vũ', level: 'Thi đấu' }, is_active: true },
  { id: 15, category_id: 3, name: 'Training White', slug: 'training-white', price: 220000, discount_price: null, stock: 30, thumbnail_url: null, specs: { quantity: '12 quả', material: 'Nhựa', level: 'Tập luyện' }, is_active: true },
  { id: 16, category_id: 3, name: 'Championship 76', slug: 'championship-76', price: 520000, discount_price: 580000, stock: 10, thumbnail_url: null, specs: { quantity: '12 quả', material: 'Lông vũ', level: 'Thi đấu' }, is_active: true },
  { id: 17, category_id: 4, name: 'Cước BG65', slug: 'cuoc-bg65', price: 150000, discount_price: null, stock: 32, thumbnail_url: null, specs: { diameter: '0.70 mm', gauge: 'High durability' }, is_active: true },
  { id: 18, category_id: 4, name: 'Cước Control 66', slug: 'cuoc-control-66', price: 180000, discount_price: null, stock: 28, thumbnail_url: null, specs: { diameter: '0.66 mm', gauge: 'Control' }, is_active: true },
  { id: 19, category_id: 4, name: 'Cước Aero 68', slug: 'cuoc-aero-68', price: 210000, discount_price: 240000, stock: 20, thumbnail_url: null, specs: { diameter: '0.68 mm', gauge: 'Power' }, is_active: true },
  { id: 20, category_id: 4, name: 'Cước Premium 62', slug: 'cuoc-premium-62', price: 260000, discount_price: null, stock: 14, thumbnail_url: null, specs: { diameter: '0.62 mm', gauge: 'Thin' }, is_active: true },
  { id: 21, category_id: 5, name: 'Túi vợt Sportline', slug: 'tui-vot-sportline', price: 690000, discount_price: 790000, stock: 14, thumbnail_url: null, specs: { capacity: '2 ngăn', size: 'Tùy chỉnh' }, is_active: true },
  { id: 22, category_id: 5, name: 'Băng quấn cán', slug: 'bang-quan-can', price: 45000, discount_price: null, stock: 40, thumbnail_url: null, specs: { length: '10 m', material: 'PU' }, is_active: true },
  { id: 23, category_id: 5, name: 'Quấn cán Pro', slug: 'quan-can-pro', price: 65000, discount_price: null, stock: 35, thumbnail_url: null, specs: { length: '12 m', material: 'PU' }, is_active: true },
  { id: 24, category_id: 5, name: 'Bình nước Smash', slug: 'binh-nuoc-smash', price: 120000, discount_price: null, stock: 22, thumbnail_url: null, specs: { capacity: '750 ml', material: 'Nhựa BPA free' }, is_active: true },
];
