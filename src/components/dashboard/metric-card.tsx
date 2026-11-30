import type { LucideIcon } from "lucide-react";

type MetricCardProps = {
  title: string;
  amount: string;
  icon: LucideIcon;
  tone: "green" | "blue" | "orange" | "purple" | "teal";
  detail: string;
  featured?: boolean;
};

export function MetricCard({
  title,
  amount,
  icon: Icon,
  tone,
  detail,
  featured = false,
}: MetricCardProps) {
  return (
    <article className={`metric-card${featured ? " metric-card-featured" : ""}`}>
      <div className="metric-card-top">
        <span className={`metric-icon metric-icon-${tone}`}>
          <Icon size={19} strokeWidth={1.9} aria-hidden="true" />
        </span>
        <span className="metric-detail">{detail}</span>
      </div>
      <p className="metric-title">{title}</p>
      <p className="metric-amount">{amount}</p>
    </article>
  );
}
