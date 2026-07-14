import { NextResponse } from "next/server";
import { database } from "@/lib/db";
import { seedDatabase } from "@/lib/seed";
export function GET() { const db = database(); seedDatabase(db); return NextResponse.json(db.prepare("SELECT * FROM policies ORDER BY id").all()); }

