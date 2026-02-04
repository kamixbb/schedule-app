"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { SlotPicker } from "@/components/SlotPicker";
import type { TimeSlot } from "@/types";

export default function HomePage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [slots, setSlots] = useState<TimeSlot[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleCreate = async () => {
    setError("");
    if (!title.trim()) {
      setError("イベント名を入力してください");
      return;
    }
    if (slots.length === 0) {
      setError("候補日程を少なくとも1つ選んでください");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/schedules", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: title.trim(), slots }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "作成に失敗しました");
      router.push(`/schedule/${data.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "エラーが発生しました");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-dvh px-4 py-6 pb-24">
      <header className="text-center mb-8">
        <h1 className="text-2xl font-bold text-white drop-shadow-lg mb-1">
          日程調整
        </h1>
        <p className="text-white/90 text-sm">
          空いている日時を選んで、リンクを送ろう
        </p>
      </header>

      <div className="space-y-5 max-w-md mx-auto">
        <div className="bg-white/95 backdrop-blur rounded-2xl p-4 shadow-lg">
          <label className="block font-bold text-gray-800 mb-2">
            イベント名
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="例：打ち合わせ、飲み会"
            className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition text-gray-800 placeholder-gray-400"
          />
        </div>

        <div>
          <div className="flex justify-between items-center mb-3">
            <h2 className="font-bold text-white drop-shadow">
              候補日程を選択
            </h2>
            {slots.length > 0 && (
              <span className="text-white/90 text-sm bg-white/20 px-3 py-1 rounded-full">
                {slots.length}件選択中
              </span>
            )}
          </div>
          <SlotPicker
            selectedSlots={slots}
            onChange={setSlots}
            mode="create"
          />
        </div>

        {error && (
          <div className="bg-red-100 border border-red-300 text-red-700 px-4 py-3 rounded-xl">
            {error}
          </div>
        )}

        <button
          onClick={handleCreate}
          disabled={loading}
          className="w-full py-4 rounded-2xl bg-white text-indigo-600 font-bold text-lg shadow-lg hover:shadow-xl active:scale-[0.98] transition disabled:opacity-70"
        >
          {loading ? "作成中..." : "作成してリンクを取得"}
        </button>
      </div>
    </div>
  );
}
