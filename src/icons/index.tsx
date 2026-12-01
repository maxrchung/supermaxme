import { createUniqueId } from "solid-js";

export interface IconProps {
  label?: string;
}

function IconGradient(props: { id: string }) {
  return (
    <defs>
      <linearGradient
        id={props.id}
        gradientUnits="userSpaceOnUse"
        x1="2"
        y1="2"
        x2="14"
        y2="14"
      >
        <stop offset="0%" stop-color="var(--accent-dark, currentColor)" />
        <stop offset="100%" stop-color="var(--accent-light, currentColor)" />
      </linearGradient>
    </defs>
  );
}

export function StopIcon(props: IconProps) {
  const gradientId = createUniqueId();
  return (
    <svg
      viewBox="0 0 16 16"
      fill={`url(#${gradientId})`}
      role={props.label ? "img" : undefined}
      aria-label={props.label}
      aria-hidden={props.label ? undefined : "true"}
    >
      <IconGradient id={gradientId} />
      <rect x="2" y="2" width="12" height="12" />
    </svg>
  );
}

export function PlayIcon(props: IconProps) {
  const gradientId = createUniqueId();
  return (
    <svg
      viewBox="0 0 16 16"
      fill={`url(#${gradientId})`}
      role={props.label ? "img" : undefined}
      aria-label={props.label}
      aria-hidden={props.label ? undefined : "true"}
    >
      <IconGradient id={gradientId} />
      <polygon points="4,2 14,8 4,14" />
    </svg>
  );
}

export function PauseIcon(props: IconProps) {
  const gradientId = createUniqueId();
  return (
    <svg
      viewBox="0 0 16 16"
      fill={`url(#${gradientId})`}
      role={props.label ? "img" : undefined}
      aria-label={props.label}
      aria-hidden={props.label ? undefined : "true"}
    >
      <IconGradient id={gradientId} />
      <rect x="3" y="2" width="3" height="12" />
      <rect x="10" y="2" width="3" height="12" />
    </svg>
  );
}

export function PreviousIcon(props: IconProps) {
  const gradientId = createUniqueId();
  return (
    <svg
      viewBox="0 0 16 16"
      fill={`url(#${gradientId})`}
      role={props.label ? "img" : undefined}
      aria-label={props.label}
      aria-hidden={props.label ? undefined : "true"}
    >
      <IconGradient id={gradientId} />
      <rect x="2" y="2" width="2.5" height="12" />
      <polygon points="14,2 5,8 14,14" />
    </svg>
  );
}

export function NextIcon(props: IconProps) {
  const gradientId = createUniqueId();
  return (
    <svg
      viewBox="0 0 16 16"
      fill={`url(#${gradientId})`}
      role={props.label ? "img" : undefined}
      aria-label={props.label}
      aria-hidden={props.label ? undefined : "true"}
    >
      <IconGradient id={gradientId} />
      <polygon points="2,2 11,8 2,14" />
      <rect x="11.5" y="2" width="2.5" height="12" />
    </svg>
  );
}

export function RandomIcon(props: IconProps) {
  const gradientId = createUniqueId();
  return (
    <svg
      viewBox="0 0 16 16"
      fill={`url(#${gradientId})`}
      role={props.label ? "img" : undefined}
      aria-label={props.label}
      aria-hidden={props.label ? undefined : "true"}
    >
      <IconGradient id={gradientId} />
      <polygon points="0.5,2 9.5,8 0.5,14" />
      <path
        d="M9 4.8C9 2.2 14.5 2.2 14.5 4.8C14.5 6.8 11.75 7.2 11.75 9.2V10.5"
        fill="none"
        stroke={`url(#${gradientId})`}
        stroke-width="2"
      />
      <rect x="10.75" y="12.2" width="2" height="2" />
    </svg>
  );
}

export function CloseIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 10 10"
      fill="none"
      stroke="currentColor"
      stroke-width="1"
      role={props.label ? "img" : undefined}
      aria-label={props.label}
      aria-hidden={props.label ? undefined : "true"}
    >
      <path d="M0.5 0.5L9.5 9.5M9.5 0.5L0.5 9.5" />
    </svg>
  );
}
