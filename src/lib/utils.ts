export function formatDate(dateStr: string): string {
  const date = new Date(dateStr + "T12:00:00");
  return date.toLocaleDateString("ja-JP", {
    month: "long",
    day: "numeric",
    weekday: "short",
  });
}

export function formatTime(timeStr: string): string {
  const [hour, min] = timeStr.split(":");
  return `${parseInt(hour, 10)}:${min}`;
}

export function formatDateTime(slot: { date: string; time: string }): string {
  return `${formatDate(slot.date)} ${formatTime(slot.time)}`;
}

export function getDaysInMonth(year: number, month: number): Date[] {
  const days: Date[] = [];
  const first = new Date(year, month, 1);
  const last = new Date(year, month + 1, 0);

  for (let d = new Date(first); d <= last; d.setDate(d.getDate() + 1)) {
    days.push(new Date(d));
  }
  return days;
}

export function getMonthStartPadding(year: number, month: number): number {
  return new Date(year, month, 1).getDay();
}

export const TIME_SLOTS = (() => {
  const slots: string[] = [];
  for (let h = 9; h <= 21; h++) {
    slots.push(`${h.toString().padStart(2, "0")}:00`);
    if (h < 21) slots.push(`${h.toString().padStart(2, "0")}:30`);
  }
  return slots;
})();
