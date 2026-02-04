"use client";

import { TIME_SLOTS } from "@/lib/utils";

interface TimeSlotGridProps {
  selectedSlots: Set<string>; // "HH:MM" format
  onToggleTime: (time: string) => void;
  disabled?: boolean;
}

export function TimeSlotGrid({
  selectedSlots,
  onToggleTime,
  disabled = false,
}: TimeSlotGridProps) {
  return (
    <div className="bg-white/95 backdrop-blur rounded-2xl p-4 shadow-lg">
      <h3 className="font-bold text-gray-800 mb-3">時間を選択</h3>
      <div className="grid grid-cols-4 gap-2 max-h-64 overflow-y-auto overflow-touch scrollbar-hide">
        {TIME_SLOTS.map((time) => {
          const isSelected = selectedSlots.has(time);
          return (
            <button
              key={time}
              type="button"
              onClick={() => !disabled && onToggleTime(time)}
              disabled={disabled}
              className={`py-2.5 px-2 rounded-xl text-sm font-medium transition active:scale-95
                ${isSelected ? "bg-indigo-500 text-white shadow-md" : "bg-gray-100 text-gray-700 hover:bg-gray-200"}
                ${disabled ? "opacity-60 cursor-not-allowed" : ""}
              `}
            >
              {time}
            </button>
          );
        })}
      </div>
    </div>
  );
}
