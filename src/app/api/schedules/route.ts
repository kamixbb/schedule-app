import { NextRequest, NextResponse } from "next/server";
import { createSchedule } from "@/lib/store";
import type { TimeSlot } from "@/types";

export async function POST(request: NextRequest) {
  try {
    const { title, slots } = await request.json();
    if (!title || !Array.isArray(slots) || slots.length === 0) {
      return NextResponse.json(
        { error: "タイトルと候補日程は必須です" },
        { status: 400 }
      );
    }

    const validSlots: TimeSlot[] = slots.filter(
      (s: unknown) =>
        typeof s === "object" &&
        s !== null &&
        "date" in s &&
        "time" in s &&
        typeof (s as TimeSlot).date === "string" &&
        typeof (s as TimeSlot).time === "string"
    );

    const schedule = await createSchedule(title, validSlots);
    return NextResponse.json(schedule);
  } catch {
    return NextResponse.json(
      { error: "サーバーエラーが発生しました" },
      { status: 500 }
    );
  }
}
