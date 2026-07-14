export function ProbabilityDial({ value }: { value: number }) {
  const pct = Math.round(value * 100);
  const circumference = 2 * Math.PI * 78;
  return <figure className="dial"><p className="dial-kicker">Modelled goal success</p><svg viewBox="0 0 190 190" role="img" aria-labelledby="dial-title dial-desc"><title id="dial-title">Modelled goal success: {pct}%</title><desc id="dial-desc">{pct} of every 100 seeded simulation paths reached the illustrative goal.</desc><circle cx="95" cy="95" r="78" className="dial-track"/><circle cx="95" cy="95" r="78" className="dial-value" strokeDasharray={`${circumference * value} ${circumference}`} /><text x="95" y="91" textAnchor="middle">{pct}%</text><text x="95" y="115" textAnchor="middle" className="dial-label">MODELLED SUCCESS</text></svg><figcaption>{pct} in 100 seeded paths reached the stated goal. Sampling and model uncertainty still apply.</figcaption></figure>;
}
