"use client";

import { useEffect, useState } from "react";
import { loadImage } from "@/lib/load-resource";

const TWILIGHT_BACKGROUND = "/images/tokyo-twilight-anime-4k.jpg";

/** 10 subtle sky glimmers — upper sky only, star-like not particles */
const SKY_GLIMMERS = [
  { left: "9%", top: "8%", size: 2, delay: 0, duration: 18 },
  { left: "22%", top: "13%", size: 1, delay: 5, duration: 26 },
  { left: "34%", top: "6%", size: 2, delay: 2, duration: 22 },
  { left: "48%", top: "11%", size: 3, delay: 8, duration: 30 },
  { left: "57%", top: "7%", size: 1, delay: 1, duration: 16 },
  { left: "69%", top: "12%", size: 2, delay: 10, duration: 24 },
  { left: "81%", top: "9%", size: 1, delay: 4, duration: 28 },
  { left: "93%", top: "14%", size: 2, delay: 7, duration: 20 },
  { left: "16%", top: "18%", size: 1, delay: 3, duration: 27 },
  { left: "74%", top: "17%", size: 2, delay: 6, duration: 15 },
] as const;

export function SkyAmbience() {
  const [photoReady, setPhotoReady] = useState(false);

  useEffect(() => {
    let cancelled = false;

    void loadImage(TWILIGHT_BACKGROUND)
      .then(() => {
        if (!cancelled) setPhotoReady(true);
      })
      .catch((error: unknown) => {
        console.warn(
          "[SkyAmbience] background unavailable",
          error instanceof Error ? error.message : error,
        );
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="anime-sky" aria-hidden>
      {photoReady ? (
        // eslint-disable-next-line @next/next/no-img-element -- full-viewport photo backdrop
        <img
          src={TWILIGHT_BACKGROUND}
          alt=""
          className="anime-sky-photo"
          loading="eager"
          decoding="async"
          fetchPriority="high"
        />
      ) : null}
      <div className="anime-sky-scrim" />
      <div className="anime-sky-vignette" />

      <div className="anime-sky-glimmers">
        {SKY_GLIMMERS.map((glimmer, index) => (
          <span
            key={`glimmer-${index}`}
            className="sky-glimmer"
            style={{
              left: glimmer.left,
              top: glimmer.top,
              width: glimmer.size,
              height: glimmer.size,
              ["--glimmer-delay" as string]: `${glimmer.delay}s`,
              ["--glimmer-duration" as string]: `${glimmer.duration}s`,
            }}
          />
        ))}
      </div>
    </div>
  );
}
