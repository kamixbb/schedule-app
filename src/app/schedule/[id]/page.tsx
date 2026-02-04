"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { SlotPicker } from "@/components/SlotPicker";
import { formatDateTime } from "@/lib/utils";
import type { Schedule, TimeSlot } from "@/types";

type Tab = "respond" | "results";

export default function SchedulePage() {
  const params = useParams();
  const id = params.id as string;
  const [schedule, setSchedule] = useState<Schedule | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [name, setName] = useState("");
  const [selectedSlots, setSelectedSlots] = useState<TimeSlot[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [activeTab, setActiveTab] = useState<Tab>("respond");
  const [shareUrl, setShareUrl] = useState("");

  useEffect(() => {
    if (typeof window !== "undefined") {
      setShareUrl(window.location.href);
    }
  }, []);

  useEffect(() => {
    fetch(`/api/schedules/${id}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.error) {
          setError(data.error);
        } else {
          setSchedule(data);
        }
      })
      .catch(() => setError("読み込みに失敗しました"))
      .finally(() => setLoading(false));
  }, [id]);

  const handleSubmit = async () => {
    if (!name.trim()) {
      setError("名前を入力してください");
      return;
    }
    if (selectedSlots.length === 0) {
      setError("少なくとも1つ候補を選んでください");
      return;
    }

    setSubmitting(true);
    setError("");
    try {
      const res = await fetch(`/api/schedules/${id}/response`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), selectedSlots }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "送信に失敗しました");
      setSubmitSuccess(true);
      setSchedule((prev) =>
        prev
          ? {
              ...prev,
              responses: [...prev.responses, data],
            }
          : null
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "エラーが発生しました");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-dvh flex items-center justify-center">
        <div className="animate-spin w-12 h-12 border-4 border-white border-t-transparent rounded-full" />
      </div>
    );
  }

  if (error && !schedule) {
    return (
      <div className="min-h-dvh px-4 flex flex-col items-center justify-center">
        <p className="text-white text-center mb-4">{error}</p>
        <a
          href="/"
          className="px-6 py-3 bg-white rounded-xl text-indigo-600 font-medium"
        >
          トップに戻る
        </a>
      </div>
    );
  }

  if (!schedule) return null;

  const commonSlots = getCommonSlots(schedule);

  return (
    <div className="min-h-dvh px-4 py-6 pb-24">
      <header className="text-center mb-6">
        <a
          href="/"
          className="inline-block text-white/80 text-sm mb-2 hover:text-white"
        >
          ← 新しいスケジュールを作成
        </a>
        <h1 className="text-xl font-bold text-white drop-shadow-lg truncate px-2">
          {schedule.title}
        </h1>
        <p className="text-white/90 text-sm mt-1">
          {schedule.responses.length}人が回答済み
        </p>
      </header>

      <div className="flex gap-2 mb-4 p-1 bg-white/20 rounded-xl">
        <button
          type="button"
          onClick={() => setActiveTab("respond")}
          className={`flex-1 py-2.5 rounded-lg font-medium transition ${
            activeTab === "respond"
              ? "bg-white text-indigo-600 shadow"
              : "text-white/90"
          }`}
        >
          日程を選ぶ
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("results")}
          className={`flex-1 py-2.5 rounded-lg font-medium transition ${
            activeTab === "results"
              ? "bg-white text-indigo-600 shadow"
              : "text-white/90"
          }`}
        >
          結果を見る
        </button>
      </div>

      {activeTab === "respond" && (
        <div className="space-y-5 max-w-md mx-auto">
          {!submitSuccess ? (
            <>
              <div className="bg-white/95 backdrop-blur rounded-2xl p-4 shadow-lg">
                <label className="block font-bold text-gray-800 mb-2">
                  あなたの名前
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="山田 太郎"
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition text-gray-800 placeholder-gray-400"
                />
              </div>

              <SlotPicker
                selectedSlots={selectedSlots}
                onChange={setSelectedSlots}
                mode="respond"
                availableSlots={schedule.slots}
              />

              {error && (
                <div className="bg-red-100 border border-red-300 text-red-700 px-4 py-3 rounded-xl">
                  {error}
                </div>
              )}

              <button
                onClick={handleSubmit}
                disabled={submitting}
                className="w-full py-4 rounded-2xl bg-white text-indigo-600 font-bold text-lg shadow-lg hover:shadow-xl active:scale-[0.98] transition disabled:opacity-70"
              >
                {submitting ? "送信中..." : "回答を送信"}
              </button>
            </>
          ) : (
            <div className="bg-white/95 backdrop-blur rounded-2xl p-6 shadow-lg text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg
                  className="w-8 h-8 text-green-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </div>
              <h3 className="font-bold text-gray-800 text-lg mb-2">
                送信完了！
              </h3>
              <p className="text-gray-600 text-sm">
                回答ありがとうございます
              </p>
            </div>
          )}
        </div>
      )}

      {activeTab === "results" && (
        <div className="max-w-md mx-auto space-y-4">
          {commonSlots.length > 0 && (
            <div className="bg-white/95 backdrop-blur rounded-2xl p-4 shadow-lg">
              <h3 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
                <span className="w-2 h-5 bg-green-500 rounded" />
                全員参加可能
              </h3>
              <ul className="space-y-2">
                {commonSlots.map((slot) => (
                  <li
                    key={`${slot.date}-${slot.time}`}
                    className="py-2 px-3 bg-green-50 rounded-xl text-gray-800 font-medium"
                  >
                    {formatDateTime(slot)}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="bg-white/95 backdrop-blur rounded-2xl p-4 shadow-lg">
            <h3 className="font-bold text-gray-800 mb-3">回答一覧</h3>
            {schedule.responses.length === 0 ? (
              <p className="text-gray-500 text-sm">まだ回答がありません</p>
            ) : (
              <div className="space-y-3">
                {schedule.responses.map((r) => (
                  <div
                    key={r.id}
                    className="border border-gray-200 rounded-xl p-3"
                  >
                    <div className="font-bold text-gray-800 mb-2">{r.name}</div>
                    <div className="flex flex-wrap gap-1.5">
                      {r.selectedSlots.map((s) => {
                        const isCommon = commonSlots.some(
                          (c) => c.date === s.date && c.time === s.time
                        );
                        return (
                          <span
                            key={`${s.date}-${s.time}`}
                            className={`text-xs px-2 py-1 rounded-lg ${
                              isCommon
                                ? "bg-green-100 text-green-800"
                                : "bg-gray-100 text-gray-700"
                            }`}
                          >
                            {formatDateTime(s)}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      <div className="fixed bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-indigo-500/90 to-transparent safe-area-inset">
        <div className="max-w-md mx-auto bg-white/95 rounded-xl p-3 flex items-center gap-3">
          <input
            readOnly
            value={shareUrl}
            className="flex-1 text-sm text-gray-600 truncate bg-gray-100 rounded-lg px-3 py-2"
          />
          <button
            type="button"
            onClick={() => {
              if (typeof navigator !== "undefined" && navigator.share) {
                navigator.share({
                  title: schedule.title,
                  url: window.location.href,
                  text: `「${schedule.title}」の日程調整に参加してください`,
                });
              } else {
                navigator.clipboard.writeText(window.location.href);
                alert("リンクをコピーしました");
              }
            }}
            className="shrink-0 px-4 py-2 bg-indigo-500 text-white rounded-lg font-medium text-sm"
          >
            共有
          </button>
        </div>
      </div>
    </div>
  );
}

function getCommonSlots(schedule: Schedule): TimeSlot[] {
  if (schedule.responses.length === 0) return [];

  const slotCount = new Map<string, number>();
  for (const r of schedule.responses) {
    for (const s of r.selectedSlots) {
      const key = `${s.date}T${s.time}`;
      slotCount.set(key, (slotCount.get(key) ?? 0) + 1);
    }
  }

  const total = schedule.responses.length;
  return schedule.slots.filter((s) => {
    const key = `${s.date}T${s.time}`;
    return slotCount.get(key) === total;
  });
}
