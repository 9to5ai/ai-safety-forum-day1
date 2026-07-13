export default function MetricCard({ label, value, detail, tone = "neutral" }: { label: string; value: string | number; detail: string; tone?: "neutral" | "good" | "warn" | "bad" }) {
  return <article className={`metricCard ${tone}`}><div className="metricLabel"><span>{label}</span><i /></div><strong>{value}</strong><p>{detail}</p></article>;
}

