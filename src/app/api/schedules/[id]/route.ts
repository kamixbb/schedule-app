import { NextRequest, NextResponse } from "next/server";
import { getSchedule } from "@/lib/store";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const schedule = await getSchedule(id);
  if (!schedule) {
    return NextResponse.json({ error: "スケジュールが見つかりません" }, { status: 404 });
  }
  return NextResponse.json(schedule);
}
