import { useRef, useState } from "react";
import { parsePortfolioCsv, type PortfolioCsvPreview } from "@/lib/csv";

export function PortfolioImport({ onConfirm }: { onConfirm: (preview: PortfolioCsvPreview) => void }) {
  const [preview, setPreview] = useState<PortfolioCsvPreview | null>(null);
  const [error, setError] = useState("");
  const readSequence = useRef(0);
  async function read(file: File | undefined) {
    const sequence = ++readSequence.current;
    setError(""); setPreview(null);
    if (!file) return;
    if (file.size > 256 * 1024) { setError("CSV files must be 256 KB or smaller."); return; }
    try {
      const nextPreview = parsePortfolioCsv(await file.text());
      if (sequence === readSequence.current) setPreview(nextPreview);
    } catch (caught) {
      if (sequence === readSequence.current) setError(caught instanceof Error ? caught.message : "Unable to read this CSV.");
    }
  }
  return (
    <details className="import-panel">
      <summary>Import holdings from CSV</summary>
      <p>Preview-only until you confirm. Use <code>label,assetClass,value</code>; supported classes are cash, equities and bonds.</p>
      <label className="file-label">Choose CSV<input type="file" accept=".csv,text/csv" onChange={(event) => void read(event.target.files?.[0])} /></label>
      {error && <p className="error" role="alert">{error}</p>}
      {preview && <div className="csv-preview"><strong>{preview.rows.length} rows · A${preview.total.toLocaleString("en-AU")}</strong><ul>{preview.rows.slice(0, 5).map((row) => <li key={`${row.label}-${row.assetClass}`}>{row.label} · {row.assetClass} · A${row.value.toLocaleString("en-AU")}</li>)}</ul><button type="button" className="secondary" onClick={() => onConfirm(preview)}>Replace example portfolio</button></div>}
    </details>
  );
}
