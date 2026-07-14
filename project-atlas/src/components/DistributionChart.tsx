import type { StrategyResult } from "@/lib/quant/strategies";
const aud = (value: number) => `$${(value / 1_000_000).toFixed(1)}m`;

export function DistributionChart({ result }: { result: StrategyResult }) {
  const max = result.terminalWealth.p90 * 1.08;
  const x = (value: number) => 30 + (value / max) * 440;
  return <figure className="distribution"><svg viewBox="0 0 500 105" role="img" aria-labelledby="dist-title dist-desc"><title id="dist-title">Terminal wealth distribution</title><desc id="dist-desc">10th percentile {aud(result.terminalWealth.p10)}, median {aud(result.terminalWealth.p50)}, 90th percentile {aud(result.terminalWealth.p90)}.</desc><line x1="30" x2="470" y1="52" y2="52"/><line className="range" x1={x(result.terminalWealth.p10)} x2={x(result.terminalWealth.p90)} y1="52" y2="52"/><circle cx={x(result.terminalWealth.p10)} cy="52" r="5"/><circle className="median" cx={x(result.terminalWealth.p50)} cy="52" r="8"/><circle cx={x(result.terminalWealth.p90)} cy="52" r="5"/><text x={x(result.terminalWealth.p10)} y="82" textAnchor="middle">P10 {aud(result.terminalWealth.p10)}</text><text x={x(result.terminalWealth.p50)} y="23" textAnchor="middle">Median {aud(result.terminalWealth.p50)}</text><text x={x(result.terminalWealth.p90)} y="82" textAnchor="middle">P90 {aud(result.terminalWealth.p90)}</text></svg><figcaption>Illustrative real-dollar terminal wealth. The range is not a confidence interval or forecast.</figcaption></figure>;
}
