import { NextResponse } from "next/server";
import { runEvaluation } from "@/lib/evaluations";
import { assertLocalMutation, RequestGuardError } from "@/lib/request-guard";
export async function POST(request: Request, { params }: { params: Promise<{ suiteId: string }> }) { try { assertLocalMutation(request); const { suiteId } = await params; return NextResponse.json(await runEvaluation(suiteId), { status: 201 }); } catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "Evaluation failed" }, { status: error instanceof RequestGuardError ? error.status : 422 }); } }
