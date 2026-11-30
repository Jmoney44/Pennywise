"use client";

import { useEffect, useState } from "react";
import type { FinanceData } from "@/types/finance";

export const emptyFinanceData: FinanceData = {
  accounts: [],
  goals: [],
  allocations: [],
  income: [],
};

const STORAGE_KEY = "pennywise-finance-data";

export function useFinanceStore() {
  const [data, setData] = useState<FinanceData>(emptyFinanceData);

  useEffect(() => {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        setData(JSON.parse(saved) as FinanceData);
      } catch {
        window.localStorage.removeItem(STORAGE_KEY);
      }
    }
  }, []);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [data]);

  return [data, setData] as const;
}
