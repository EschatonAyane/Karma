const BEIJING_TIMEZONE = "Asia/Shanghai";

export function formatBeijingClock(now: Date = new Date()): string {
  return now.toLocaleString("en-GB", {
    timeZone: BEIJING_TIMEZONE,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

export function getBeijingTimeSnapshot(now: Date = new Date()) {
  return {
    city: "Beijing",
    time: formatBeijingClock(now),
  };
}
