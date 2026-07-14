import { buildMemo } from "@/lib/memo";
import type { CommitteeView } from "@/lib/committee";
import type { AtlasAnalysisResult } from "@/lib/quant/simulation";
import type { TrustReportData } from "@/lib/trust";
import type { AtlasData } from "@/lib/types";

function download(filename: string, content: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = document.createElement("a"); link.href = url; link.download = filename; link.click(); URL.revokeObjectURL(url);
}

export function MemoPanel({ data, analysis, committee, trust, stale }: { data: AtlasData; analysis: AtlasAnalysisResult; committee: CommitteeView[]; trust: TrustReportData; stale: boolean }) {
  const artifact = useMemo(
    () => buildMemo(data, analysis, committee, trust),
    [data, analysis, committee, trust],
  );
  return <section className="memo-panel" id="stage-5" aria-labelledby="memo-title"><div><p className="eyebrow">05 · Decision record</p><h2 id="memo-title">Leave with the reasoning—not just the result.</h2><p>The committee memo and versioned JSON snapshot are generated from the same immutable run. Downloads may contain sensitive values if you replace the example data.</p></div>{stale ? <p className="stale" role="status">Analysis out of date. Rerun before exporting this decision record.</p> : <div className="memo-actions"><button className="primary" type="button" onClick={() => download(artifact.memoFilename, artifact.markdown, "text/markdown")}>Download committee memo</button><button className="secondary" type="button" onClick={() => download(artifact.snapshotFilename, JSON.stringify(artifact.snapshot, null, 2), "application/json")}>Download reproduction snapshot</button></div>}</section>;
}
import { useMemo } from "react";
