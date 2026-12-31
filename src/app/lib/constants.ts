export const APP_NAME = "Muvie Live";
// export const API_URL = "http://10.0.2.2:8000/api/v1";
export const API_URL = "http://127.0.0.1:8000/api/v1";
export const WEB_URL = "https://muvielive.com";

// const WS_BASE_URL = 'ws://10.0.2.2:8000/api/v1';
export const WS_BASE_URL = 'ws://127.0.0.1:8000/api/v1';
// const WS_BASE_URL = 'wss://api.muvielive.com/api/v1';

export const JUSTLISTED_HOURS = 10;

export const currencies = [
    { label: "US Dollar ($)", value: "USD", locale: "en-US" },
    { label: "NG Naira (₦)", value: "NGN", locale: "en-NG" },
    { label: "GB Pound (£)", value: "GBP", locale: "en-GB" },
    { label: "EU Euro (€)", value: "EUR", locale: "en-IE" },
    { label: "CN Yuan (¥)", value: "CNY", locale: "zh-CN" },
];

export const conditions = [
    { label: "New", value: "new", color: "green" },
    { label: "Used", value: "used", color: "red" },
    { label: "UK-Used", value: "uk-used", color: "orange" },
    { label: "Neatly-Used", value: "neatly-used", color: "yellow" },
    { label: "Refurbished", value: "refurbished", color: "blue" },
    { label: "Used-With Defect", value: "used-with-defect", color: "violet" },
    { label: "Scrap & Parts", value: "scrap", color: "purple" },
];

export const entities = [
    {label: "Marketplace", value: "market", color: "orange"},
    {label: "Errand", value: "errand", color: "blue"},
]

export const brands = [
  { label: 'Tecno', value: 'tecno', count: 120 },
  { label: 'Infinix', value: 'infinix', count: 115 },
  { label: 'Samsung', value: 'samsung', count: 145 },
  { label: 'Apple', value: 'apple', count: 95 },
  { label: 'Xiaomi', value: 'xiaomi', count: 110 },
  { label: 'Redmi', value: 'redmi', count: 85 },
  { label: 'Itel', value: 'itel', count: 90 },
  { label: 'Oppo', value: 'oppo', count: 75 },
  { label: 'Vivo', value: 'vivo', count: 65 },
  { label: 'Nokia', value: 'nokia', count: 50 },
  { label: 'Oraimo', value: 'oraimo', count: 130 },
  { label: 'Huawei', value: 'huawei', count: 60 },
  { label: 'Realme', value: 'realme', count: 55 },
  { label: 'Google', value: 'google', count: 40 },
  { label: 'OnePlus', value: 'oneplus', count: 35 },
  { label: 'Sony', value: 'sony', count: 45 },
  { label: 'HP', value: 'hp', count: 105 },
  { label: 'Dell', value: 'dell', count: 80 },
  { label: 'Lenovo', value: 'lenovo', count: 70 },
  { label: 'Asus', value: 'asus', count: 50 }
];

export const models = [
  // Tecno
  { label: 'Camon 30 Pro', value: 'camon-30-pro', count: 25, brand: 'Tecno' },
  { label: 'Camon 20 Premier', value: 'camon-20-premier', count: 18, brand: 'Tecno' },
  { label: 'Spark 20 Pro+', value: 'spark-20-pro-plus', count: 32, brand: 'Tecno' },
  { label: 'Spark 10C', value: 'spark-10c', count: 20, brand: 'Tecno' },
  { label: 'Phantom V Fold', value: 'phantom-v-fold', count: 10, brand: 'Tecno' },
  { label: 'Pova 6 Pro', value: 'pova-6-pro', count: 15, brand: 'Tecno' },

  // Infinix
  { label: 'Note 40 Pro', value: 'note-40-pro', count: 30, brand: 'Infinix' },
  { label: 'Hot 40i', value: 'hot-40i', count: 28, brand: 'Infinix' },
  { label: 'Zero 30 5G', value: 'zero-30-5g', count: 15, brand: 'Infinix' },
  { label: 'Smart 8', value: 'smart-8', count: 22, brand: 'Infinix' },
  { label: 'GT 20 Pro', value: 'gt-20-pro', count: 20, brand: 'Infinix' },

  // Samsung
  { label: 'Galaxy S24 Ultra', value: 'galaxy-s24-ultra', count: 40, brand: 'Samsung' },
  { label: 'Galaxy S24', value: 'galaxy-s24', count: 35, brand: 'Samsung' },
  { label: 'Galaxy A55', value: 'galaxy-a55', count: 30, brand: 'Samsung' },
  { label: 'Galaxy A15', value: 'galaxy-a15', count: 25, brand: 'Samsung' },
  { label: 'Galaxy Z Fold 5', value: 'galaxy-z-fold-5', count: 15, brand: 'Samsung' },

  // Apple
  { label: 'iPhone 15 Pro Max', value: 'iphone-15-pro-max', count: 35, brand: 'Apple' },
  { label: 'iPhone 14', value: 'iphone-14', count: 25, brand: 'Apple' },
  { label: 'iPhone 13', value: 'iphone-13', count: 20, brand: 'Apple' },
  { label: 'MacBook Air M2', value: 'macbook-air-m2', count: 10, brand: 'Apple' },
  { label: 'iPad Pro 11', value: 'ipad-pro-11', count: 5, brand: 'Apple' },

  // Xiaomi
  { label: 'Xiaomi 14 Ultra', value: 'xiaomi-14-ultra', count: 25, brand: 'Xiaomi' },
  { label: 'Xiaomi 13T Pro', value: 'xiaomi-13t-pro', count: 30, brand: 'Xiaomi' },
  { label: 'Poco X6 Pro', value: 'poco-x6-pro', count: 35, brand: 'Xiaomi' },
  { label: 'Poco F5', value: 'poco-f5', count: 20, brand: 'Xiaomi' },

  // Redmi
  { label: 'Redmi Note 13 Pro+', value: 'redmi-note-13-pro-plus', count: 35, brand: 'Redmi' },
  { label: 'Redmi Note 12', value: 'redmi-note-12', count: 25, brand: 'Redmi' },
  { label: 'Redmi 13C', value: 'redmi-13c', count: 15, brand: 'Redmi' },
  { label: 'Redmi A3', value: 'redmi-a3', count: 10, brand: 'Redmi' },

  // Itel
  { label: 'Itel S23+', value: 'itel-s23-plus', count: 30, brand: 'Itel' },
  { label: 'Itel P55 5G', value: 'itel-p55-5g', count: 25, brand: 'Itel' },
  { label: 'Itel A70', value: 'itel-a70', count: 20, brand: 'Itel' },
  { label: 'Itel RS4', value: 'itel-rs4', count: 15, brand: 'Itel' },

  // Oppo
  { label: 'Reno 11 Pro', value: 'reno-11-pro', count: 25, brand: 'Oppo' },
  { label: 'Find X7 Ultra', value: 'find-x7-ultra', count: 15, brand: 'Oppo' },
  { label: 'Oppo A78', value: 'oppo-a78', count: 20, brand: 'Oppo' },
  { label: 'Oppo A38', value: 'oppo-a38', count: 15, brand: 'Oppo' },

  // Vivo
  { label: 'Vivo V30 Pro', value: 'vivo-v30-pro', count: 25, brand: 'Vivo' },
  { label: 'Vivo X100 Pro', value: 'vivo-x100-pro', count: 15, brand: 'Vivo' },
  { label: 'Vivo Y27', value: 'vivo-y27', count: 15, brand: 'Vivo' },
  { label: 'Vivo Y17s', value: 'vivo-y17s', count: 10, brand: 'Vivo' },

  // Nokia
  { label: 'Nokia G42 5G', value: 'nokia-g42-5g', count: 15, brand: 'Nokia' },
  { label: 'Nokia C32', value: 'nokia-c32', count: 20, brand: 'Nokia' },
  { label: 'Nokia XR21', value: 'nokia-xr21', count: 8, brand: 'Nokia' },
  { label: 'Nokia 105', value: 'nokia-105', count: 7, brand: 'Nokia' },

  // Oraimo
  { label: 'FreePods 4', value: 'freepods-4', count: 40, brand: 'Oraimo' },
  { label: 'SpaceBox Pro', value: 'spacebox-pro', count: 25, brand: 'Oraimo' },
  { label: 'Watch 4 Plus', value: 'watch-4-plus', count: 30, brand: 'Oraimo' },
  { label: 'PowerBox 300', value: 'powerbox-300', count: 20, brand: 'Oraimo' },
  { label: 'BoomPop 2', value: 'boompop-2', count: 15, brand: 'Oraimo' },

  // Huawei
  { label: 'Pura 70 Ultra', value: 'pura-70-ultra', count: 20, brand: 'Huawei' },
  { label: 'Mate 60 Pro', value: 'mate-60-pro', count: 15, brand: 'Huawei' },
  { label: 'Nova 12s', value: 'nova-12s', count: 15, brand: 'Huawei' },
  { label: 'Watch GT 4', value: 'watch-gt-4', count: 10, brand: 'Huawei' },

  // Realme
  { label: 'Realme 12 Pro+', value: 'realme-12-pro-plus', count: 20, brand: 'Realme' },
  { label: 'Realme GT 6', value: 'realme-gt-6', count: 15, brand: 'Realme' },
  { label: 'Realme C67', value: 'realme-c67', count: 12, brand: 'Realme' },
  { label: 'Realme Narzo 70', value: 'realme-narzo-70', count: 8, brand: 'Realme' },

  // Google
  { label: 'Pixel 8 Pro', value: 'pixel-8-pro', count: 15, brand: 'Google' },
  { label: 'Pixel 8a', value: 'pixel-8a', count: 12, brand: 'Google' },
  { label: 'Pixel 7 Pro', value: 'pixel-7-pro', count: 8, brand: 'Google' },
  { label: 'Pixel Fold', value: 'pixel-fold', count: 5, brand: 'Google' },

  // OnePlus
  { label: 'OnePlus 12', value: 'oneplus-12', count: 15, brand: 'OnePlus' },
  { label: 'OnePlus 12R', value: 'oneplus-12r', count: 10, brand: 'OnePlus' },
  { label: 'OnePlus Nord 3', value: 'oneplus-nord-3', count: 6, brand: 'OnePlus' },
  { label: 'OnePlus Open', value: 'oneplus-open', count: 4, brand: 'OnePlus' },

  // Sony
  { label: 'Xperia 1 V', value: 'xperia-1-v', count: 10, brand: 'Sony' },
  { label: 'WH-1000XM5', value: 'wh-1000xm5', count: 15, brand: 'Sony' },
  { label: 'PlayStation 5', value: 'playstation-5', count: 12, brand: 'Sony' },
  { label: 'Alpha a7 IV', value: 'alpha-a7-iv', count: 8, brand: 'Sony' },

  // HP
  { label: 'Spectre x360 14', value: 'spectre-x360-14', count: 25, brand: 'HP' },
  { label: 'Envy x360 15', value: 'envy-x360-15', count: 30, brand: 'HP' },
  { label: 'Pavilion 15', value: 'pavilion-15', count: 25, brand: 'HP' },
  { label: 'EliteBook 840 G10', value: 'elitebook-840-g10', count: 15, brand: 'HP' },
  { label: 'Victus 16', value: 'victus-16', count: 10, brand: 'HP' },

  // Dell
  { label: 'XPS 13', value: 'xps-13', count: 25, brand: 'Dell' },
  { label: 'Inspiron 15', value: 'inspiron-15', count: 25, brand: 'Dell' },
  { label: 'Latitude 5440', value: 'latitude-5440', count: 20, brand: 'Dell' },
  { label: 'Alienware m16', value: 'alienware-m16', count: 10, brand: 'Dell' },

  // Lenovo
  { label: 'ThinkPad X1 Carbon', value: 'thinkpad-x1-carbon', count: 20, brand: 'Lenovo' },
  { label: 'IdeaPad Slim 5', value: 'ideapad-slim-5', count: 25, brand: 'Lenovo' },
  { label: 'Legion Pro 5', value: 'legion-pro-5', count: 15, brand: 'Lenovo' },
  { label: 'Yoga 7i', value: 'yoga-7i', count: 10, brand: 'Lenovo' },

  // Asus
  { label: 'ROG Zephyrus G14', value: 'rog-zephyrus-g14', count: 15, brand: 'Asus' },
  { label: 'Zenbook 14 OLED', value: 'zenbook-14-oled', count: 15, brand: 'Asus' },
  { label: 'VivoBook 15', value: 'vivobook-15', count: 12, brand: 'Asus' },
  { label: 'TUF Gaming A15', value: 'tuf-gaming-a15', count: 8, brand: 'Asus' }
];



