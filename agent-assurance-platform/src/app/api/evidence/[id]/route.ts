import { NextResponse } from "next/server";
import { database } from "@/lib/db";
import { getEvidence } from "@/lib/evidence";
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) { const { id } = await params; const item = getEvidence(database(), id); return item ? NextResponse.json(item) : NextResponse.json({ error: "Not found" }, { status: 404 }); }

