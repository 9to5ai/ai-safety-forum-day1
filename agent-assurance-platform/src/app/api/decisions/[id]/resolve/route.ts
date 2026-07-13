import { NextResponse } from "next/server";
import { database } from "@/lib/db";
import { resolveDecision } from "@/lib/evidence";
import { assertLocalMutation, RequestGuardError } from "@/lib/request-guard";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) { try { assertLocalMutation(request); const { id } = await params; return NextResponse.json(resolveDecision(database(), id, await request.json()), { status: 201 }); } catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "Resolution failed" }, { status: error instanceof RequestGuardError ? error.status : 422 }); } }
