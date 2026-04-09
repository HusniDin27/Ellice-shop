import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useMemo,
  ReactNode,
} from "react";
import { Lang, translations } from "@/constants/translations";
import { config } from "@/constants/config";
import {
  Product,
  Supplier,
  Client,
  Transaction,
  TransactionItem,
  TransactionType,
  PaymentMethod,
  initialProducts,
  initialSuppliers,
  initialClients,
  initialTransactions,
} from "@/services/mockData";

interface CurrencyInfo {
  code: string;
  symbol: string;
  name_ru: string;
  name_uz: string;
  rate: number;
}

interface CategoryInfo {
  id: string;
  name_ru: string;
  name_uz: string;
}

interface AppContextType {
  // Language
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (key: string) => string;

  // Currency
  currencies: CurrencyInfo[];
  primaryCurrency: string;
  formatMoney: (amount: number, currencyCode?: string) => string;
  setCurrencies: (c: CurrencyInfo[]) => void;

  // Categories
  categories: CategoryInfo[];
  getCategoryName: (id: string) => string;
  addCategory: (cat: CategoryInfo) => void;
  deleteCategory: (id: string) => void;

  // Brands
  brands: string[];
  addBrand: (name: string) => boolean;
  deleteBrand: (name: string) => void;

  // Units
  getUnitName: (id: string) => string;

  // Products
  products: Product[];
  addProduct: (p: Omit<Product, "id">) => void;
  updateProduct: (id: string, p: Partial<Product>) => void;
  deleteProduct: (id: string) => void;

  // Suppliers
  suppliers: Supplier[];
  addSupplier: (s: Omit<Supplier, "id">) => void;
  updateSupplier: (id: string, s: Partial<Supplier>) => void;
  deleteSupplier: (id: string) => void;

  // Clients
  clients: Client[];
  addClient: (c: Omit<Client, "id">) => void;
  updateClient: (id: string, c: Partial<Client>) => void;
  deleteClient: (id: string) => void;

  // Transactions
  transactions: Transaction[];
  addTransaction: (t: Omit<Transaction, "id">) => void;

  // Stats
  totalStockValue: number;
  totalRevenue: number;
  totalExpenses: number;
  lowStockProducts: Product[];

  // Debts
  ourDebt: number;
  theyOweUs: number;
  ourDebtDetails: {
    counterpartyId: string;
    counterpartyName: string;
    amount: number;
    transactions: Transaction[];
  }[];
  theyOweUsDetails: {
    counterpartyId: string;
    counterpartyName: string;
    amount: number;
    transactions: Transaction[];
  }[];
}

const AppContext = createContext<AppContextType | undefined>(undefined);

let idCounter = 100;
const genId = () => String(++idCounter);

export function AppProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(config.defaultLang);
  const [currencies, setCurrencies] = useState<CurrencyInfo[]>(
    config.currencies,
  );
  const [categories, setCategories] = useState<CategoryInfo[]>(
    config.defaultCategories,
  );
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [suppliers, setSuppliers] = useState<Supplier[]>(initialSuppliers);
  const [clients, setClients] = useState<Client[]>(initialClients);
  const [txns, setTxns] = useState<Transaction[]>(initialTransactions);
  const [customBrands, setCustomBrands] = useState<string[]>([
    "Ellice Professional",
    "Kaaral",
    "Farma Vita",
  ]);

  const t = useCallback(
    (key: string) => {
      return translations[key]?.[lang] || key;
    },
    [lang],
  );

  const formatMoney = useCallback(
    (amount: number, _currencyCode?: string) => {
      const formatted = Math.abs(amount).toLocaleString("ru-RU");
      const sign = amount < 0 ? "-" : "";
      return `${sign}${formatted} ${lang === "ru" ? "сум" : "so'm"}`;
    },
    [lang],
  );

  const getCategoryName = useCallback(
    (id: string) => {
      const cat = categories.find((c) => c.id === id);
      if (!cat) return id;
      return lang === "ru" ? cat.name_ru : cat.name_uz;
    },
    [categories, lang],
  );

  const getUnitName = useCallback(
    (id: string) => {
      const u = config.units.find((u) => u.id === id);
      if (!u) return id;
      return lang === "ru" ? u.name_ru : u.name_uz;
    },
    [lang],
  );

  const addCategory = useCallback((cat: CategoryInfo) => {
    setCategories((prev) => [...prev, cat]);
  }, []);

  const deleteCategory = useCallback((id: string) => {
    setCategories((prev) => prev.filter((c) => c.id !== id));
  }, []);

  // Products CRUD
  const addProduct = useCallback((p: Omit<Product, "id">) => {
    setProducts((prev) => [...prev, { ...p, id: genId() }]);
  }, []);
  const updateProduct = useCallback((id: string, p: Partial<Product>) => {
    setProducts((prev) => prev.map((x) => (x.id === id ? { ...x, ...p } : x)));
  }, []);
  const deleteProduct = useCallback((id: string) => {
    setProducts((prev) => prev.filter((x) => x.id !== id));
  }, []);

  // Suppliers CRUD
  const addSupplier = useCallback((s: Omit<Supplier, "id">) => {
    setSuppliers((prev) => [...prev, { ...s, id: genId() }]);
  }, []);
  const updateSupplier = useCallback((id: string, s: Partial<Supplier>) => {
    setSuppliers((prev) => prev.map((x) => (x.id === id ? { ...x, ...s } : x)));
  }, []);
  const deleteSupplier = useCallback((id: string) => {
    setSuppliers((prev) => prev.filter((x) => x.id !== id));
  }, []);

  // Clients CRUD
  const addClient = useCallback((c: Omit<Client, "id">) => {
    setClients((prev) => [...prev, { ...c, id: genId() }]);
  }, []);
  const updateClient = useCallback((id: string, c: Partial<Client>) => {
    setClients((prev) => prev.map((x) => (x.id === id ? { ...x, ...c } : x)));
  }, []);
  const deleteClient = useCallback((id: string) => {
    setClients((prev) => prev.filter((x) => x.id !== id));
  }, []);

  // Transactions
  const addTransaction = useCallback((t: Omit<Transaction, "id">) => {
    const newTxn: Transaction = { ...t, id: genId() };
    setTxns((prev) => [newTxn, ...prev]);

    // Update stock
    t.items.forEach((item) => {
      setProducts((prev) =>
        prev.map((p) => {
          if (p.id === item.productId) {
            const isIncoming =
              t.type === "incoming_supplier" || t.type === "incoming_return";
            const newStock = isIncoming
              ? p.stock + item.quantity
              : p.stock - item.quantity;
            return { ...p, stock: Math.max(0, newStock) };
          }
          return p;
        }),
      );
    });
  }, []);

  // Stats
  const totalStockValue = useMemo(
    () => products.reduce((sum, p) => sum + p.salePrice * p.stock, 0),
    [products],
  );

  const totalRevenue = useMemo(
    () =>
      txns
        .filter((t) => t.type === "outgoing_sale")
        .reduce((s, t) => s + t.total, 0),
    [txns],
  );

  const totalExpenses = useMemo(
    () =>
      txns
        .filter((t) => t.type === "incoming_supplier")
        .reduce((s, t) => s + t.total, 0),
    [txns],
  );

  const lowStockProducts = useMemo(
    () =>
      products.filter((p) => p.stock <= 10).sort((a, b) => a.stock - b.stock),
    [products],
  );

  // Debt calculations — credit transactions
  // "Our debt" = we bought on credit from suppliers (incoming_supplier + credit) OR we owe returns to clients (outgoing_return + credit)
  // "They owe us" = clients bought on credit (outgoing_sale + credit) OR supplier owes us return (incoming_return + credit)
  const ourDebtDetails = useMemo(() => {
    const creditTxns = txns.filter(
      (tx) =>
        tx.paymentMethod === "credit" &&
        (tx.type === "incoming_supplier" || tx.type === "outgoing_return"),
    );
    const grouped: Record<
      string,
      {
        counterpartyId: string;
        counterpartyName: string;
        amount: number;
        transactions: Transaction[];
      }
    > = {};
    creditTxns.forEach((tx) => {
      if (!grouped[tx.counterpartyId])
        grouped[tx.counterpartyId] = {
          counterpartyId: tx.counterpartyId,
          counterpartyName: tx.counterpartyName,
          amount: 0,
          transactions: [],
        };
      grouped[tx.counterpartyId].amount += tx.total;
      grouped[tx.counterpartyId].transactions.push(tx);
    });
    return Object.values(grouped).sort((a, b) => b.amount - a.amount);
  }, [txns]);

  const theyOweUsDetails = useMemo(() => {
    const creditTxns = txns.filter(
      (tx) =>
        tx.paymentMethod === "credit" &&
        (tx.type === "outgoing_sale" || tx.type === "incoming_return"),
    );
    const grouped: Record<
      string,
      {
        counterpartyId: string;
        counterpartyName: string;
        amount: number;
        transactions: Transaction[];
      }
    > = {};
    creditTxns.forEach((tx) => {
      if (!grouped[tx.counterpartyId])
        grouped[tx.counterpartyId] = {
          counterpartyId: tx.counterpartyId,
          counterpartyName: tx.counterpartyName,
          amount: 0,
          transactions: [],
        };
      grouped[tx.counterpartyId].amount += tx.total;
      grouped[tx.counterpartyId].transactions.push(tx);
    });
    return Object.values(grouped).sort((a, b) => b.amount - a.amount);
  }, [txns]);

  const ourDebt = useMemo(
    () => ourDebtDetails.reduce((s, d) => s + d.amount, 0),
    [ourDebtDetails],
  );
  const theyOweUs = useMemo(
    () => theyOweUsDetails.reduce((s, d) => s + d.amount, 0),
    [theyOweUsDetails],
  );

  const brands = useMemo(() => {
    const productBrands = products.map((p) => p.brand).filter(Boolean);
    const allBrands = [...new Set([...customBrands, ...productBrands])];
    // Keep customBrands order first, then sort the rest
    const ordered = customBrands.filter((b) => allBrands.includes(b));
    const rest = allBrands.filter((b) => !customBrands.includes(b)).sort();
    return [...ordered, ...rest];
  }, [products, customBrands]);

  const addBrand = useCallback(
    (name: string): boolean => {
      const trimmed = name.trim();
      if (!trimmed) return false;
      const exists =
        customBrands.some((b) => b.toLowerCase() === trimmed.toLowerCase()) ||
        products.some((p) => p.brand.toLowerCase() === trimmed.toLowerCase());
      if (exists) return false;
      setCustomBrands((prev) => [...prev, trimmed]);
      return true;
    },
    [customBrands, products],
  );

  const deleteBrand = useCallback((name: string) => {
    setCustomBrands((prev) => prev.filter((b) => b !== name));
  }, []);

  const value: AppContextType = {
    lang,
    setLang,
    t,
    currencies,
    primaryCurrency: config.defaultCurrency,
    formatMoney,
    setCurrencies,
    categories,
    getCategoryName,
    addCategory,
    deleteCategory,
    brands,
    addBrand,
    deleteBrand,
    getUnitName,
    products,
    addProduct,
    updateProduct,
    deleteProduct,
    suppliers,
    addSupplier,
    updateSupplier,
    deleteSupplier,
    clients,
    addClient,
    updateClient,
    deleteClient,
    transactions: txns,
    addTransaction,
    totalStockValue,
    totalRevenue,
    totalExpenses,
    lowStockProducts,
    ourDebt,
    theyOweUs,
    ourDebtDetails,
    theyOweUsDetails,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
