import { listEvidence, verifyEvidenceChain } from "@/lib/evidence";
export function GET() { return new Response(JSON.stringify({ exportedAt: new Date().toISOString(), identityNotice: "Local human names are asserted and not identity-verified.", integrityNotice: "The local hash chain detects unreconciled changes, not a privileged rewrite with recomputed hashes.", verification: verifyEvidenceChain(), events: listEvidence().reverse() }, null, 2), { headers: { "content-type": "application/json", "content-disposition": 'attachment; filename="aap-evidence-pack.json"' } }); }

