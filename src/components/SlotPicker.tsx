"use client";

import { useState, useCallback, useMemo } from "react";
import { Calendar } from "./Calendar";
import { TimeSlotGrid } from "./TimeSlotGrid";
import type { TimeSlot } from "@/types";

interface SlotPickerProps {
  selectedSlots: TimeSlot[];
  onChange: (slots: TimeSlot[]) => void;
  mode?: "create" | "respond";
  availableSlots?: TimeSlot[]; // For respond mode: the slots to choose from
}

const now = new Date();

export function SlotPicker({
  selectedSlots,
  onChange,
  mode = "create",
  availableSlots = [],
}: SlotPickerProps) {
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());

  const selectedDates = useMemo(
    () => new Set(selectedSlots.map((s) => s.date)),
    [selectedSlots]
  );
  const selectedTimes = useMemo(
    () => new Set(selectedSlots.map((s) => s.time)),
    [selectedSlots]
  );

  const selectedSlotsSet = useMemo(
    () =>
      new Set(selectedSlots.map((s) => `${s.date}T${s.time}`)),
    [selectedSlots]
  );

  const toggleDate = useCallback(
    (dateStr: string) => {
      const newDates = new Set(selectedDates);
      if (newDates.has(dateStr)) {
        newDates.delete(dateStr);
      } else {
        newDates.add(dateStr);
      }
      const newSlots = generateSlots(
        Array.from(newDates),
        Array.from(selectedTimes)
      );
      onChange(newSlots);
    },
    [selectedDates, selectedTimes, onChange]
  );

  const toggleTime = useCallback(
    (time: string) => {
      const newTimes = new Set(selectedTimes);
      if (newTimes.has(time)) {
        newTimes.delete(time);
      } else {
        newTimes.add(time);
      }
      const newSlots = generateSlots(
        Array.from(selectedDates),
        Array.from(newTimes)
      );
      onChange(newSlots);
    },
    [selectedDates, selectedTimes, onChange]
  );

  const toggleSlot = useCallback(
    (dateStr: string, time: string) => {
      const key = `${dateStr}T${time}`;
      const newSet = new Set(selectedSlotsSet);
      if (newSet.has(key)) {
        newSet.delete(key);
      } else {
        newSet.add(key);
      }
      const newSlots = Array.from(newSet)
        .map((k) => {
          const [d, t] = k.split("T");
          return { date: d, time: t };
        })
        .sort((a, b) => {
          const cmp = a.date.localeCompare(b.date);
          return cmp !== 0 ? cmp : a.time.localeCompare(b.time);
        });
      onChange(newSlots);
    },
    [selectedSlotsSet, onChange]
  );

  if (mode === "respond" && availableSlots.length > 0) {
    return (
      <RespondSlotPicker
        availableSlots={availableSlots}
        selectedSlots={selectedSlots}
        selectedSlotsSet={selectedSlotsSet}
        onToggleSlot={toggleSlot}
      />
    );
  }

  return (
    <div className="space-y-4">
      <Calendar
        year={year}
        month={month}
        selectedDates={selectedDates}
        onToggleDate={toggleDate}
        onPrevMonth={() => {
          if (month === 0) {
            setMonth(11);
            setYear((y) => y - 1);
          } else {
            setMonth((m) => m - 1);
          }
        }}
        onNextMonth={() => {
          if (month === 11) {
            setMonth(0);
            setYear((y) => y + 1);
          } else {
            setMonth((m) => m + 1);
          }
        }}
      />
      <TimeSlotGrid
        selectedSlots={selectedTimes}
        onToggleTime={toggleTime}
      />
    </div>
  );
}

function generateSlots(dates: string[], times: string[]): TimeSlot[] {
  const slots: TimeSlot[] = [];
  for (const date of dates) {
    for (const time of times) {
      slots.push({ date, time });
    }
  }
  return slots.sort((a, b) => {
    const cmp = a.date.localeCompare(b.date);
    return cmp !== 0 ? cmp : a.time.localeCompare(b.time);
  });
}

interface RespondSlotPickerProps {
  availableSlots: TimeSlot[];
  selectedSlots: TimeSlot[];
  selectedSlotsSet: Set<string>;
  onToggleSlot: (date: string, time: string) => void;
}

function RespondSlotPicker({
  availableSlots,
  selectedSlots,
  selectedSlotsSet,
  onToggleSlot,
}: RespondSlotPickerProps) {
  const groupedByDate = useMemo(() => {
    const map = new Map<string, TimeSlot[]>();
    for (const slot of availableSlots) {
      const list = map.get(slot.date) ?? [];
      list.push(slot);
      map.set(slot.date, list);
    }
    return map;
  }, [availableSlots]);

  const sortedDates = useMemo(
    () => Array.from(groupedByDate.keys()).sort(),
    [groupedByDate]
  );

  return (
    <div className="bg-white/95 backdrop-blur rounded-2xl p-4 shadow-lg">
      <h3 className="font-bold text-gray-800 mb-3">都合の良い日程を選択</h3>
      <p className="text-sm text-gray-600 mb-4">
        タップして複数選択できます
      </p>
      <div className="space-y-3 max-h-80 overflow-y-auto overflow-touch scrollbar-hide">
        {sortedDates.map((dateStr) => {
          const slots = groupedByDate.get(dateStr) ?? [];
          const dateLabel = new Date(dateStr + "T12:00:00").toLocaleDateString(
            "ja-JP",
            { month: "long", day: "numeric", weekday: "short" }
          );
          return (
            <div key={dateStr}>
              <div className="text-sm font-medium text-gray-600 mb-2">
                {dateLabel}
              </div>
              <div className="flex flex-wrap gap-2">
                {slots.map((slot) => {
                  const key = `${slot.date}T${slot.time}`;
                  const isSelected = selectedSlotsSet.has(key);
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => onToggleSlot(slot.date, slot.time)}
                      className={`py-2 px-3 rounded-xl text-sm font-medium transition active:scale-95
                        ${isSelected ? "bg-indigo-500 text-white shadow-md" : "bg-gray-100 text-gray-700 hover:bg-gray-200 border-2 border-transparent"}
                      `}
                    >
                      {slot.time}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
