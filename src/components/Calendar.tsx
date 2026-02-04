"use client";

import { useMemo } from "react";
import {
  getDaysInMonth,
  getMonthStartPadding,
} from "@/lib/utils";

const WEEKDAYS = ["日", "月", "火", "水", "木", "金", "土"];

interface CalendarProps {
  year: number;
  month: number;
  selectedDates: Set<string>;
  onToggleDate: (dateStr: string) => void;
  onPrevMonth: () => void;
  onNextMonth: () => void;
}

export function Calendar({
  year,
  month,
  selectedDates,
  onToggleDate,
  onPrevMonth,
  onNextMonth,
}: CalendarProps) {
  const days = useMemo(() => getDaysInMonth(year, month), [year, month]);
  const padding = useMemo(() => getMonthStartPadding(year, month), [year, month]);

  const monthLabel = useMemo(
    () =>
      new Date(year, month).toLocaleDateString("ja-JP", {
        year: "numeric",
        month: "long",
      }),
    [year, month]
  );

  return (
    <div className="bg-white/95 backdrop-blur rounded-2xl p-4 shadow-lg">
      <div className="flex items-center justify-between mb-4">
        <button
          type="button"
          onClick={onPrevMonth}
          className="w-10 h-10 flex items-center justify-center rounded-full bg-gray-100 hover:bg-gray-200 active:scale-95 transition"
          aria-label="前の月"
        >
          <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <span className="font-bold text-gray-800">{monthLabel}</span>
        <button
          type="button"
          onClick={onNextMonth}
          className="w-10 h-10 flex items-center justify-center rounded-full bg-gray-100 hover:bg-gray-200 active:scale-95 transition"
          aria-label="次の月"
        >
          <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 mb-2">
        {WEEKDAYS.map((day) => (
          <div
            key={day}
            className={`text-center text-xs font-medium py-1 ${
              day === "日" ? "text-red-500" : day === "土" ? "text-blue-500" : "text-gray-500"
            }`}
          >
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {Array.from({ length: padding }).map((_, i) => (
          <div key={`pad-${i}`} className="aspect-square" />
        ))}
        {days.map((date) => {
          const dateStr = `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, "0")}-${date.getDate().toString().padStart(2, "0")}`;
          const isSelected = selectedDates.has(dateStr);
          const isWeekend = date.getDay() === 0 || date.getDay() === 6;

          return (
            <button
              key={dateStr}
              type="button"
              onClick={() => onToggleDate(dateStr)}
              className={`aspect-square rounded-lg flex items-center justify-center text-sm font-medium transition active:scale-95
                ${isSelected ? "bg-indigo-500 text-white shadow-md" : ""}
                ${!isSelected && isWeekend ? "text-gray-400" : ""}
                ${!isSelected && !isWeekend ? "bg-gray-100 hover:bg-gray-200 text-gray-800" : ""}
                ${!isSelected && date.getDay() === 0 ? "text-red-400" : ""}
                ${!isSelected && date.getDay() === 6 ? "text-blue-400" : ""}
              `}
            >
              {date.getDate()}
            </button>
          );
        })}
      </div>
    </div>
  );
}
