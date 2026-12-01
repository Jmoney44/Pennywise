export type FinancialSnapshot = {
  accounts: Array<{ balance: number }>;
  income: Array<{ amount: number }>;
  expenses: Array<{ amount: number }>;
  savings: Array<{ amount: number }>;
};

export type FinancialSummary = {
  totalBalance: number;
  income: number;
  expenses: number;
  savings: number;
  availableSpending: number;
};

export type BankAccount = {
  id: string;
  name: string;
  type: "Main" | "Savings" | "Emergency" | "Investment";
  balance: number;
};

export type FinancialGoal = {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  accountId: string;
  targetDate: string;
};

export type MoneyAllocation = {
  id: string;
  name: string;
  percentage: number;
  accountId: string;
  goalId?: string;
};

export type AllocationSplit = {
  name: string;
  percentage: number;
  amount: number;
  accountId: string;
  accountName: string;
  goalId?: string;
};

export type IncomeEntry = {
  id: string;
  source: string;
  amount: number;
  date: string;
  splits: AllocationSplit[];
};

export type ExpenseEntry = {
  id: string;
  description: string;
  amount: number;
  category: string;
  accountId: string;
  date: string;
};

export type FinanceData = {
  accounts: BankAccount[];
  goals: FinancialGoal[];
  allocations: MoneyAllocation[];
  income: IncomeEntry[];
  expenses: ExpenseEntry[];
};
