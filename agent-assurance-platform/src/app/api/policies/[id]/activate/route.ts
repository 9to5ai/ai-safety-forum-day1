import { NextResponse } from "next/server";
import { database } from "@/lib/db";
import { assertLocalMutation, RequestGuardError } from "@/lib/request-guard";
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try { assertLocalMutation(request); const { id } = await params; const body = await request.json(); const db = database(); const policy = db.prepare("SELECT * FROM policies WHERE id=?").get(id) as any; if (!policy) return NextResponse.json({ error: "Not found" }, { status: 404 }); if (body.expectedActiveVersion !== policy.active_version) return NextResponse.json({ error: "Policy activation conflict" }, { status: 409 }); if (!db.prepare("SELECT 1 FROM policy_versions WHERE policy_id=? AND version=?").get(id, body.version)) return NextResponse.json({ error: "Unknown policy version" }, { status: 422 }); db.prepare("UPDATE policies SET active_version=?,updated_at=? WHERE id=?").run(body.version, new Date().toISOString(), id); return NextResponse.json({ id, activeVersion: body.version }); }
  catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "Activation failed" }, { status: error instanceof RequestGuardError ? error.status : 422 }); }
}
