import { NextResponse } from "next/server";
import { verifyEvidenceChain } from "@/lib/evidence";
export function GET() { return NextResponse.json(verifyEvidenceChain()); }

