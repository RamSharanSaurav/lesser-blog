// The Figma "Passport forms" look (Lesser Tax Website file, DES-13), as plain
// Tailwind classes so the public forms pages and the blog widgets share it.
// Ink #1d2826, teal #07695c, accent #28a291, muted #778491, border #eee,
// off-white #fafafa, mint #ecfffc.
//
// Sizes are compact on purpose: each is max(floor, design value x --fx). On the
// marketing site --fx is one pixel of the 1920 design on laptops (see index.css)
// and 1px elsewhere; in the blog --fx is not defined, so the 1px fallback keeps
// the design value. Floors keep text readable (13px body, 14px titles, 12px labels).
// Every class is written out in full so Tailwind finds it.

export const INK = "text-[#1d2826]";
export const R_CARD = "rounded-[max(14px,calc(20*var(--fx,1px)))]";
export const P_CARD = "p-[max(14px,calc(20*var(--fx,1px)))]";
export const PX_CARD = "px-[max(14px,calc(20*var(--fx,1px)))]";
export const PY_ROW = "py-[max(10px,calc(14*var(--fx,1px)))]";
export const GAP = "gap-[max(12px,calc(16*var(--fx,1px)))]";
/** Row and card titles: 15px at 1920, never under 14px. */
export const T_TITLE = "text-[length:max(14px,calc(15*var(--fx,1px)))] font-bold leading-snug text-[#1d2826]";
/** Small body text: 14px at 1920, never under 13px. */
export const T_BODY = "text-[length:max(13px,calc(14*var(--fx,1px)))] font-medium leading-5";
/** Block titles ("Rather not deal with this?", "All 4 forms in one PDF"). */
export const T_BLOCK = "text-[length:max(16px,calc(19*var(--fx,1px)))] font-extrabold leading-snug text-[#1d2826]";

export const CARD = `${R_CARD} border border-[#eee] bg-white`;
export const PANEL = CARD;
export const EYEBROW = "text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#28a291]";
export const SUBTITLE = "text-[length:clamp(14px,calc(16*var(--fx,1px)),16px)] font-medium leading-relaxed text-[#1d2826]";
export const SECTION_TITLE = "text-[length:max(14px,calc(16*var(--fx,1px)))] font-bold leading-6 text-[#1d2826]";
export const CARD_TITLE = T_BLOCK;
export const FIELD_LABEL = "mb-1 block text-[12px] font-bold leading-4 text-[#778491]";
export const FIELD_HINT = "mt-1 text-[12px] font-medium leading-4 text-[#778491]";
export const FIELD_ERROR = "mt-1 text-[12px] font-semibold leading-4 text-red-600";
/** Teal pill: the design's "Buttons" component, 40px on laptops, 48px on a 1920 screen. */
export const BTN_PRIMARY =
  "inline-flex h-[max(40px,calc(48*var(--fx,1px)))] items-center justify-center gap-2 rounded-full bg-[#07695c] px-[max(20px,calc(32*var(--fx,1px)))] text-[14px] font-extrabold leading-6 text-white no-underline transition-colors duration-200 hover:bg-[#055247] disabled:cursor-not-allowed disabled:opacity-60";
/** The same pill, outlined (the design's "Download all"). */
export const BTN_OUTLINE =
  "inline-flex h-[max(40px,calc(48*var(--fx,1px)))] items-center justify-center gap-2 rounded-full border border-[#07695c] bg-white px-[max(20px,calc(32*var(--fx,1px)))] text-[14px] font-extrabold leading-6 text-[#07695c] no-underline transition-colors duration-200 hover:bg-[#ecfffc] disabled:cursor-not-allowed disabled:opacity-60";
/** Smaller outlined pill for in-line actions (Fill, Download PDF). */
export const BTN_PILL_SM =
  "inline-flex h-9 items-center gap-2 rounded-full border border-[#07695c] bg-white px-4 text-[13px] font-extrabold leading-6 text-[#07695c] no-underline transition-colors duration-200 hover:bg-[#ecfffc] disabled:cursor-not-allowed disabled:opacity-60";
/** "Download" in a row: teal text with the tray icon. */
export const BTN_TEXT =
  "inline-flex min-h-9 items-center gap-2 rounded-full px-1 text-[13px] font-bold leading-6 text-[#07695c] transition-colors hover:text-[#055247] hover:underline disabled:cursor-not-allowed disabled:opacity-60";
export const LINK = "font-bold text-[#07695c] underline-offset-4 decoration-[#28a291] hover:underline";
/** Mint tile that holds a document icon. */
export const ICON_TILE = "grid size-[max(38px,calc(48*var(--fx,1px)))] shrink-0 place-items-center rounded-[10px] bg-[#ecfffc] text-[#07695c] [&>svg]:size-5";

/** Inputs are 16 px on phones: iOS zooms into anything smaller (LD-81). */
export function fieldClass(error?: unknown, hub?: boolean): string {
  // `hub` is the Figma size of the hub's "Fill the forms" step (20 x 16 px padding at 1920, never larger).
  const pad = hub ? "px-[clamp(14px,calc(20*var(--fx,1px)),20px)] py-[clamp(10px,calc(16*var(--fx,1px)),16px)]" : "px-[max(14px,calc(18*var(--fx,1px)))] py-[max(10px,calc(13*var(--fx,1px)))]";
  return `w-full rounded-lg border bg-white ${pad} text-[16px] sm:text-[14px] font-medium leading-6 text-[#1d2826] placeholder:font-medium placeholder:text-[#778491] outline-none transition-colors duration-150 hover:border-[#07695c]/40 focus:border-[#07695c] focus:ring-[3px] focus:ring-[#07695c]/15 ${
    error ? "border-red-400 hover:border-red-400 focus:border-red-500 focus:ring-red-500/15" : "border-[#eee]"
  }`;
}

/** An answer pill: white with a #eee border, teal when picked. */
export function chipClass(selected: boolean, hub?: boolean): string {
  // `hub` is the Figma pill of the hub's question card (20 x 12 px at 1920, never larger).
  const size = hub
    ? "px-4 py-2.5 sm:px-5 sm:py-3 lg:px-[clamp(14px,calc(20*var(--fx,1px)),20px)] lg:py-[clamp(9px,calc(12*var(--fx,1px)),12px)] text-[length:clamp(13px,calc(14*var(--fx,1px)),14px)]"
    : "px-[max(14px,calc(18*var(--fx,1px)))] py-[max(8px,calc(10*var(--fx,1px)))] text-[length:max(13px,calc(14*var(--fx,1px)))]";
  return `inline-flex cursor-pointer items-center gap-2 rounded-full border ${size} font-semibold leading-6 transition-colors duration-150 ${
    selected ? "border-[#07695c] bg-[#07695c] text-white" : "border-[#eee] bg-white text-[#778491] hover:border-[#07695c]/40 hover:text-[#1d2826]"
  }`;
}
