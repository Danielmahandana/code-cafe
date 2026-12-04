"use client";

import React from "react";

export function SparkAsterisk({ className = "w-7 h-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <path
        d="M16 2V30M2 16H30M6.1 6.1L25.9 25.9M25.9 6.1L6.1 25.9"
        stroke="currentColor"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function CustomerBlob({ className = "w-16 h-16" }: { className?: string }) {
  return (
    <svg viewBox="0 0 72 72" fill="none" className={className} aria-hidden="true">
      {/* Warm rounded blob body */}
      <path
        d="M16 58C14 40 17 18 36 16C55 14 59 38 56 58C55 64 17 64 16 58Z"
        fill="#FBD5A8"
        stroke="#2E2118"
        strokeWidth="2.5"
      />
      {/* Eyes */}
      <circle cx="29" cy="35" r="3" fill="#2E2118" />
      <circle cx="43" cy="35" r="3" fill="#2E2118" />
      {/* Friendly smile */}
      <path
        d="M31 43C33.5 46 38.5 46 41 43"
        stroke="#2E2118"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      {/* Rosy cheeks */}
      <circle cx="23" cy="40" r="2.6" fill="#FF7000" fillOpacity="0.35" />
      <circle cx="49" cy="40" r="2.6" fill="#FF7000" fillOpacity="0.35" />
    </svg>
  );
}

export function CoffeeCup({
  label,
  className = "w-14 h-20",
}: {
  label: string;
  className?: string;
}) {
  return (
    <div className="flex flex-col items-center gap-1 animate-note-slap">
      <svg viewBox="0 0 64 78" fill="none" className={className} aria-hidden="true">
        {/* 3-loop steam scribble */}
        <path
          d="M24 18C21 14 27 10 24 6M32 16C29 12 35 8 32 4M40 18C37 14 43 10 40 6"
          stroke="#FF7000"
          strokeWidth="2.2"
          strokeLinecap="round"
          className="animate-steam"
        />
        {/* Orange lid */}
        <rect
          x="10"
          y="22"
          width="44"
          height="9"
          rx="4.5"
          fill="#FF7000"
          stroke="#2E2118"
          strokeWidth="2.2"
        />
        <rect
          x="16"
          y="18"
          width="32"
          height="5"
          rx="2.5"
          fill="#FF7000"
          stroke="#2E2118"
          strokeWidth="2"
        />
        {/* Cup body */}
        <path
          d="M14 31H50L45 72H19L14 31Z"
          fill="#FFF8F0"
          stroke="#2E2118"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        {/* Kraft sleeve */}
        <path
          d="M16 43H48L46.5 58H17.5L16 43Z"
          fill="#FBD5A8"
          stroke="#2E2118"
          strokeWidth="2"
        />
        <circle cx="32" cy="50.5" r="3.5" fill="#FF7000" />
      </svg>
      <span className="font-hand text-base font-bold text-[var(--ink)] leading-none">
        {label}
      </span>
    </div>
  );
}
