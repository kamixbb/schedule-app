import type { Schedule } from "@/types";
import { redis, useRedis } from "./redis";

const PREFIX = "schedule:";

const schedules = new Map<string, Schedule>();

function scheduleKey(id: string) {
  return `${PREFIX}${id}`;
}

export async function createSchedule(
  title: string,
  slots: Schedule["slots"]
): Promise<Schedule> {
  const id = crypto.randomUUID();
  const schedule: Schedule = {
    id,
    title,
    slots,
    responses: [],
    createdAt: new Date().toISOString(),
  };

  if (useRedis && redis) {
    await redis.set(scheduleKey(id), JSON.stringify(schedule));
  } else {
    schedules.set(id, schedule);
  }

  return schedule;
}

export async function getSchedule(id: string): Promise<Schedule | undefined> {
  if (useRedis && redis) {
    const data = await redis.get(scheduleKey(id));
    if (!data) return undefined;
    return (typeof data === "string" ? JSON.parse(data) : data) as Schedule;
  }
  return schedules.get(id);
}

export async function addResponse(
  scheduleId: string,
  name: string,
  selectedSlots: Schedule["slots"]
): Promise<{ id: string; name: string; selectedSlots: Schedule["slots"]; createdAt: string } | null> {
  const schedule = await getSchedule(scheduleId);
  if (!schedule) return null;

  const response = {
    id: crypto.randomUUID(),
    name,
    selectedSlots,
    createdAt: new Date().toISOString(),
  };
  schedule.responses.push(response);

  if (useRedis && redis) {
    await redis.set(scheduleKey(scheduleId), JSON.stringify(schedule));
  }

  return response;
}
