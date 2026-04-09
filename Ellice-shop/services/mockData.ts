export interface Product {
  id: string;
  name: string;
  brand: string;
  categoryId: string;
  unitId: string;
  unitValue?: string;
  purchasePrice: number;
  salePrice: number;
  stock: number;
  currency: string;
  barcode?: string;
  description?: string;
}

export interface Supplier {
  id: string;
  name: string;
  phone: string;
  address: string;
  balance: number;
  note?: string;
}

export interface Client {
  id: string;
  name: string;
  phone: string;
  address: string;
  balance: number;
  note?: string;
}

export type TransactionType =
  | "incoming_supplier"
  | "incoming_return"
  | "outgoing_sale"
  | "outgoing_return";
export type PaymentMethod = "cash" | "card" | "credit";

export interface TransactionItem {
  productId: string;
  productName: string;
  quantity: number;
  price: number;
}

export interface Transaction {
  id: string;
  type: TransactionType;
  date: string;
  counterpartyId: string;
  counterpartyName: string;
  items: TransactionItem[];
  total: number;
  currency: string;
  paymentMethod: PaymentMethod;
  note?: string;
}

export const initialProducts: Product[] = [
  {
    id: "1",
    name: "Шампунь восстанавливающий",
    brand: "Ellice Professional",
    categoryId: "shampoo",
    unitId: "ml",
    unitValue: "900",
    purchasePrice: 180000,
    salePrice: 250000,
    stock: 25,
    currency: "UZS",
  },
  {
    id: "2",
    name: "Кондиционер увлажняющий",
    brand: "Ellice Professional",
    categoryId: "conditioner",
    unitId: "ml",
    unitValue: "500",
    purchasePrice: 85000,
    salePrice: 120000,
    stock: 40,
    currency: "UZS",
  },
  {
    id: "3",
    name: "Маска питательная AAA",
    brand: "Kaaral",
    categoryId: "mask",
    unitId: "ml",
    unitValue: "500",
    purchasePrice: 320000,
    salePrice: 450000,
    stock: 15,
    currency: "UZS",
  },
  {
    id: "4",
    name: "Масло аргановое",
    brand: "Farma Vita",
    categoryId: "oil",
    unitId: "ml",
    unitValue: "100",
    purchasePrice: 95000,
    salePrice: 145000,
    stock: 30,
    currency: "UZS",
  },
  {
    id: "5",
    name: "Лак для волос сильной фиксации",
    brand: "Ellice Professional",
    categoryId: "styling",
    unitId: "ml",
    unitValue: "400",
    purchasePrice: 65000,
    salePrice: 95000,
    stock: 50,
    currency: "UZS",
  },
  {
    id: "6",
    name: "Краска Baco Color",
    brand: "Kaaral",
    categoryId: "color",
    unitId: "ml",
    unitValue: "100",
    purchasePrice: 42000,
    salePrice: 65000,
    stock: 60,
    currency: "UZS",
  },
  {
    id: "7",
    name: "Сыворотка для кончиков",
    brand: "Farma Vita",
    categoryId: "treatment",
    unitId: "ml",
    unitValue: "125",
    purchasePrice: 280000,
    salePrice: 380000,
    stock: 10,
    currency: "UZS",
  },
  {
    id: "8",
    name: "Расчёска профессиональная",
    brand: "Ellice Professional",
    categoryId: "accessories",
    unitId: "pcs",
    purchasePrice: 55000,
    salePrice: 85000,
    stock: 35,
    currency: "UZS",
  },
  {
    id: "9",
    name: "Шампунь Purify",
    brand: "Kaaral",
    categoryId: "shampoo",
    unitId: "ml",
    unitValue: "1000",
    purchasePrice: 120000,
    salePrice: 175000,
    stock: 20,
    currency: "UZS",
  },
  {
    id: "10",
    name: "Маска кератиновая",
    brand: "Farma Vita",
    categoryId: "mask",
    unitId: "g",
    unitValue: "500",
    purchasePrice: 250000,
    salePrice: 350000,
    stock: 8,
    currency: "UZS",
  },
  {
    id: "11",
    name: "Мусс для укладки",
    brand: "Ellice Professional",
    categoryId: "styling",
    unitId: "ml",
    unitValue: "300",
    purchasePrice: 48000,
    salePrice: 72000,
    stock: 45,
    currency: "UZS",
  },
  {
    id: "12",
    name: "Краска Salon Plex",
    brand: "Farma Vita",
    categoryId: "color",
    unitId: "ml",
    unitValue: "100",
    purchasePrice: 35000,
    salePrice: 55000,
    stock: 80,
    currency: "UZS",
  },
  {
    id: "13",
    name: "Масло кокосовое",
    brand: "Kaaral",
    categoryId: "oil",
    unitId: "ml",
    unitValue: "100",
    purchasePrice: 28000,
    salePrice: 45000,
    stock: 55,
    currency: "UZS",
  },
  {
    id: "14",
    name: "Бальзам защитный",
    brand: "Farma Vita",
    categoryId: "treatment",
    unitId: "l",
    unitValue: "1",
    purchasePrice: 350000,
    salePrice: 480000,
    stock: 5,
    currency: "UZS",
  },
  {
    id: "15",
    name: "Фен профессиональный",
    brand: "Ellice Professional",
    categoryId: "accessories",
    unitId: "pcs",
    purchasePrice: 4500000,
    salePrice: 5800000,
    stock: 3,
    currency: "UZS",
  },
];

export const initialSuppliers: Supplier[] = [
  {
    id: "s1",
    name: "Beauty Import Group",
    phone: "+998 90 123 45 67",
    address: "Ташкент, ул. Навои 25",
    balance: 5400000,
  },
  {
    id: "s2",
    name: "Cosmo Trade",
    phone: "+998 91 234 56 78",
    address: "Ташкент, ул. Амира Темура 10",
    balance: -2100000,
  },
  {
    id: "s3",
    name: "Hair Professional UZ",
    phone: "+998 93 345 67 89",
    address: "Самарканд, ул. Регистан 5",
    balance: 800000,
  },
  {
    id: "s4",
    name: "Global Beauty Supply",
    phone: "+998 90 456 78 90",
    address: "Ташкент, ул. Мирзо Улугбека 15",
    balance: 0,
  },
];

export const initialClients: Client[] = [
  {
    id: "c1",
    name: 'Салон "Красота"',
    phone: "+998 90 111 22 33",
    address: "Ташкент, ул. Мукими 12",
    balance: 1200000,
  },
  {
    id: "c2",
    name: "Зарина Каримова",
    phone: "+998 91 222 33 44",
    address: "Ташкент, ул. Бухоро 7",
    balance: -350000,
  },
  {
    id: "c3",
    name: 'Барбершоп "Style"',
    phone: "+998 93 333 44 55",
    address: "Ташкент, Чиланзар кв. 5",
    balance: 0,
  },
  {
    id: "c4",
    name: 'Салон "Glamour"',
    phone: "+998 90 444 55 66",
    address: "Ташкент, ул. Шота Руставели 20",
    balance: 2800000,
  },
  {
    id: "c5",
    name: "Малика Усманова",
    phone: "+998 91 555 66 77",
    address: "Бухара, ул. Накшбанди 3",
    balance: -150000,
  },
];

export const initialTransactions: Transaction[] = [
  {
    id: "t1",
    type: "incoming_supplier",
    date: "2026-03-30",
    counterpartyId: "s1",
    counterpartyName: "Beauty Import Group",
    items: [
      {
        productId: "1",
        productName: "Шампунь Kerastase Bain Satin",
        quantity: 10,
        price: 180000,
      },
      {
        productId: "3",
        productName: "Маска Moroccanoil Intense",
        quantity: 5,
        price: 320000,
      },
    ],
    total: 3400000,
    currency: "UZS",
    paymentMethod: "credit",
  },
  {
    id: "t2",
    type: "outgoing_sale",
    date: "2026-03-30",
    counterpartyId: "c1",
    counterpartyName: 'Салон "Красота"',
    items: [
      {
        productId: "1",
        productName: "Шампунь Kerastase Bain Satin",
        quantity: 3,
        price: 250000,
      },
      {
        productId: "8",
        productName: "Расчёска Tangle Teezer",
        quantity: 5,
        price: 85000,
      },
    ],
    total: 1175000,
    currency: "UZS",
    paymentMethod: "cash",
  },
  {
    id: "t3",
    type: "outgoing_sale",
    date: "2026-03-29",
    counterpartyId: "c4",
    counterpartyName: 'Салон "Glamour"',
    items: [
      {
        productId: "7",
        productName: "Сыворотка Olaplex No.7",
        quantity: 2,
        price: 380000,
      },
      {
        productId: "4",
        productName: "Масло аргановое Organic",
        quantity: 3,
        price: 145000,
      },
    ],
    total: 1195000,
    currency: "UZS",
    paymentMethod: "credit",
  },
  {
    id: "t4",
    type: "incoming_supplier",
    date: "2026-03-28",
    counterpartyId: "s2",
    counterpartyName: "Cosmo Trade",
    items: [
      {
        productId: "6",
        productName: "Краска Garnier Color Naturals",
        quantity: 20,
        price: 42000,
      },
      {
        productId: "12",
        productName: "Краска Estel Professional",
        quantity: 30,
        price: 35000,
      },
    ],
    total: 1890000,
    currency: "UZS",
    paymentMethod: "card",
  },
  {
    id: "t5",
    type: "incoming_return",
    date: "2026-03-27",
    counterpartyId: "c2",
    counterpartyName: "Зарина Каримова",
    items: [
      {
        productId: "2",
        productName: "Кондиционер L'Oreal Elseve",
        quantity: 2,
        price: 120000,
      },
    ],
    total: 240000,
    currency: "UZS",
    paymentMethod: "cash",
  },
  {
    id: "t6",
    type: "outgoing_sale",
    date: "2026-03-27",
    counterpartyId: "c3",
    counterpartyName: 'Барбершоп "Style"',
    items: [
      {
        productId: "5",
        productName: "Лак для волос Schwarzkopf",
        quantity: 10,
        price: 95000,
      },
      {
        productId: "11",
        productName: "Мусс для укладки Tresemme",
        quantity: 8,
        price: 72000,
      },
    ],
    total: 1526000,
    currency: "UZS",
    paymentMethod: "cash",
  },
];
