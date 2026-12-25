"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { BAG_STORAGE_KEY, THEME_STORAGE_KEY } from "@/lib/constants";
import { deliveryFeeKes } from "@/lib/money";
import type { BagItem, DeliveryOptionId, StoreSettings } from "@/lib/types";

type StoreContextValue = {
  settings: StoreSettings;
  theme: "dark" | "light";
  toggleTheme: () => void;
  items: BagItem[];
  bagCount: number;
  subtotalKes: number;
  delivery: DeliveryOptionId;
  setDelivery: (value: DeliveryOptionId) => void;
  deliveryKes: number;
  totalKes: number;
  customerName: string;
  setCustomerName: (value: string) => void;
  deliveryArea: string;
  setDeliveryArea: (value: string) => void;
  drawerOpen: boolean;
  setDrawerOpen: (value: boolean) => void;
  pulse: boolean;
  addItem: (item: Omit<BagItem, "quantity"> & { quantity?: number }) => void;
  updateQuantity: (key: string, quantity: number) => void;
  removeItem: (key: string) => void;
};

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({
  settings,
  children,
}: {
  settings: StoreSettings;
  children: ReactNode;
}) {
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [items, setItems] = useState<BagItem[]>([]);
  const [delivery, setDelivery] = useState<DeliveryOptionId>("nairobi");
  const [customerName, setCustomerName] = useState("");
  const [deliveryArea, setDeliveryArea] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [pulse, setPulse] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const storedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (storedTheme === "light" || storedTheme === "dark") {
      setTheme(storedTheme);
      document.documentElement.setAttribute("data-theme", storedTheme);
    }
    try {
      const raw = window.localStorage.getItem(BAG_STORAGE_KEY);
      if (raw) setItems(JSON.parse(raw) as BagItem[]);
    } catch {
      setItems([]);
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify(items));
  }, [items, hydrated]);

  const toggleTheme = useCallback(() => {
    setTheme((current) => {
      const next = current === "dark" ? "light" : "dark";
      window.localStorage.setItem(THEME_STORAGE_KEY, next);
      document.documentElement.setAttribute("data-theme", next);
      return next;
    });
  }, []);

  const addItem = useCallback((item: Omit<BagItem, "quantity"> & { quantity?: number }) => {
    setItems((current) => {
      const existing = current.find((entry) => entry.key === item.key);
      if (existing) {
        return current.map((entry) =>
          entry.key === item.key
            ? { ...entry, quantity: entry.quantity + (item.quantity ?? 1) }
            : entry,
        );
      }
      return [...current, { ...item, quantity: item.quantity ?? 1 }];
    });
    setPulse(true);
    window.setTimeout(() => setPulse(false), 700);
  }, []);

  const updateQuantity = useCallback((key: string, quantity: number) => {
    setItems((current) =>
      current
        .map((item) => (item.key === key ? { ...item, quantity } : item))
        .filter((item) => item.quantity > 0),
    );
  }, []);

  const removeItem = useCallback((key: string) => {
    setItems((current) => current.filter((item) => item.key !== key));
  }, []);

  const bagCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotalKes = items.reduce((sum, item) => sum + item.unitPriceKes * item.quantity, 0);
  const deliveryKes = deliveryFeeKes(delivery, subtotalKes);
  const totalKes = subtotalKes + deliveryKes;

  const value = useMemo(
    () => ({
      settings,
      theme,
      toggleTheme,
      items,
      bagCount,
      subtotalKes,
      delivery,
      setDelivery,
      deliveryKes,
      totalKes,
      customerName,
      setCustomerName,
      deliveryArea,
      setDeliveryArea,
      drawerOpen,
      setDrawerOpen,
      pulse,
      addItem,
      updateQuantity,
      removeItem,
    }),
    [
      settings,
      theme,
      toggleTheme,
      items,
      bagCount,
      subtotalKes,
      delivery,
      deliveryKes,
      totalKes,
      customerName,
      deliveryArea,
      drawerOpen,
      pulse,
      addItem,
      updateQuantity,
      removeItem,
    ],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const value = useContext(StoreContext);
  if (!value) throw new Error("useStore must be used within StoreProvider");
  return value;
}
