"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react";
import type {
  AllocationSplit,
  BankAccount,
  ExpenseEntry,
  FinanceData,
  FinancialGoal,
  IncomeEntry,
  MoneyAllocation,
} from "@/types/finance";
import { createClient } from "@/lib/supabase/client";

export const emptyFinanceData: FinanceData = {
  accounts: [],
  goals: [],
  allocations: [],
  income: [],
  expenses: [],
};

const STORAGE_KEY = "pennywise-finance-data";

type FinanceStoreValue = {
  data: FinanceData;
  setData: Dispatch<SetStateAction<FinanceData>>;
};

const FinanceStoreContext = createContext<FinanceStoreValue | null>(null);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function isBankAccount(value: unknown): value is BankAccount {
  return isRecord(value)
    && typeof value.id === "string"
    && typeof value.name === "string"
    && ["Main", "Savings", "Emergency", "Investment"].some((type) => type === value.type)
    && isFiniteNumber(value.balance);
}

function isFinancialGoal(value: unknown): value is FinancialGoal {
  return isRecord(value)
    && typeof value.id === "string"
    && typeof value.name === "string"
    && isFiniteNumber(value.targetAmount)
    && isFiniteNumber(value.currentAmount)
    && typeof value.accountId === "string"
    && typeof value.targetDate === "string";
}

function isMoneyAllocation(value: unknown): value is MoneyAllocation {
  return isRecord(value)
    && typeof value.id === "string"
    && typeof value.name === "string"
    && isFiniteNumber(value.percentage)
    && typeof value.accountId === "string"
    && (value.goalId === undefined || typeof value.goalId === "string");
}

function isAllocationSplit(value: unknown): value is AllocationSplit {
  return isRecord(value)
    && typeof value.name === "string"
    && isFiniteNumber(value.percentage)
    && isFiniteNumber(value.amount)
    && typeof value.accountId === "string"
    && typeof value.accountName === "string"
    && (value.goalId === undefined || typeof value.goalId === "string");
}

function isIncomeEntry(value: unknown): value is IncomeEntry {
  return isRecord(value)
    && typeof value.id === "string"
    && typeof value.source === "string"
    && isFiniteNumber(value.amount)
    && typeof value.date === "string"
    && Array.isArray(value.splits)
    && value.splits.every(isAllocationSplit);
}

function isExpenseEntry(value: unknown): value is ExpenseEntry {
  return isRecord(value)
    && typeof value.id === "string"
    && typeof value.description === "string"
    && isFiniteNumber(value.amount)
    && typeof value.category === "string"
    && typeof value.accountId === "string"
    && typeof value.date === "string";
}

function readList<T>(
  value: unknown,
  isItem: (item: unknown) => item is T,
  label: string,
): T[] {
  if (!Array.isArray(value) || !value.every(isItem)) {
    throw new Error(`Saved ${label} data is invalid.`);
  }
  return value;
}

function parseFinanceData(value: unknown): FinanceData {
  if (!isRecord(value)) {
    throw new Error("Saved finance data is invalid.");
  }

  return {
    accounts: readList(value.accounts, isBankAccount, "account"),
    goals: readList(value.goals, isFinancialGoal, "goal"),
    allocations: readList(value.allocations, isMoneyAllocation, "allocation"),
    income: readList(value.income, isIncomeEntry, "income"),
    expenses: readList(value.expenses ?? [], isExpenseEntry, "expense"),
  };
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "An unexpected error occurred.";
}

function LoadingWorkspace() {
  return <main className="workspace-message">Loading your private finance data…</main>;
}

export function FinanceProvider({
  userId,
  children,
}: {
  userId: string;
  children: ReactNode;
}) {
  const [data, setDataState] = useState<FinanceData>(emptyFinanceData);
  const [isLoading, setIsLoading] = useState(true);
  const [isReady, setIsReady] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [legacyData, setLegacyData] = useState<FinanceData | null>(null);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [saveAttempt, setSaveAttempt] = useState(0);
  const dataVersion = useRef(0);

  const setData = useCallback<Dispatch<SetStateAction<FinanceData>>>((update) => {
    dataVersion.current += 1;
    setDataState((current) => (typeof update === "function" ? update(current) : update));
    setIsDirty(true);
    setSaveError(null);
  }, []);

  useEffect(() => {
    let active = true;
    dataVersion.current = 0;

    async function loadFinanceData() {
      try {
        const supabase = createClient();
        const { data: row, error } = await supabase
          .from("finance_data")
          .select("data")
          .eq("user_id", userId)
          .maybeSingle();

        if (error) {
          throw new Error(error.message);
        }
        if (!active) return;

        if (row) {
          setDataState(parseFinanceData(row.data));
          setIsReady(true);
        } else {
          const savedData = window.localStorage.getItem(STORAGE_KEY);
          if (savedData) {
            setLegacyData(parseFinanceData(JSON.parse(savedData)));
          } else {
            setDataState(emptyFinanceData);
            setIsReady(true);
          }
        }
      } catch (error) {
        if (active) {
          setLoadError(
            `Your finance data could not be loaded. Check the Supabase connection and apply the finance data migration. ${errorMessage(error)}`,
          );
        }
      } finally {
        if (active) setIsLoading(false);
      }
    }

    void loadFinanceData();
    return () => {
      active = false;
    };
  }, [userId, loadAttempt]);

  useEffect(() => {
    if (!isReady || !isDirty || isSaving || saveError) return;

    const version = dataVersion.current;
    const timeout = window.setTimeout(() => {
      setIsSaving(true);
      void (async () => {
        try {
          const supabase = createClient();
          const { error } = await supabase.from("finance_data").upsert(
            {
              user_id: userId,
              data,
              updated_at: new Date().toISOString(),
            },
            { onConflict: "user_id" },
          );
          if (error) throw new Error(error.message);
          window.localStorage.removeItem(STORAGE_KEY);
          if (version === dataVersion.current) setIsDirty(false);
        } catch (error) {
          setSaveError(`Your changes could not be saved. ${errorMessage(error)}`);
        } finally {
          setIsSaving(false);
        }
      })();
    }, 400);

    return () => window.clearTimeout(timeout);
  }, [data, isDirty, isReady, isSaving, saveError, saveAttempt, userId]);

  if (isLoading) return <LoadingWorkspace />;

  if (loadError) {
    return (
      <main className="workspace-message">
        <section className="workspace-message-card" role="alert">
          <h1>Couldn’t load your workspace</h1>
          <p>{loadError}</p>
          <button
            className="primary-button"
            type="button"
            onClick={() => {
              setIsLoading(true);
              setIsReady(false);
              setIsDirty(false);
              setLoadError(null);
              setLegacyData(null);
              setLoadAttempt((attempt) => attempt + 1);
            }}
          >
            Try again
          </button>
        </section>
      </main>
    );
  }

  if (legacyData) {
    return (
      <main className="workspace-message">
        <section className="workspace-message-card">
          <p className="eyebrow">YOUR SAVED DATA</p>
          <h1>Import this browser’s finance data?</h1>
          <p>
            This browser has {legacyData.accounts.length} account{legacyData.accounts.length === 1 ? "" : "s"},
            {" "}{legacyData.income.length} income entr{legacyData.income.length === 1 ? "y" : "ies"}, and
            {" "}{legacyData.expenses.length} expense{legacyData.expenses.length === 1 ? "" : "s"} saved locally.
            Import it into this account, or start with a clean workspace.
          </p>
          <div className="workspace-message-actions">
            <button
              className="primary-button"
              type="button"
              onClick={() => {
                setDataState(legacyData);
                setLegacyData(null);
                setIsReady(true);
                setIsDirty(true);
              }}
            >
              Import my data
            </button>
            <button
              className="secondary-button"
              type="button"
              onClick={() => {
                window.localStorage.removeItem(STORAGE_KEY);
                setDataState(emptyFinanceData);
                setLegacyData(null);
                setIsReady(true);
                setIsDirty(false);
              }}
            >
              Start fresh
            </button>
          </div>
        </section>
      </main>
    );
  }

  return (
    <FinanceStoreContext.Provider value={{ data, setData }}>
      {children}
      {saveError && (
        <div className="save-error-banner" role="alert">
          <span>{saveError}</span>
          <button
            className="secondary-button"
            type="button"
            onClick={() => {
              setSaveError(null);
              setSaveAttempt((attempt) => attempt + 1);
            }}
          >
            Retry save
          </button>
        </div>
      )}
      {!saveError && isSaving && <p className="save-status" role="status">Saving your changes…</p>}
    </FinanceStoreContext.Provider>
  );
}

export function useFinanceStore() {
  const store = useContext(FinanceStoreContext);
  if (!store) {
    throw new Error("useFinanceStore must be used inside FinanceProvider.");
  }
  return [store.data, store.setData] as const;
}
