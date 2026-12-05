"use client";

import { use, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowDownLeft,
  ArrowLeft,
  ArrowUpRight,
  PiggyBank,
  Plus,
  Target,
  Trash2,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { MetricCard } from "@/components/dashboard/metric-card";
import { navigationItems } from "@/components/layout/navigation-items";
import { useFinanceStore } from "@/lib/finance-store";
import { formatNaira } from "@/lib/format-currency";
import type { AllocationSplit, BankAccount, ExpenseEntry, FinancialGoal, MoneyAllocation } from "@/types/finance";

const sectionItems = navigationItems.filter((item) => item.href !== "/");

function makeId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

const fixedAllocationPlan = [
  { name: "Business", percentage: 40 },
  { name: "Upkeep", percentage: 30 },
  { name: "Investment", percentage: 20 },
  { name: "Savings", percentage: 10 },
] as const;

type FixedAllocationName = (typeof fixedAllocationPlan)[number]["name"];
type AllocationDestinations = Record<FixedAllocationName, string>;

function hasCompleteAllocationPlan(allocations: MoneyAllocation[], accounts: BankAccount[]) {
  return allocations.length === fixedAllocationPlan.length
    && fixedAllocationPlan.every((bucket) => {
      const allocation = allocations.find((item) => item.name === bucket.name);
      return allocation?.percentage === bucket.percentage
        && accounts.some((account) => account.id === allocation.accountId);
    });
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
  if (section === "investments") {
    return <InvestmentsPage itemLabel={item.label} data={data} setData={setData} />;
  }
  if (section === "savings") {
    return <SavingsPage itemLabel={item.label} data={data} setData={setData} />;
  }
  if (section === "reports") {
    return <ReportsPage itemLabel={item.label} data={data} setData={setData} />;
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

function SavingsPage({ itemLabel, data }: StoreProps) {
  const savingsAllocation = data.allocations.find((allocation) => allocation.name === "Savings");
  const savingsActivity = data.income.flatMap((entry) =>
    entry.splits.flatMap((split, index) => split.name === "Savings"
      ? [{
          id: `${entry.id}-${split.accountId}-${index}`,
          source: entry.source,
          date: entry.date,
          amount: split.amount,
          accountId: split.accountId,
          accountName: split.accountName,
        }]
      : []),
  ).sort((first, second) => second.date.localeCompare(first.date));
  const totalContributions = savingsActivity.reduce((total, entry) => total + entry.amount, 0);
  const goalsSaved = data.goals.reduce((total, goal) => total + goal.currentAmount, 0);
  const savingsAccountIds = new Set([
    ...data.accounts.filter((account) => account.type === "Savings").map((account) => account.id),
    ...(savingsAllocation ? [savingsAllocation.accountId] : []),
    ...savingsActivity.map((entry) => entry.accountId),
  ]);
  const savingsAccounts = data.accounts.filter((account) => savingsAccountIds.has(account.id));
  const savingsAccountBalance = savingsAccounts.reduce((total, account) => total + account.balance, 0);

  return (
    <div className="page-stack">
      <PageHeader label={itemLabel} description="See the money set aside through your income plan and track progress toward your goals." />
      <section className="metric-grid savings-metric-grid" aria-label="Savings summary">
        <MetricCard title="Saved through your plan" amount={formatNaira(totalContributions)} icon={PiggyBank} tone="purple" detail="Recorded Savings allocations" />
        <MetricCard title="Savings account balance" amount={formatNaira(savingsAccountBalance)} icon={Wallet} tone="green" detail={`${savingsAccounts.length} account${savingsAccounts.length === 1 ? "" : "s"}`} />
        <MetricCard title="Progress in goals" amount={formatNaira(goalsSaved)} icon={Target} tone="teal" detail={`${data.goals.length} goal${data.goals.length === 1 ? "" : "s"} tracked`} />
      </section>

      <section className="savings-panels" aria-label="Savings details">
        <div className="panel savings-panel">
          <div className="panel-heading">
            <div>
              <h2>Your goals</h2>
              <p>Progress recorded against each target.</p>
            </div>
            <Link href="/financial-goals" className="section-action">Manage goals</Link>
          </div>
          {data.goals.length === 0 ? (
            <div className="section-empty">
              <p>Create a financial goal to track a target amount and progress.</p>
              <Link href="/financial-goals" className="back-link">Create a goal</Link>
            </div>
          ) : (
            <div className="goal-grid savings-goal-grid">
              {data.goals.map((goal) => {
                const account = data.accounts.find((item) => item.id === goal.accountId);
                const progress = goal.targetAmount > 0
                  ? Math.min((goal.currentAmount / goal.targetAmount) * 100, 100)
                  : 0;
                return (
                  <article className="goal-card" key={goal.id}>
                    <div className="goal-card-heading">
                      <div><span className="goal-status">SAVINGS GOAL</span><h3>{goal.name}</h3></div>
                    </div>
                    <div className="goal-amount"><strong>{formatNaira(goal.currentAmount)}</strong><span>of {formatNaira(goal.targetAmount)}</span></div>
                    <div className="progress-track"><span style={{ width: `${progress}%` }} /></div>
                    <div className="goal-meta"><span>{account?.name || "Account removed"}</span><span>{progress.toFixed(0)}%</span></div>
                    {goal.targetDate && <p className="savings-goal-date">Target date: {goal.targetDate}</p>}
                  </article>
                );
              })}
            </div>
          )}
        </div>

        <div className="panel savings-panel">
          <div className="panel-heading">
            <div>
              <h2>Savings destinations</h2>
              <p>Current balances in savings accounts and your Savings allocation destination.</p>
            </div>
          </div>
          {savingsAccounts.length === 0 ? (
            <div className="section-empty">
              <p>Choose an account for the Savings portion of your income plan.</p>
              <Link href="/allocations" className="back-link">Set up allocations</Link>
            </div>
          ) : (
            <>
              <div className="savings-account-list">
                {savingsAccounts.map((account) => (
                  <article className="savings-account-row" key={account.id}>
                    <div><strong>{account.name}</strong><span>{account.type} account</span></div>
                    <strong>{formatNaira(account.balance)}</strong>
                  </article>
                ))}
              </div>
              <p className="savings-note">Account balances include all money in each account, including other allocations or spending.</p>
            </>
          )}
        </div>
      </section>

      <section className="panel savings-panel">
        <div className="panel-heading">
          <div>
            <h2>Recent savings contributions</h2>
            <p>Income amounts routed to the Savings portion of your plan.</p>
          </div>
          <Link href="/income" className="section-action">View income</Link>
        </div>
        {savingsActivity.length === 0 ? (
          <div className="section-empty">
            <p>No Savings allocations have been recorded yet.</p>
            <Link href="/income" className="back-link">Record income</Link>
          </div>
        ) : (
          <div className="income-history-list">
            {savingsActivity.slice(0, 6).map((entry) => (
              <article className="income-history-row" key={entry.id}>
                <div><h3>{entry.source}</h3><p>{entry.date} · {entry.accountName}</p></div>
                <strong>{formatNaira(entry.amount)}</strong>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function ReportsPage({ itemLabel, data }: StoreProps) {
  const today = new Date();
  const months = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(today.getFullYear(), today.getMonth() - 5 + index, 1);
    return {
      key: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`,
      label: date.toLocaleDateString("en-NG", { month: "short" }),
      income: 0,
      expenses: 0,
    };
  });
  const monthMap = new Map(months.map((month) => [month.key, month]));
  const income = data.income.filter((entry) => monthMap.has(entry.date.slice(0, 7)));
  const expenses = data.expenses.filter((entry) => monthMap.has(entry.date.slice(0, 7)));

  for (const entry of income) {
    const month = monthMap.get(entry.date.slice(0, 7));
    if (month) month.income += entry.amount;
  }
  for (const entry of expenses) {
    const month = monthMap.get(entry.date.slice(0, 7));
    if (month) month.expenses += entry.amount;
  }

  const totalIncome = income.reduce((total, entry) => total + entry.amount, 0);
  const totalExpenses = expenses.reduce((total, entry) => total + entry.amount, 0);
  const netCashFlow = totalIncome - totalExpenses;
  const maxMonthlyAmount = Math.max(0, ...months.flatMap((month) => [month.income, month.expenses]));
  const categoryTotals = expenses.reduce((totals, entry) => {
    totals.set(entry.category, (totals.get(entry.category) || 0) + entry.amount);
    return totals;
  }, new Map<string, number>());
  const categories = [...categoryTotals.entries()].sort((first, second) => second[1] - first[1]);
  const allocationTotals = income.reduce((totals, entry) => {
    for (const split of entry.splits) {
      totals.set(split.name, (totals.get(split.name) || 0) + split.amount);
    }
    return totals;
  }, new Map<string, number>());
  const allocations = ["Business", "Upkeep", "Investment", "Savings"]
    .map((name) => ({ name, amount: allocationTotals.get(name) || 0 }))
    .filter((allocation) => allocation.amount > 0);

  return (
    <div className="page-stack">
      <PageHeader label={itemLabel} description="Review income, spending, and allocation trends for the last six months." />
      <section className="metric-grid report-metric-grid" aria-label="Six-month financial summary">
        <MetricCard title="Income" amount={formatNaira(totalIncome)} icon={ArrowDownLeft} tone="blue" detail="Last 6 months" />
        <MetricCard title="Expenses" amount={formatNaira(totalExpenses)} icon={Wallet} tone="orange" detail="Last 6 months" />
        <MetricCard title="Net cash flow" amount={formatNaira(netCashFlow)} icon={PiggyBank} tone="green" detail="Income minus expenses" />
      </section>

      <section className="panel report-panel">
        <div className="panel-heading">
          <div>
            <h2>Income and expenses</h2>
            <p>Monthly comparison for the last six months.</p>
          </div>
          <div className="report-legend" aria-hidden="true">
            <span><i className="report-legend-income" />Income</span>
            <span><i className="report-legend-expenses" />Expenses</span>
          </div>
        </div>
        <div
          className="report-chart"
          role="img"
          aria-label={`Monthly income and expenses: ${months.map((month) => `${month.label}: income ${formatNaira(month.income)}, expenses ${formatNaira(month.expenses)}`).join("; ")}`}
        >
          {months.map((month) => (
            <div className="report-month" key={month.key}>
              <div className="report-bar-group">
                <span
                  className="report-bar report-bar-income"
                  style={{ height: maxMonthlyAmount ? `${Math.max(3, month.income / maxMonthlyAmount * 100)}%` : "0%" }}
                />
                <span
                  className="report-bar report-bar-expenses"
                  style={{ height: maxMonthlyAmount ? `${Math.max(3, month.expenses / maxMonthlyAmount * 100)}%` : "0%" }}
                />
              </div>
              <span className="report-month-label">{month.label}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="reports-grid" aria-label="Spending and income allocation details">
        <div className="panel report-panel">
          <div className="panel-heading">
            <div><h2>Spending by category</h2><p>Recorded expenses for the last six months.</p></div>
          </div>
          {categories.length === 0 ? (
            <p className="inline-empty report-empty">No expenses recorded during this period.</p>
          ) : (
            <div className="report-breakdown-list">
              {categories.map(([category, amount]) => {
                const share = totalExpenses > 0 ? amount / totalExpenses * 100 : 0;
                return (
                  <article className="report-breakdown-row" key={category}>
                    <div className="report-breakdown-heading"><strong>{category}</strong><span>{formatNaira(amount)} · {share.toFixed(0)}%</span></div>
                    <div className="report-progress-track"><span style={{ width: `${share}%` }} /></div>
                  </article>
                );
              })}
            </div>
          )}
        </div>

        <div className="panel report-panel">
          <div className="panel-heading">
            <div><h2>Income allocation</h2><p>Amounts routed by your plan during this period.</p></div>
          </div>
          {allocations.length === 0 ? (
            <p className="inline-empty report-empty">No allocated income recorded during this period.</p>
          ) : (
            <div className="report-breakdown-list">
              {allocations.map((allocation) => {
                const share = totalIncome > 0 ? allocation.amount / totalIncome * 100 : 0;
                return (
                  <article className="report-breakdown-row" key={allocation.name}>
                    <div className="report-breakdown-heading"><strong>{allocation.name}</strong><span>{formatNaira(allocation.amount)} · {share.toFixed(0)}%</span></div>
                    <div className="report-progress-track allocation-progress-track"><span style={{ width: `${share}%` }} /></div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>
      <p className="report-footnote">Reports use the dates and amounts recorded in your Pennywise account.</p>
    </div>
  );
}

function InvestmentsPage({ itemLabel, data }: StoreProps) {
  const investmentAllocation = data.allocations.find((allocation) => allocation.name === "Investment");
  const contributions = data.income.flatMap((entry) =>
    entry.splits.flatMap((split, index) => split.name === "Investment"
      ? [{
          id: `${entry.id}-${split.accountId}-${index}`,
          source: entry.source,
          date: entry.date,
          amount: split.amount,
          accountId: split.accountId,
          accountName: split.accountName,
        }]
      : []),
  ).sort((first, second) => second.date.localeCompare(first.date));
  const totalContributions = contributions.reduce((total, entry) => total + entry.amount, 0);
  const investmentAccountIds = new Set([
    ...data.accounts.filter((account) => account.type === "Investment").map((account) => account.id),
    ...(investmentAllocation ? [investmentAllocation.accountId] : []),
    ...contributions.map((entry) => entry.accountId),
  ]);
  const investmentAccounts = data.accounts.filter((account) => investmentAccountIds.has(account.id));
  const investmentAccountBalance = investmentAccounts.reduce((total, account) => total + account.balance, 0);

  return (
    <div className="page-stack">
      <PageHeader
        label={itemLabel}
        description="Keep investment destinations and the money routed to them together in one view."
      />
      <section className="metric-grid investment-metric-grid" aria-label="Investment summary">
        <MetricCard
          title="Allocated to investments"
          amount={formatNaira(totalContributions)}
          icon={TrendingUp}
          tone="blue"
          detail="Recorded Investment portions"
        />
        <MetricCard
          title="Investment account balance"
          amount={formatNaira(investmentAccountBalance)}
          icon={Wallet}
          tone="green"
          detail={`${investmentAccounts.length} destination account${investmentAccounts.length === 1 ? "" : "s"}`}
        />
        <MetricCard
          title="Income allocation"
          amount={investmentAllocation ? `${investmentAllocation.percentage}%` : "20%"}
          icon={ArrowDownLeft}
          tone="teal"
          detail={investmentAllocation ? "Current plan" : "Fixed plan · choose an account"}
        />
      </section>

      <section className="investment-panels" aria-label="Investment details">
        <div className="panel investment-panel">
          <div className="panel-heading">
            <div>
              <h2>Investment accounts</h2>
              <p>Accounts marked Investment or used as an Investment destination.</p>
            </div>
            <Link href="/accounts" className="section-action">Manage accounts</Link>
          </div>
          {investmentAccounts.length === 0 ? (
            <div className="section-empty">
              <p>Add an Investment account or choose an account for the Investment portion of your income plan.</p>
              <div className="investment-actions">
                <Link href="/accounts" className="back-link">Add an account</Link>
                <Link href="/allocations" className="back-link">Set allocation</Link>
              </div>
            </div>
          ) : (
            <>
              <div className="investment-account-list">
                {investmentAccounts.map((account) => (
                  <article className="investment-account-row" key={account.id}>
                    <div><strong>{account.name}</strong><span>{account.type} account</span></div>
                    <strong>{formatNaira(account.balance)}</strong>
                  </article>
                ))}
              </div>
              <p className="investment-note">
                Balances show the full account amount. If an account receives other allocation portions, those funds are included too.
              </p>
            </>
          )}
        </div>

        <div className="panel investment-panel">
          <div className="panel-heading">
            <div>
              <h2>Investment allocation</h2>
              <p>Income routed to your Investment destination.</p>
            </div>
            <Link href="/allocations" className="section-action">Manage plan</Link>
          </div>
          <div className="investment-plan-card">
            <span className="investment-plan-percent">{investmentAllocation?.percentage ?? 20}%</span>
            <div>
              <strong>Investment portion</strong>
              <span>
                {investmentAllocation
                  ? investmentAccounts.find((account) => account.id === investmentAllocation.accountId)?.name
                    || "Destination account unavailable"
                  : "Choose an account in Allocations"}
              </span>
            </div>
          </div>
          <p className="investment-note">
            Pennywise tracks contributions and account balances. It does not currently track asset prices, portfolio value, or investment returns.
          </p>
        </div>
      </section>

      <section className="panel investment-panel">
        <div className="panel-heading">
          <div>
            <h2>Recent investment contributions</h2>
            <p>Recorded income routed to the Investment portion.</p>
          </div>
          <Link href="/income" className="section-action">View income</Link>
        </div>
        {contributions.length === 0 ? (
          <div className="section-empty">
            <p>No investment contributions have been recorded yet.</p>
            <Link href={investmentAllocation ? "/income" : "/allocations"} className="back-link">
              {investmentAllocation ? "Record income" : "Set up allocations"}
            </Link>
          </div>
        ) : (
          <div className="income-history-list">
            {contributions.slice(0, 6).map((entry) => (
              <article className="income-history-row" key={entry.id}>
                <div><h3>{entry.source}</h3><p>{entry.date} · {entry.accountName}</p></div>
                <strong>{formatNaira(entry.amount)}</strong>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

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
  const [contributionAmounts, setContributionAmounts] = useState<Record<string, string>>({});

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

  function recordContribution(event: FormEvent<HTMLFormElement>, goalId: string) {
    event.preventDefault();
    const amount = Number(contributionAmounts[goalId]);
    if (!Number.isFinite(amount) || amount <= 0) return;

    setData((current) => ({
      ...current,
      goals: current.goals.map((goal) => goal.id === goalId
        ? { ...goal, currentAmount: Math.round((goal.currentAmount + amount) * 100) / 100 }
        : goal),
    }));
    setContributionAmounts((current) => ({ ...current, [goalId]: "" }));
  }

  return (
    <div className="page-stack">
      <PageHeader label={itemLabel} description="Track your targets and record contributions as you save. Contributions update goal progress, not account balances." />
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
                    <form className="goal-contribution-form" onSubmit={(event) => recordContribution(event, goal.id)}>
                      <input
                        aria-label={`Contribution amount for ${goal.name}`}
                        type="number"
                        min="0.01"
                        step="0.01"
                        value={contributionAmounts[goal.id] ?? ""}
                        onChange={(event) => setContributionAmounts((current) => ({
                          ...current,
                          [goal.id]: event.target.value,
                        }))}
                        placeholder="Amount"
                        required
                      />
                      <button className="primary-button" type="submit">Add contribution</button>
                    </form>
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
  function existingAccount(name: FixedAllocationName) {
    const accountId = data.allocations.find((allocation) => allocation.name === name)?.accountId;
    return data.accounts.some((account) => account.id === accountId) ? accountId ?? "" : "";
  }

  const [destinations, setDestinations] = useState<AllocationDestinations>(() => ({
    Business: existingAccount("Business"),
    Upkeep: existingAccount("Upkeep"),
    Investment: existingAccount("Investment"),
    Savings: existingAccount("Savings"),
  }));
  const [saveNotice, setSaveNotice] = useState("");
  const configuredCount = fixedAllocationPlan.filter((bucket) =>
    data.accounts.some((account) => account.id === destinations[bucket.name]),
  ).length;
  const hasSavedPlan = hasCompleteAllocationPlan(data.allocations, data.accounts)
    && fixedAllocationPlan.every((bucket) =>
      data.allocations.find((allocation) => allocation.name === bucket.name)?.accountId
        === destinations[bucket.name],
    );

  function saveAllocationPlan(event: FormEvent) {
    event.preventDefault();
    if (configuredCount !== fixedAllocationPlan.length) return;

    const allocations = fixedAllocationPlan.map((bucket): MoneyAllocation => {
      const existing = data.allocations.find((allocation) => allocation.name === bucket.name);
      return {
        id: existing?.id ?? makeId("allocation"),
        name: bucket.name,
        percentage: bucket.percentage,
        accountId: destinations[bucket.name],
        ...(existing?.goalId ? { goalId: existing.goalId } : {}),
      };
    });

    setData((current) => ({ ...current, allocations }));
    setSaveNotice("Your 40/30/20/10 allocation plan is saved.");
  }

  return (
    <div className="page-stack">
      <PageHeader
        label={itemLabel}
        description="Every income entry is divided into your fixed business, upkeep, investment, and savings portions."
      />
      <div className="allocation-summary">
        <span>Fixed income plan</span>
        <strong>{configuredCount} of 4 destinations selected</strong>
        <div className="allocation-total-track">
          <span style={{ width: `${(configuredCount / fixedAllocationPlan.length) * 100}%` }} />
        </div>
      </div>
      <div className="finance-layout">
        <form className="panel finance-form allocation-form" onSubmit={saveAllocationPlan}>
          <h2>Choose destination accounts</h2>
          <p className="allocation-form-description">The percentages stay fixed. Select a bank account for each portion.</p>
          {data.accounts.length === 0 && <p className="form-warning">Add a bank account before setting your allocation destinations.</p>}
          {fixedAllocationPlan.map((bucket) => (
            <div className="allocation-destination" key={bucket.name}>
              <div className="allocation-percentage">{bucket.percentage}%</div>
              <div className="allocation-destination-info">
                <strong>{bucket.name}</strong>
                <span>of every income entry</span>
              </div>
              <select
                aria-label={`Bank account for ${bucket.name}`}
                value={destinations[bucket.name]}
                onChange={(event) => {
                  setDestinations((current) => ({ ...current, [bucket.name]: event.target.value }));
                  setSaveNotice("");
                }}
                required
              >
                <option value="">Select account</option>
                {data.accounts.map((account) => (
                  <option key={account.id} value={account.id}>{account.name}</option>
                ))}
              </select>
            </div>
          ))}
          <button
            className="primary-button"
            type="submit"
            disabled={data.accounts.length === 0 || configuredCount !== fixedAllocationPlan.length || hasSavedPlan}
          >
            {hasSavedPlan ? "Plan saved" : "Save allocation plan"}
          </button>
          {saveNotice && <p className="allocation-save-notice" role="status">{saveNotice}</p>}
        </form>
        <section className="panel finance-list">
          <div className="panel-heading">
            <div>
              <h2>Allocation breakdown</h2>
              <p>Every income entry is fully assigned across these four portions.</p>
            </div>
          </div>
          <div className="allocation-list">
            {fixedAllocationPlan.map((bucket) => {
              const account = data.accounts.find((item) => item.id === destinations[bucket.name]);
              return (
                <article className="allocation-row" key={bucket.name}>
                  <div className="allocation-percentage">{bucket.percentage}%</div>
                  <div className="allocation-info">
                    <h3>{bucket.name}</h3>
                    <p>{account?.name || "Choose a destination account"}</p>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}

function calculateSplits(amount: number, data: StoreProps["data"]): AllocationSplit[] {
  const allocations = fixedAllocationPlan
    .map((bucket) => data.allocations.find((allocation) => allocation.name === bucket.name))
    .filter((allocation): allocation is MoneyAllocation => allocation !== undefined);
  const amountInCents = Math.round(amount * 100);
  let allocatedCents = 0;

  return allocations.map((allocation, index) => {
    const cents = index === allocations.length - 1
      ? amountInCents - allocatedCents
      : Math.round(amountInCents * allocation.percentage / 100);
    allocatedCents += cents;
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
}

function IncomePage({ itemLabel, data, setData }: StoreProps) {
  const [source, setSource] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const numericAmount = Number(amount) || 0;
  const allocationPlanReady = hasCompleteAllocationPlan(data.allocations, data.accounts);
  const splits = allocationPlanReady ? calculateSplits(numericAmount, data) : [];
  const allocatedPercentage = allocationPlanReady ? 100 : 0;
  const allocatedAmount = splits.reduce((sum, split) => sum + split.amount, 0);

  function addIncome(event: FormEvent) {
    event.preventDefault();
    if (!source.trim() || numericAmount <= 0) return;
    if (!allocationPlanReady || allocatedPercentage !== 100) return;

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
          {!allocationPlanReady && <p className="form-warning">Set all four destination accounts in Allocations before routing income.</p>}
          <label>Income source<input value={source} onChange={(event) => setSource(event.target.value)} placeholder="e.g. Monthly salary" required /></label>
          <label>Amount received<input type="number" min="0.01" step="0.01" value={amount} onChange={(event) => setAmount(event.target.value)} placeholder="₦0.00" required /></label>
          <label>Date<input type="date" value={date} onChange={(event) => setDate(event.target.value)} required /></label>
          <button className="primary-button" type="submit" disabled={numericAmount <= 0 || !allocationPlanReady}><Plus size={16} /> Divide income</button>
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
