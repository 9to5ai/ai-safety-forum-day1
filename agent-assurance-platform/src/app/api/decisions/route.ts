import { NextResponse } from "next/server";
import { decide, DecisionError } from "@/lib/decisions";
import { assertLocalMutation, RequestGuardError } from "@/lib/request-guard";

export async function POST(request: Request) {
  try { assertLocalMutation(request); return NextResponse.json(await decide(await request.json()), { status: 201 }); }
  catch (error) { const status = error instanceof DecisionError || error instanceof RequestGuardError ? error.status : 422; return NextResponse.json({ error: error instanceof Error ? error.message : "Decision failed" }, { status }); }
}

