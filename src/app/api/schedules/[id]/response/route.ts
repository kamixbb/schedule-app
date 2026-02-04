import { NextRequest, NextResponse } from "next/server";
import { addResponse } from "@/lib/store";
import type { TimeSlot } from "@/types";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { name, selectedSlots } = await request.json();

    if (!name || typeof name !== "string" || name.trim().length === 0) {
      return NextResponse.json(
        { error: "名前を入力してください" },
        { status: 400 }
      );
    }

    if (!Array.isArray(selectedSlots) || selectedSlots.length === 0) {
      return NextResponse.json(
        { error: "少なくとも1つ以上の候補を選んでください" },
        { status: 400 }
      );
    }

    const validSlots: TimeSlot[] = selectedSlots.filter(
      (s: unknown) =>
        typeof s === "object" &&
        s !== null &&
        "date" in s &&
        "time" in s &&
        typeof (s as TimeSlot).date === "string" &&
        typeof (s as TimeSlot).time === "string"
    );

    const response = await addResponse(id, name.trim(), validSlots);
    if (!response) {
      return NextResponse.json(
        { error: "スケジュールが見つかりません" },
        { status: 404 }
      );
    }

    return NextResponse.json(response);
  } catch {
    return NextResponse.json(
      { error: "サーバーエラーが発生しました" },
      { status: 500 }
    );
  }
}
