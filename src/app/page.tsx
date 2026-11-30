"use client";

import { Activity, ArrowDownLeft, ArrowUpRight, CircleDollarSign, PiggyBank, Wallet } from "lucide-react";
import { MetricCard } from "@/components/dashboard/metric-card";
import { EmptyState } from "@/components/dashboard/empty-state";
import { formatNaira } from "@/lib/format-currency";
import { useFinanceStore } from "@/lib/finance-store";

export default function DashboardPage() {
  const [data] = useFinanceStore();
  const totalBalance = data.accounts.reduce((total, account) => total + account.balance, 0);
  const income = data.income.reduce((total, entry) => total + entry.amount, 0);
  const savings = data.goals.reduce((total, goal) => total + goal.currentAmount, 0);

  return (
    <div className="page-stack">
      <header className="page-heading">
        <div>
          <p className="eyebrow">OVERVIEW</p>
          <h1>Dashboard</h1>
          <p className="page-description">
            A clear view of your finances, all in one place.
          </p>
        </div>
        <div className="snapshot-pill">
          <span className="status-dot" />
          Your financial snapshot
        </div>
      </header>

      <section aria-label="Financial summary" className="metric-grid">
        <MetricCard
          title="Total balance"
          amount={formatNaira(totalBalance)}
          icon={Wallet}
          tone="green"
          detail="Across all accounts"
        />
        <MetricCard
          title="Income"
          amount={formatNaira(income)}
          icon={ArrowDownLeft}
          tone="blue"
          detail="Recorded income"
        />
        <MetricCard
          title="Expenses"
          amount={formatNaira(0)}
          icon={ArrowUpRight}
          tone="orange"
          detail="Recorded expenses"
        />
        <MetricCard
          title="Savings"
          amount={formatNaira(savings)}
          icon={PiggyBank}
          tone="purple"
          detail="Set aside"
        />
        <MetricCard
          title="Available spending"
          amount={formatNaira(totalBalance - savings)}
          icon={CircleDollarSign}
          tone="teal"
          detail="Balance after savings"
          featured
        />
      </section>

      <section className="dashboard-panels" aria-label="Financial activity">
        <div className="panel activity-panel">
          <div className="panel-heading">
            <div>
              <h2>Financial activity</h2>
              <p>Income and expenses will appear here as you add data.</p>
            </div>
            <span className="panel-icon"><Activity size={18} /></span>
          </div>
          <EmptyState
            title="No activity to show yet"
            description="Once you connect an account or record an entry, your financial activity will show here."
          />
        </div>

        <div className="panel getting-started-panel">
          <div className="panel-heading">
            <div>
              <h2>Get started</h2>
              <p>Your workspace is ready when you are.</p>
            </div>
          </div>
          <div className="setup-step">
            <span className="step-number">1</span>
            <div>
              <h3>Set up your accounts</h3>
              <p>Bring your financial accounts into one view.</p>
            </div>
          </div>
          <div className="setup-step">
            <span className="step-number">2</span>
            <div>
              <h3>Track your cash flow</h3>
              <p>See how money moves in and out over time.</p>
            </div>
          </div>
          <div className="setup-step">
            <span className="step-number">3</span>
            <div>
              <h3>Plan what matters</h3>
              <p>Organize savings, goals, and investments.</p>
            </div>
          </div>
        </div>
      </section>

      <footer className="dashboard-footnote">
        <span className="footnote-mark">₦</span>
        <p>All amounts are shown in Nigerian Naira.</p>
      </footer>
    </div>
  );
}
