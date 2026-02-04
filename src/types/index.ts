export interface TimeSlot {
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
}

export interface Response {
  id: string;
  name: string;
  selectedSlots: TimeSlot[];
  createdAt: string;
}

export interface Schedule {
  id: string;
  title: string;
  slots: TimeSlot[];
  responses: Response[];
  createdAt: string;
}
