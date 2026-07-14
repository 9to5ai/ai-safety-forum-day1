import type { FrontierPoint } from "@/lib/quant/simulation";

export function EfficientFrontier({ points }: { points: FrontierPoint[] }) {
  const x = (risk: number) => 45 + risk * 2500;
  const y = (ret: number) => 245 - ret * 2200;
  return <figure className="frontier"><svg viewBox="0 0 520 290" role="img" aria-labelledby="frontier-title frontier-desc"><title id="frontier-title">Illustrative opportunity space</title><desc id="frontier-desc">Expected real return increases vertically and volatility increases horizontally. A table provides exact values.</desc><line x1="45" x2="495" y1="245" y2="245"/><line x1="45" x2="45" y1="20" y2="245"/><text x="270" y="280" textAnchor="middle">Annualised volatility →</text><text transform="translate(15 150) rotate(-90)" textAnchor="middle">Expected real return →</text><polyline points={points.map((point) => `${x(point.annualizedVolatility)},${y(point.expectedRealReturn)}`).join(" ")} /><g>{points.map((point, index) => <circle key={point.id} cx={x(point.annualizedVolatility)} cy={y(point.expectedRealReturn)} r={index % 4 === 0 ? 6 : 3} tabIndex={0}><title>{point.name}: {(point.expectedRealReturn * 100).toFixed(1)}% return, {(point.annualizedVolatility * 100).toFixed(1)}% volatility</title></circle>)}</g></svg><figcaption>Each point is a broad-asset allocation—not a financial product. Focus a point for exact values.</figcaption></figure>;
}
