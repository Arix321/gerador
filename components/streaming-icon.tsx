"use client"
import { JSX } from "react";

interface StreamingIconProps {
  icon: string
  className?: string
}

export function StreamingIcon({ icon, className = "h-8 w-8" }: StreamingIconProps) {
  const icons: Record<string, JSX.Element> = {
    crunchyroll: (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
        <path d="M2 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10S2 17.523 2 12zm10-7a7 7 0 100 14 7 7 0 000-14zm0 3a4 4 0 110 8 4 4 0 010-8z" />
      </svg>
    ),
    disney: (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
        <path d="M3 6h2v12H3V6zm4 2h2v8H7V8zm4-4h2v16h-2V4zm4 4h2v8h-2V8zm4 2h2v4h-2v-4z" />
      </svg>
    ),
    hbo: (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
        <path d="M4 4h4v7H4V4zm0 9h4v7H4v-7zm6-9h4v16h-4V4zm6 0h4v7h-4V4zm0 9h4v7h-4v-7z" />
      </svg>
    ),
    netflix: (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
        <path d="M5 2h4l6 14V2h4v20h-4L9 8v14H5V2z" />
      </svg>
    ),
    paramount: (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
        <path d="M12 2l8 6v8l-8 6-8-6V8l8-6zm0 3L7 8.5v7L12 19l5-3.5v-7L12 5z" />
      </svg>
    ),
    prime: (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
        <path d="M3 8l9-4 9 4v2l-9 4-9-4V8zm0 6l9 4 9-4v2l-9 4-9-4v-2z" />
      </svg>
    ),
    steam: (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
        <path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2zm0 4a3 3 0 110 6 3 3 0 010-6zm-5 8l3-2a4.5 4.5 0 004 0l3 2a7 7 0 01-10 0z" />
      </svg>
    ),
  }

  return icons[icon] || <div className={className} />
}
