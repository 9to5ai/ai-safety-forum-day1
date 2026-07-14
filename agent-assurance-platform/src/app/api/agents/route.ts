import { NextResponse } from "next/server";
import { createAgent, database, listAgents } from "@/lib/db";
import { agentCreateSchema } from "@/lib/validation";
import { assertLocalMutation, RequestGuardError } from "@/lib/request-guard";
import { seedDatabase } from "@/lib/seed";

export function GET() { const db = database(); seedDatabase(db); return NextResponse.json(listAgents(db)); }
export async function POST(request: Request) {
  try { assertLocalMutation(request); const input = agentCreateSchema.parse(await request.json()); return NextResponse.json(createAgent(database(), input.id, input.name, input.configuration), { status: 201 }); }
  catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "Agent creation failed" }, { status: error instanceof RequestGuardError ? error.status : 422 }); }
}
