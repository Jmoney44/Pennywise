"use client";

import { use, useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Plus, Trash2 } from "lucide-react";
import { navigationItems } from "@/components/layout/navigation-items";
import { useFinanceStore } from "@/lib/finance-store";
import { formatNaira } from "@/lib/format-currency";
import type { AllocationSplit, BankAccount, ExpenseEntry, FinancialGoal, MoneyAllocation } from "@/types/finance";

const sectionItems = navigationItems.filter((item) => item.href !== "/");

function makeId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export default function SectionPage({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = use(params);
  const item = sectionItems.find((navigationItem) => navigationItem.href === `/${section}`);
  const [data, setData] = useFinanceStore();

  if (!item) {
    return (
      <div className="page-stack">
        <header className="page-heading"><div><h1>Page not found</h1></div></header>
      </div>
    );
  }

  if (section === "accounts") {
    return <AccountsPage itemLabel={item.label} data={data} setData={setData} />;
  }
  if (section === "financial-goals") {
    return <GoalsPage itemLabel={item.label} data={data} setData={setData} />;
  }
  if (section === "allocations") {
    return <AllocationsPage itemLabel={item.label} data={data} setData={setData} />;
  }
  if (section === "income") {
    return <IncomePage itemLabel={item.label} data={data} setData={setData} />;
  }
  if (section === "expenses") {
    return <ExpensesPage itemLabel={item.label} data={data} setData={setData} />;
  }

  return (
    <div className="page-stack">
      <header className="page-heading">
        <div>
          <p className="eyebrow">WORKSPACE</p>
          <h1>{item.label}</h1>
          <p className="page-description">{item.description}</p>
        </div>
      </header>
      <section className="panel coming-soon-panel">
        <span className="coming-soon-icon"><item.icon size={23} strokeWidth={1.8} /></span>
        <p className="eyebrow">COMING IN A FUTURE PHASE</p>
        <h2>This space is ready for you.</h2>
        <p className="coming-soon-description">
          Keep building your accounts, goals, allocations, and income to give your financial plan a strong foundation.
        </p>
        <Link href="/" className="back-link">
          <ArrowLeft size={16} /> Back to dashboard <ArrowUpRight className="back-link-external" size={14} />
        </Link>
      </section>
    </div>
  );
}

function PageHeader({ label, description }: { label: string; description: string }) {
  return (
    <header className="page-heading">
      <div>
        <p className="eyebrow">WORKSPACE</p>
        <h1>{label}</h1>
        <p className="page-description">{description}</p>
      </div>
    </header>
  );
}

type StoreProps = {
  itemLabel: string;
  data: ReturnType<typeof useFinanceStore>[0];
  setData: ReturnType<typeof useFinanceStore>[1];
};

function AccountsPage({ itemLabel, data, setData }: StoreProps) {
  const [name, setName] = useState("");
  const [type, setType] = useState<BankAccount["type"]>("Main");
  const [balance, setBalance] = useState("");

  function addAccount(event: FormEvent) {
    event.preventDefault();
    if (!name.trim()) return;
    const account: BankAccount = {
      id: makeId("account"),
      name: name.trim(),
      type,
      balance: Number(balance) || 0,
    };
    setData((current) => ({ ...current, accounts: [...current.accounts, account] }));
    setName("");
    setBalance("");
  }

  function removeAccount(id: string) {
    setData((current) => ({
      ...current,
      accounts: current.accounts.filter((account) => account.id !== id),
      goals: current.goals.filter((goal) => goal.accountId !== id),
      allocations: current.allocations.filter((allocation) => allocation.accountId !== id),
    }));
  }

  return (
    <div className="page-stack">
      <PageHeader label={itemLabel} description="Create and organize the bank accounts that receive your money." />
      <div className="finance-layout">
        <form className="panel finance-form" onSubmit={addAccount}>
          <h2>Add bank account</h2>
          <label>Account name<input value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. GTBank Salary" required /></label>
          <label>Account type<select value={type} onChange={(event) => setType(event.target.value as BankAccount["type"])}><option>Main</option><option>Savings</option><option>Emergency</option><option>Investment</option></select></label>
          <label>Current balance<input type="number" min="0" step="0.01" value={balance} onChange={(event) => setBalance(event.target.value)} placeholder="0.00" /></label>
          <button className="primary-button" type="submit"><Plus size={16} /> Add account</button>
        </form>
        <section className="panel finance-list">
          <div className="panel-heading"><div><h2>Your accounts</h2><p>{data.accounts.length} account{data.accounts.length === 1 ? "" : "s"}</p></div></div>
          {data.accounts.length === 0 ? <p className="inline-empty">No accounts yet. Add one to start routing income.</p> : (
            <div className="account-grid">
              {data.accounts.map((account) => (
                <article className="account-card" key={account.id}>
                  <div><span className="account-type">{account.type}</span><h3>{account.name}</h3><strong>{formatNaira(account.balance)}</strong></div>
                  <button type="button" className="icon-button" aria-label={`Remove ${account.name}`} onClick={() => removeAccount(account.id)}><Trash2 size={15} /></button>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function GoalsPage({ itemLabel, data, setData }: StoreProps) {
  const [name, setName] = useState("");
  const [target, setTarget] = useState("");
  const [accountId, setAccountId] = useState("");
  const [targetDate, setTargetDate] = useState("");

  function addGoal(event: FormEvent) {
    event.preventDefault();
    if (!name.trim() || !accountId || Number(target) <= 0) return;
    const goal: FinancialGoal = {
      id: makeId("goal"),
      name: name.trim(),
      targetAmount: Number(target),
      currentAmount: 0,
      accountId,
      targetDate,
    };
    setData((current) => ({ ...current, goals: [...current.goals, goal] }));
    setName("");
    setTarget("");
    setAccountId("");
    setTargetDate("");
  }

  function removeGoal(id: string) {
    setData((current) => ({
      ...current,
      goals: current.goals.filter((goal) => goal.id !== id),
      allocations: current.allocations.filter((allocation) => allocation.goalId !== id),
    }));
  }

  return (
    <div className="page-stack">
      <PageHeader label={itemLabel} description="Turn your plans into measurable targets." />
      <div className="finance-layout">
        <form className="panel finance-form" onSubmit={addGoal}>
          <h2>Add a goal</h2>
          {data.accounts.length === 0 && <p className="form-warning">Add a bank account before creating a goal.</p>}
          <label>Goal name<input value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Rent an apartment" required /></label>
          <label>Target amount<input type="number" min="1" step="0.01" value={target} onChange={(event) => setTarget(event.target.value)} placeholder="₦0.00" required /></label>
          <label>Receive contributions in<select value={accountId} onChange={(event) => setAccountId(event.target.value)} required><option value="">Select account</option>{data.accounts.map((account) => <option key={account.id} value={account.id}>{account.name}</option>)}</select></label>
          <label>Target date<input type="date" value={targetDate} onChange={(event) => setTargetDate(event.target.value)} /></label>
          <button className="primary-button" type="submit" disabled={data.accounts.length === 0}><Plus size={16} /> Add goal</button>
        </form>
        <section className="panel finance-list">
          <div className="panel-heading"><div><h2>My goals</h2><p>{data.goals.length} goal{data.goals.length === 1 ? "" : "s"}</p></div></div>
          {data.goals.length === 0 ? <p className="inline-empty">No goals yet. Add a goal such as a phone, apartment, car, or clothing.</p> : (
            <div className="goal-grid">
              {data.goals.map((goal) => {
                const account = data.accounts.find((item) => item.id === goal.accountId);
                const progress = goal.targetAmount > 0 ? Math.min((goal.currentAmount / goal.targetAmount) * 100, 100) : 0;
                return (
                  <article className="goal-card" key={goal.id}>
                    <div className="goal-card-heading"><div><span className="goal-status">GOAL</span><h3>{goal.name}</h3></div><button type="button" className="icon-button" aria-label={`Remove ${goal.name}`} onClick={() => removeGoal(goal.id)}><Trash2 size={15} /></button></div>
                    <div className="goal-amount"><strong>{formatNaira(goal.currentAmount)}</strong><span>of {formatNaira(goal.targetAmount)}</span></div>
                    <div className="progress-track"><span style={{ width: `${progress}%` }} /></div>
                    <div className="goal-meta"><span>{account?.name || "No account"}</span><span>{progress.toFixed(0)}%</span></div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function AllocationsPage({ itemLabel, data, setData }: StoreProps) {
  const [name, setName] = useState("");
  const [percentage, setPercentage] = useState("");
  const [accountId, setAccountId] = useState("");
  const [goalId, setGoalId] = useState("");

  const total = data.allocations.reduce((sum, allocation) => sum + allocation.percentage, 0);

  function addAllocation(event: FormEvent) {
    event.preventDefault();
    const value = Number(percentage);
    if (!name.trim() || !accountId || value <= 0 || value + total > 100) return;
    const allocation: MoneyAllocation = {
      id: makeId("allocation"),
      name: name.trim(),
      percentage: value,
      accountId,
      goalId: goalId || undefined,
    };
    setData((current) => ({ ...current, allocations: [...current.allocations, allocation] }));
    setName("");
    setPercentage("");
    setAccountId("");
    setGoalId("");
  }

  function removeAllocation(id: string) {
    setData((current) => ({ ...current, allocations: current.allocations.filter((allocation) => allocation.id !== id) }));
  }

  return (
    <div className="page-stack">
      <PageHeader label={itemLabel} description="Choose the percentage of every income amount that goes to each purpose." />
      <div className="allocation-summary"><span>Allocation plan</span><strong>{total}% allocated</strong><div className="allocation-total-track"><span style={{ width: `${Math.min(total, 100)}%` }} /></div></div>
      <div className="finance-layout">
        <form className="panel finance-form" onSubmit={addAllocation}>
          <h2>Add allocation</h2>
          {data.accounts.length === 0 && <p className="form-warning">Add a bank account before creating an allocation.</p>}
          <label>Purpose<input value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Apartment fund" required /></label>
          <label>Percentage of income<input type="number" min="0.01" max={100 - total} step="0.01" value={percentage} onChange={(event) => setPercentage(event.target.value)} placeholder="25" required /></label>
          <label>Send to account<select value={accountId} onChange={(event) => setAccountId(event.target.value)} required><option value="">Select account</option>{data.accounts.map((account) => <option key={account.id} value={account.id}>{account.name}</option>)}</select></label>
          <label>Link to goal (optional)<select value={goalId} onChange={(event) => setGoalId(event.target.value)}><option value="">No specific goal</option>{data.goals.map((goal) => <option key={goal.id} value={goal.id}>{goal.name}</option>)}</select></label>
          <button className="primary-button" type="submit" disabled={data.accounts.length === 0 || total >= 100}><Plus size={16} /> Add allocation</button>
        </form>
        <section className="panel finance-list">
          <div className="panel-heading"><div><h2>Income plan</h2><p>{data.allocations.length} destination{data.allocations.length === 1 ? "" : "s"}</p></div></div>
          {data.allocations.length === 0 ? <p className="inline-empty">No allocation rules yet. Add where each percentage should enter.</p> : (
            <div className="allocation-list">
              {data.allocations.map((allocation) => {
                const account = data.accounts.find((item) => item.id === allocation.accountId);
                const goal = data.goals.find((item) => item.id === allocation.goalId);
                return (
                  <article className="allocation-row" key={allocation.id}>
                    <div className="allocation-percentage">{allocation.percentage}%</div>
                    <div className="allocation-info"><h3>{allocation.name}</h3><p>{account?.name || "Unknown account"}{goal ? ` • ${goal.name}` : ""}</p></div>
                    <button type="button" className="icon-button" aria-label={`Remove ${allocation.name}`} onClick={() => removeAllocation(allocation.id)}><Trash2 size={15} /></button>
                  </article>
                );
              })}
              {100 - total > 0 && <div className="unallocated-row"><strong>{100 - total}% unallocated</strong><span>Will remain for discretionary spending</span></div>}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function calculateSplits(amount: number, data: StoreProps["data"]): AllocationSplit[] {
  const splits = data.allocations.map((allocation) => {
    const cents = Math.round(amount * allocation.percentage);
    const account = data.accounts.find((item) => item.id === allocation.accountId);
    return {
      name: allocation.name,
      percentage: allocation.percentage,
      amount: cents / 100,
      accountId: allocation.accountId,
      accountName: account?.name || "Unknown account",
      goalId: allocation.goalId,
    };
  });
  return splits;
}

function IncomePage({ itemLabel, data, setData }: StoreProps) {
  const [source, setSource] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const numericAmount = Number(amount) || 0;
  const splits = calculateSplits(numericAmount, data);
  const allocatedPercentage = data.allocations.reduce((sum, allocation) => sum + allocation.percentage, 0);
  const allocatedAmount = splits.reduce((sum, split) => sum + split.amount, 0);

  function addIncome(event: FormEvent) {
    event.preventDefault();
    if (!source.trim() || numericAmount <= 0) return;
    if (allocatedPercentage > 100) return;

    const entry = {
      id: makeId("income"),
      source: source.trim(),
      amount: numericAmount,
      date,
      splits,
    };

    setData((current) => {
      const accountBalances = new Map(current.accounts.map((account) => [account.id, account.balance]));
      for (const split of splits) {
        accountBalances.set(split.accountId, (accountBalances.get(split.accountId) || 0) + split.amount);
      }

      const goals = current.goals.map((goal) => {
        const contributed = splits
          .filter((split) => split.goalId === goal.id)
          .reduce((sum, split) => sum + split.amount, 0);
        return contributed > 0 ? { ...goal, currentAmount: goal.currentAmount + contributed } : goal;
      });

      return {
        ...current,
        accounts: current.accounts.map((account) => ({ ...account, balance: accountBalances.get(account.id) || account.balance })),
        goals,
        income: [entry, ...current.income],
      };
    });
    setSource("");
    setAmount("");
  }

  return (
    <div className="page-stack">
      <PageHeader label={itemLabel} description="Enter income and Pennywise will show exactly where every amount should go." />
      <div className="finance-layout income-layout">
        <form className="panel finance-form" onSubmit={addIncome}>
          <h2>Record income</h2>
          {data.allocations.length === 0 && <p className="form-warning">Create an allocation plan before routing income.</p>}
          <label>Income source<input value={source} onChange={(event) => setSource(event.target.value)} placeholder="e.g. Monthly salary" required /></label>
          <label>Amount received<input type="number" min="0.01" step="0.01" value={amount} onChange={(event) => setAmount(event.target.value)} placeholder="₦0.00" required /></label>
          <label>Date<input type="date" value={date} onChange={(event) => setDate(event.target.value)} required /></label>
          <button className="primary-button" type="submit" disabled={numericAmount <= 0 || data.allocations.length === 0}><Plus size={16} /> Divide income</button>
        </form>
        <section className="panel finance-list">
          <div className="panel-heading"><div><h2>Where it will go</h2><p>{numericAmount > 0 ? formatNaira(numericAmount) : "Enter an amount"}</p></div></div>
          {numericAmount <= 0 || splits.length === 0 ? <p className="inline-empty">Your allocation preview will appear here.</p> : (
            <div className="income-preview">
              {splits.map((split) => (
                <div className="income-split" key={`${split.accountId}-${split.name}`}>
                  <div><span className="split-percentage">{split.percentage}%</span><strong>{formatNaira(split.amount)}</strong></div>
                  <p>{split.name}</p>
                  <span>{split.accountName}</span>
                </div>
              ))}
              {100 - allocatedPercentage > 0 && (
                <div className="income-split unallocated">
                  <div><span className="split-percentage">{100 - allocatedPercentage}%</span><strong>{formatNaira(numericAmount - allocatedAmount)}</strong></div>
                  <p>Unallocated</p>
                  <span>Available for discretionary spending</span>
                </div>
              )}
            </div>
          )}
        </section>
      </div>
      {data.income.length > 0 && (
        <section className="panel income-history">
          <div className="panel-heading"><div><h2>Recent income</h2><p>Your last recorded payments</p></div></div>
          <div className="income-history-list">
            {data.income.slice(0, 8).map((entry) => (
              <article className="income-history-row" key={entry.id}>
                <div><h3>{entry.source}</h3><p>{entry.date}</p></div>
                <strong>{formatNaira(entry.amount)}</strong>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

const expenseCategories = [
  "Housing",
  "Food",
  "Transport",
  "Utilities",
  "Health",
  "Shopping",
  "Entertainment",
  "Other",
] as const;

function ExpensesPage({ itemLabel, data, setData }: StoreProps) {
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState<(typeof expenseCategories)[number]>("Other");
  const [accountId, setAccountId] = useState("");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));

  function addExpense(event: FormEvent) {
    event.preventDefault();
    const numericAmount = Number(amount);
    if (!description.trim() || numericAmount <= 0 || !accountId) return;

    const expense: ExpenseEntry = {
      id: makeId("expense"),
      description: description.trim(),
      amount: numericAmount,
      category,
      accountId,
      date,
    };

    setData((current) => ({
      ...current,
      accounts: current.accounts.map((account) => (
        account.id === accountId
          ? { ...account, balance: account.balance - numericAmount }
          : account
      )),
      expenses: [expense, ...current.expenses],
    }));
    setDescription("");
    setAmount("");
  }

  function removeExpense(expense: ExpenseEntry) {
    setData((current) => ({
      ...current,
      accounts: current.accounts.map((account) => (
        account.id === expense.accountId
          ? { ...account, balance: account.balance + expense.amount }
          : account
      )),
      expenses: current.expenses.filter((item) => item.id !== expense.id),
    }));
  }

  return (
    <div className="page-stack">
      <PageHeader label={itemLabel} description="Record what you spend and see how it affects your account balances." />
      <div className="finance-layout">
        <form className="panel finance-form" onSubmit={addExpense}>
          <h2>Record an expense</h2>
          {data.accounts.length === 0 && <p className="form-warning">Add a bank account before recording an expense.</p>}
          <label>
            Description
            <input value={description} onChange={(event) => setDescription(event.target.value)} placeholder="e.g. Weekly groceries" required />
          </label>
          <label>
            Category
            <select value={category} onChange={(event) => setCategory(event.target.value as (typeof expenseCategories)[number])}>
              {expenseCategories.map((expenseCategory) => <option key={expenseCategory}>{expenseCategory}</option>)}
            </select>
          </label>
          <label>
            Amount
            <input type="number" min="0.01" step="0.01" value={amount} onChange={(event) => setAmount(event.target.value)} placeholder="₦0.00" required />
          </label>
          <label>
            Paid from
            <select value={accountId} onChange={(event) => setAccountId(event.target.value)} required>
              <option value="">Select account</option>
              {data.accounts.map((account) => <option key={account.id} value={account.id}>{account.name}</option>)}
            </select>
          </label>
          <label>
            Date
            <input type="date" value={date} onChange={(event) => setDate(event.target.value)} required />
          </label>
          <button className="primary-button" type="submit" disabled={data.accounts.length === 0 || Number(amount) <= 0}>
            <Plus size={16} /> Add expense
          </button>
        </form>

        <section className="panel finance-list">
          <div className="panel-heading">
            <div>
              <h2>Expense history</h2>
              <p>{data.expenses.length} expense{data.expenses.length === 1 ? "" : "s"} recorded</p>
            </div>
            <strong className="expense-total">
              {formatNaira(data.expenses.reduce((total, expense) => total + expense.amount, 0))}
            </strong>
          </div>
          {data.expenses.length === 0 ? (
            <p className="inline-empty">No expenses yet. Add one to start tracking your spending.</p>
          ) : (
            <div className="expense-list">
              {data.expenses.map((expense) => {
                const account = data.accounts.find((item) => item.id === expense.accountId);
                return (
                  <article className="expense-row" key={expense.id}>
                    <div className="expense-category-mark">{expense.category.slice(0, 1)}</div>
                    <div className="expense-row-info">
                      <strong>{expense.description}</strong>
                      <span>{expense.category} · {expense.date} · {account?.name || "Account removed"}</span>
                    </div>
                    <strong className="expense-row-amount">-{formatNaira(expense.amount)}</strong>
                    <button
                      type="button"
                      className="icon-button"
                      aria-label={`Remove ${expense.description}`}
                      onClick={() => removeExpense(expense)}
                    >
                      <Trash2 size={15} />
                    </button>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
