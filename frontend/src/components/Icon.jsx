import React from "react";

const paths = {
  copy: (
    <>
      <rect x="8" y="8" width="12" height="13" rx="2" />
      <path d="M5 16H4a1 1 0 0 1-1-1V5a2 2 0 0 1 2-2h10a1 1 0 0 1 1 1v1" />
    </>
  ),
  link: <path d="M10 13.5a4.5 4.5 0 0 0 6.4 0l3.3-3.3a4.5 4.5 0 1 0-6.4-6.4l-1.6 1.6m2.3 5.1a4.5 4.5 0 0 0-6.4 0l-3.3 3.3a4.5 4.5 0 1 0 6.4 6.4l1.6-1.6" />,
  share: <path d="M12 15V3m-5 5 5-5 5 5M6 11H4v10h16V11h-2" />,
  briefcase: (
    <>
      <rect x="3" y="7" width="18" height="14" rx="3" />
      <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12c5 2 13 2 18 0M12 12v4" />
    </>
  ),
  back: (
    <path d="M20 12H4m7-7-7 7 7 7" />
  ),
  arrow: (
    <>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </>
  ),
  expand: (
    <path d="M14 4h6v6M20 4l-6 6M10 20H4v-6m0 6 6-6" />
  ),
  minimize: (
    <path d="M20 4l-6 6m0-6v6h6M4 20l6-6m-6 0h6v6" />
  ),
  up: (
    <path d="M12 19V5m-6 6 6-6 6 6" />
  ),
  stop: (
    <rect x="7" y="7" width="10" height="10" rx="1.5" fill="currentColor" stroke="none" />
  ),
  retry: (
    <path d="M4 11a8 8 0 1 1 2.5 6M4 11V5m0 6h6" />
  ),
  diagonal: (
    <>
      <path d="M6 18 18 6M6 6h12v12" />
    </>
  ),
  close: (
    <>
      <path d="m6 6 12 12M18 6 6 18" />
    </>
  ),
  menu: (
    <>
      <path d="M4 7h16M4 12h16M4 17h16" />
    </>
  ),
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" />
    </>
  ),
  moon: (
    <>
      <path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a8.5 8.5 0 1 0 10.7 10.7Z" />
    </>
  ),
  chat: (
    <>
      <path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H5l-3 3V11.5A7.5 7.5 0 0 1 9.5 4h3a7.5 7.5 0 0 1 7.5 7.5Z" />
      <path d="M7 10h8M7 14h5" />
    </>
  ),
  mail: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </>
  ),
  download: (
    <>
      <path d="M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4" />
    </>
  ),
  pin: (
    <>
      <path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z" />
      <circle cx="12" cy="10" r="2" />
    </>
  ),
  spark: (
    <>
      <path d="m12 3 2.3 6.7L21 12l-6.7 2.3L12 21l-2.3-6.7L3 12l6.7-2.3L12 3Z" />
    </>
  ),
};

export default function Icon({ name = "arrow", size = 20, ...props }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {paths[name] || paths.arrow}
    </svg>
  );
}
