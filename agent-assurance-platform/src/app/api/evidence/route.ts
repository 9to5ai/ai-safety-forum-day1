import { NextResponse } from "next/server";
import { listEvidence } from "@/lib/evidence";
export function GET(request: Request) { const url = new URL(request.url); return NextResponse.json(listEvidence(undefined, { agentId: url.searchParams.get("agentId") || undefined, disposition: url.searchParams.get("disposition") || undefined, eventType: url.searchParams.get("eventType") || undefined })); }

