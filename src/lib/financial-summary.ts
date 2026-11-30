import type { FinancialSnapshot, FinancialSummary } from "@/types/finance";

export function calculateFinancialSummary(
  snapshot: FinancialSnapshot,
): FinancialSummary {
  const totalBalance = snapshot.accounts.reduce(
    (total, account) => total + account.balance,
    0,
  );
  const income = snapshot.income.reduce((total, entry) => total + entry.amount, 0);
  const expenses = snapshot.expenses.reduce(
    (total, entry) => total + entry.amount,
    0,
  );
  const savings = snapshot.savings.reduce(
    (total, entry) => total + entry.amount,
    0,
  );

  return {
    totalBalance,
    income,
    expenses,
    savings,
    availableSpending: totalBalance - savings,
  };
}
