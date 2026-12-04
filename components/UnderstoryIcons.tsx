"use client";

import React from "react";

export function SeedlingMark({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M12 20V11"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <path
        d="M12 12C12 8.2 14.8 5.5 19 5.5C19 9.7 16.2 12.5 12 12.5"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12 14.5C12 11.4 9.5 9 5.8 9C5.8 12.6 8.3 14.8 12 14.8"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="20" r="1.4" fill="currentColor" />
    </svg>
  );
}

export function FernBloom({
  className = "w-10 h-10",
  animate = true,
}: {
  className?: string;
  animate?: boolean;
}) {
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      <path
        d="M24 42C24 30 25 18 32 8"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        className={animate ? "animate-fern-bloom" : ""}
      />
      <path
        d="M24 34C18 32 14 29 12 25M24.5 28C19 26 16 23 15 19M25.5 22C21 20 19 17 18 14M27 16C24 14 23 12 23 10"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        className={animate ? "animate-fern-bloom" : ""}
      />
      <path
        d="M24 33C30 31 34 28 36 24M25 27C30 25 33 22 35 18M26.5 21C31 19 33 17 35 14"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        className={animate ? "animate-fern-bloom" : ""}
      />
      <circle cx="32" cy="8" r="2" fill="var(--saffron)" />
    </svg>
  );
}

export function TopographicBackdrop({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 1200 700"
      fill="none"
      preserveAspectRatio="xMidYMid slice"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M-60 520 C 180 420, 320 620, 580 490 C 840 360, 980 510, 1260 410"
        stroke="rgba(43,36,30,0.08)"
        strokeWidth="1.2"
      />
      <path
        d="M-40 570 C 200 470, 350 660, 610 535 C 870 410, 1020 550, 1260 465"
        stroke="rgba(43,36,30,0.07)"
        strokeWidth="1.2"
      />
      <path
        d="M-80 180 C 190 90, 420 260, 700 140 C 940 40, 1080 190, 1280 110"
        stroke="rgba(184,93,67,0.28)"
        strokeWidth="1.5"
      />
      <path
        d="M-60 230 C 220 140, 440 310, 720 190 C 960 90, 1100 240, 1280 160"
        stroke="rgba(43,36,30,0.07)"
        strokeWidth="1.2"
      />
      <circle
        cx="940"
        cy="220"
        r="120"
        stroke="rgba(74,107,87,0.12)"
        strokeWidth="1.2"
        strokeDasharray="4 6"
      />
    </svg>
  );
}
