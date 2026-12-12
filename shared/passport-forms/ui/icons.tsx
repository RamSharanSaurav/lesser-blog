// The few icons the forms use, inline (the blog has no icon library).

type P = { className?: string };
const svg = { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, viewBox: "0 0 24 24", "aria-hidden": true };

export const DownloadIcon = ({ className = "h-4 w-4" }: P) => (
  <svg {...svg} className={className}>
    <path d="M12 4v11M7 11l5 5 5-5M5 20h14" />
  </svg>
);
export const ChevronRightIcon = ({ className = "h-4 w-4" }: P) => (
  <svg {...svg} className={className}>
    <path d="M9 6l6 6-6 6" />
  </svg>
);
export const ExternalIcon = ({ className = "h-3.5 w-3.5" }: P) => (
  <svg {...svg} className={className}>
    <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 01-1 1H5a1 1 0 01-1-1V7a1 1 0 011-1h5" />
  </svg>
);
export const CheckIcon = ({ className = "h-4 w-4" }: P) => (
  <svg {...svg} className={className}>
    <path d="M5 12l5 5 9-10" />
  </svg>
);
export const SpinnerIcon = ({ className = "h-4 w-4" }: P) => (
  <svg {...svg} className={`${className} animate-spin`}>
    <path d="M21 12a9 9 0 11-6.2-8.56" />
  </svg>
);

// Figma icons (Lesser Tax Website, "Passport forms" page), as inline SVG paths so the
// blog and the site share them. Colour comes from currentColor.
const mdi = (d: string, size: number) =>
  function MdiIcon({ className = "" }: P) {
    return (
      <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size} fill="currentColor" aria-hidden="true" className={className}>
        <path d={d} />
      </svg>
    );
  };

export const DocCheckIcon = mdi(
  "M23.5 17L18.5 22L15 18.5L16.5 17L18.5 19L22 15.5L23.5 17ZM6 2C4.89 2 4 2.89 4 4V20C4 21.11 4.89 22 6 22H13.81C13.28 21.09 13 20.05 13 19C13 18.67 13.03 18.33 13.08 18H6V16H13.81C14.27 15.2 14.91 14.5 15.68 14H6V12H18V13.08C18.33 13.03 18.67 13 19 13C19.34 13 19.67 13.03 20 13.08V8L14 2M13 3.5L18.5 9H13V3.5Z",
  24,
);
export const TrayDownIcon = mdi(
  "M1.33333 8H2.66667V11.3333H13.3333V8H14.6667V11.3333C14.6667 12.0733 14.0733 12.6667 13.3333 12.6667H2.66667C2.31304 12.6667 1.97391 12.5262 1.72386 12.2761C1.47381 12.0261 1.33333 11.687 1.33333 11.3333V8ZM8 10L11.7 6.36L10.7533 5.42L8.66667 7.5V1.33333H7.33333V7.5L5.25333 5.42L4.30667 6.36667L8 10Z",
  16,
);
export const ArrowRightIcon = mdi("M2.66667 7.33333V8.66667H10.6667L7 12.3333L7.94667 13.28L13.2267 8L7.94667 2.72L7 3.66667L10.6667 7.33333H2.66667Z", 16);
export const FileSignIcon = mdi(
  "M13.1333 8.6L9.33333 12.4H7.8V10.8667L11.6 7.06667L13.1333 8.6ZM15.4 8.06667C15.4 8.26667 15.2 8.46667 15 8.66667L13.3333 10.3333L12.7333 9.73333L14.4667 8L14.0667 7.6L13.6 8.06667L12.0667 6.53333L13.5333 5.13333C13.6667 5 13.9333 5 14.1333 5.13333L15.0667 6.06667C15.2 6.2 15.2 6.46667 15.0667 6.66667C14.9333 6.8 14.8 6.93333 14.8 7.06667C14.8 7.2 14.9333 7.33333 15.0667 7.46667C15.2667 7.66667 15.4667 7.86667 15.4 8.06667ZM2 13.3333V2.66667H6.66667V6H10V7L11.3333 5.66667V5.33333L7.33333 1.33333H2C1.26667 1.33333 0.666667 1.93333 0.666667 2.66667V13.3333C0.666667 14.0667 1.26667 14.6667 2 14.6667H10C10.7333 14.6667 11.3333 14.0667 11.3333 13.3333H2ZM7.33333 11.4C7.2 11.4 7.06667 11.4667 7 11.4667L6.66667 10H5.66667L4.26667 11.1333L4.66667 9.33333H3.66667L3 12.6667H4L5.93333 10.9333L6.33333 12.4667H7L7.33333 12.4V11.4Z",
  16,
);
export const SealIcon = mdi(
  "M13.5933 12.9133L10.92 12L10 14.6667L7.94667 10.6667L6 14.6667L5.08 12L2.40667 12.9133L4.35333 8.91333C3.69129 8.08682 3.33143 7.05897 3.33333 6C3.33333 4.76232 3.825 3.57534 4.70017 2.70017C5.57534 1.825 6.76232 1.33333 8 1.33333C9.23768 1.33333 10.4247 1.825 11.2998 2.70017C12.175 3.57534 12.6667 4.76232 12.6667 6C12.6667 7.1 12.2867 8.11333 11.6467 8.91333L13.5933 12.9133ZM4.66667 6L6.46 6.89333L6.33333 8.89333L8 7.78667L9.66667 8.88667L9.55333 6.89333L11.3333 6L9.54667 5.1L9.66667 3.11333L8 4.20667L6.33333 3.1L6.44667 5.10667L4.66667 6Z",
  16,
);
export const LaunchIcon = mdi(
  "M14 3V5H17.59L7.76 14.83L9.17 16.24L19 6.41V10H21V3M19 19H5V5H12V3H5C3.89 3 3 3.89 3 5V19C3 19.5304 3.21071 20.0391 3.58579 20.4142C3.96086 20.7893 4.46957 21 5 21H19C19.5304 21 20.0391 20.7893 20.4142 20.4142C20.7893 20.0391 21 19.5304 21 19V12H19V19Z",
  24,
);
export const CheckSmIcon = mdi("M17.5 5.83333L7.5 15.8333L2.91667 11.25L4.09167 10.075L7.5 13.475L16.325 4.65833L17.5 5.83333Z", 20);
export const LockIcon = mdi(
  "M12 17a2 2 0 0 0 2-2 2 2 0 0 0-2-2 2 2 0 0 0-2 2 2 2 0 0 0 2 2m6-9a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V10a2 2 0 0 1 2-2h1V6a5 5 0 0 1 5-5 5 5 0 0 1 5 5v2h1m-6-5a3 3 0 0 0-3 3v2h6V6a3 3 0 0 0-3-3z",
  24,
);
export const BoxIcon = mdi(
  "M19 3H5C3.89 3 3 3.89 3 5V19C3 19.5304 3.21071 20.0391 3.58579 20.4142C3.96086 20.7893 4.46957 21 5 21H19C19.5304 21 20.0391 20.7893 20.4142 20.4142C20.7893 20.0391 21 19.5304 21 19V5C21 4.46957 20.7893 3.96086 20.4142 3.58579C20.0391 3.21071 19.5304 3 19 3ZM19 5V19H5V5H19Z",
  24,
);

/** Pencil of the "Your answers" edit buttons (Figma icons/mdi:edit, 12px). */
export const EditIcon = mdi("M10.355 3.52C10.55 3.325 10.55 3 10.355 2.815L9.185 1.645C9 1.45 8.675 1.45 8.48 1.645L7.56 2.56L9.435 4.435M1.5 8.625V10.5H3.375L8.905 4.965L7.03 3.09L1.5 8.625Z", 12);
/** A ticked document box (Figma icons/mdi:checkbox-marked); BoxIcon is the empty one. */
export const CheckboxMarkedIcon = mdi(
  "M10 17L5 12L6.41 10.58L10 14.17L17.59 6.58L19 8M19 3H5C3.89 3 3 3.89 3 5V19C3 19.5304 3.21071 20.0391 3.58579 20.4142C3.96086 20.7893 4.46957 21 5 21H19C19.5304 21 20.0391 20.7893 20.4142 20.4142C20.7893 20.0391 21 19.5304 21 19V5C21 4.46957 20.7893 3.96086 20.4142 3.58579C20.0391 3.21071 19.5304 3 19 3Z",
  24,
);

/** The "doc" glyph of the download rows (Figma uix:file-doc), stroked. */
export const FileDocIcon = ({ className = "h-10 w-10" }: P) => (
  <svg viewBox="0 0 27 34" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
    <path d="M4.96667 0.8H15.8L25.8 10.8V28.3C25.8 29.4051 25.361 30.4649 24.5796 31.2463C23.7982 32.0277 22.7384 32.4667 21.6333 32.4667H4.96667C3.8616 32.4667 2.80179 32.0277 2.02039 31.2463C1.23899 30.4649 0.8 29.4051 0.8 28.3V4.96667C0.8 3.8616 1.23899 2.80179 2.02039 2.02039C2.80179 1.23899 3.8616 0.8 4.96667 0.8Z" />
    <path d="M15.8 0.8V7.46667C15.8 8.35072 16.1512 9.19857 16.7763 9.82369C17.4014 10.4488 18.2493 10.8 19.1333 10.8H25.8M6.63333 15.8H12.4667M6.63333 21.6333H19.9667M6.63333 27.4667H19.9667" />
  </svg>
);

/** Form status in the "Your details" list: waiting, being filled, done (Figma completion states). */
export function StatusDot({ state }: { state: "pending" | "active" | "done" }) {
  return (
    <svg viewBox="0 0 32 32" width="32" height="32" fill="none" aria-hidden="true" className="shrink-0">
      {state === "done" ? (
        <path
          fill="#07695C"
          d="M16 7.66667C11.4167 7.66667 7.66667 11.4167 7.66667 16C7.66667 20.5833 11.4167 24.3333 16 24.3333C20.5833 24.3333 24.3333 20.5833 24.3333 16C24.3333 11.4167 20.5833 7.66667 16 7.66667ZM14.3333 20.1667L10.1667 16L11.3417 14.825L14.3333 17.8083L20.6583 11.4833L21.8333 12.6667L14.3333 20.1667Z"
        />
      ) : state === "active" ? (
        <>
          <circle cx="16" cy="16" r="8.5" stroke="#07695C" />
          <circle cx="16" cy="16" r="4" fill="#07695C" />
        </>
      ) : (
        <circle cx="16" cy="16" r="8.5" fill="white" stroke="#778491" />
      )}
    </svg>
  );
}
