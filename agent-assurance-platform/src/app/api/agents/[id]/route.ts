import { NextResponse } from "next/server";
import { createAgentVersion, database, deactivateAgent, getAgent } from "@/lib/db";
import { agentConfigurationSchema } from "@/lib/validation";
import { assertLocalMutation, RequestGuardError } from "@/lib/request-guard";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) { const { id } = await params; const item = getAgent(database(), id); return item ? NextResponse.json(item) : NextResponse.json({ error: "Not found" }, { status: 404 }); }
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try { assertLocalMutation(request); const { id } = await params; const body = await request.json(); const current = getAgent(database(), id); if (!current) return NextResponse.json({ error: "Not found" }, { status: 404 }); if (body.expectedVersion !== current.currentVersion) return NextResponse.json({ error: "Stale agent version" }, { status: 409 }); return NextResponse.json(createAgentVersion(database(), id, agentConfigurationSchema.parse(body.configuration))); }
  catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "Update failed" }, { status: error instanceof RequestGuardError ? error.status : 422 }); }
}
export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) { try { assertLocalMutation(request); const { id } = await params; return NextResponse.json(deactivateAgent(database(), id)); } catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "Deactivate failed" }, { status: error instanceof RequestGuardError ? error.status : 422 }); } }
