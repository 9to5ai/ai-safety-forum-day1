import type { FinancialTwin } from "@/lib/types";

interface Props { twin: FinancialTwin; onChange: (twin: FinancialTwin) => void; }
const money = (value: number, source: FinancialTwin["goal"]["target"]) => ({ ...source, amount: value });

export function GoalTwinForm({ twin, onChange }: Props) {
  return (
    <section className="workspace-section" id="stage-2" aria-labelledby="twin-title">
      <div className="section-heading"><p className="eyebrow">02 · Financial twin</p><h2 id="twin-title">Your financial twin</h2><p>Start with a fictional profile. Edit the decision variables that matter most; all values remain in this browser session.</p></div>
      <div className="field-grid">
        <label>Goal name<input value={twin.goal.name} maxLength={120} onChange={(event) => onChange({ ...twin, goal: { ...twin.goal, name: event.target.value } })} /></label>
        <label>Goal amount (A$)<input type="number" min="10000" max="100000000" step="10000" value={twin.goal.target.amount} onChange={(event) => onChange({ ...twin, goal: { ...twin.goal, target: money(Number(event.target.value), twin.goal.target) } })} /></label>
        <label>Time horizon (years)<input type="number" min="1" max="60" value={twin.goal.horizonYears} onChange={(event) => onChange({ ...twin, goal: { ...twin.goal, horizonYears: Number(event.target.value) } })} /></label>
        <label>Annual contribution (A$)<input type="number" min="0" max="1000000" step="1000" value={twin.portfolio.annualContribution.amount} onChange={(event) => onChange({ ...twin, portfolio: { ...twin.portfolio, annualContribution: money(Number(event.target.value), twin.portfolio.annualContribution) } })} /></label>
        <label>Liquidity reserve (A$)<input type="number" min="0" max="10000000" step="1000" value={twin.constraints.requiredLiquidity.amount} onChange={(event) => onChange({ ...twin, constraints: { ...twin.constraints, requiredLiquidity: money(Number(event.target.value), twin.constraints.requiredLiquidity) } })} /></label>
        <label>Maximum drawdown ({Math.round(twin.constraints.maximumAcceptableDrawdown * 100)}%)<input aria-label="Maximum acceptable drawdown" type="range" min="10" max="50" step="1" value={twin.constraints.maximumAcceptableDrawdown * 100} onChange={(event) => onChange({ ...twin, constraints: { ...twin.constraints, maximumAcceptableDrawdown: Number(event.target.value) / 100 } })} /></label>
      </div>
      <div className="balance-strip">
        <span><small>Investable portfolio</small>A${(twin.portfolio.cash.amount + twin.portfolio.equities.amount + twin.portfolio.etfs.amount + twin.portfolio.bonds.amount).toLocaleString("en-AU")}</span>
        <span><small>Superannuation wrapper</small>A${twin.superannuation.balance.amount.toLocaleString("en-AU")}</span>
        <span><small>Property context</small>A${twin.context.propertyValue.amount.toLocaleString("en-AU")}<em>Excluded from investable wealth</em></span>
      </div>
    </section>
  );
}
