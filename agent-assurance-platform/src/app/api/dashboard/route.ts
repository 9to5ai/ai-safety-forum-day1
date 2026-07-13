import { NextResponse } from "next/server";
import { dashboardMetrics } from "@/lib/metrics";
export function GET() { return NextResponse.json(dashboardMetrics()); }

