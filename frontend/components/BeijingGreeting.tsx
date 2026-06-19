"use client";

import { useBeijingGreeting } from "@/hooks/useBeijingGreeting";

export function BeijingGreeting() {
  const { city, time } = useBeijingGreeting();

  return (
    <p className="beijing-greeting" aria-live="polite">
      <span className="beijing-greeting-city">{city}</span>
      <span className="beijing-greeting-sep" aria-hidden>
        ·
      </span>
      <time className="beijing-greeting-time" dateTime={time}>
        {time}
      </time>
    </p>
  );
}
