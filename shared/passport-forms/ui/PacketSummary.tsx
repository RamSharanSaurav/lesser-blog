// The packet a situation adds up to: forms (each linking to its page), the
// documents to gather and what VFS charges. From the engine (Nov 2026 VFS
// checklists), same as the app. Styled after the Figma "Your packet" panel.

import { FORM_BY_ID, type Packet } from "../engine/packet";
import { VFS_FEES } from "../engine/rules/vfs-fees";
import { DocTile, PacketHeading, Tag } from "./bits";
import { ChevronRightIcon } from "./icons";

export function PacketSummary({ packet, formHref, compact }: { packet: Packet; formHref?: (id: string) => string; compact?: boolean }) {
  const city = packet.mission?.name.replace("Consulate General of India, ", "").replace("Embassy of India, ", "");
  const docCount = packet.docs.length + packet.extra.length;
  const pad = compact ? "px-4 sm:px-5" : "px-5";
  return (
    <div className="flex flex-col overflow-hidden rounded-[max(14px,calc(20*var(--fx,1px)))] border border-[#eee] bg-white" aria-live="polite">
      <div className={`flex flex-col gap-2 border-b border-[#eee] py-4 ${pad}`}>
        <p className="m-0 text-[14px] font-semibold leading-6 text-[#778491]">Your packet: {packet.forms.length + docCount} items</p>
        <p className="m-0 flex flex-wrap items-center gap-x-5 gap-y-1 text-[#1d2826]">
          <b className="text-[length:max(16px,calc(19*var(--fx,1px)))] font-extrabold leading-snug">{packet.forms.length} forms</b>
          <span className="text-[14px] font-semibold leading-6">+ {docCount} documents</span>
        </p>
        <div className="flex flex-wrap gap-1.5">
          <Tag>{packet.cl}</Tag>
          {city && <Tag tone="g">{city}</Tag>}
          {packet.tatkal && <Tag tone="w">Tatkal</Tag>}
        </div>
      </div>

      <div className={`border-b border-[#eee] py-4 ${pad}`}>
        <div className="mb-3">
          <PacketHeading>Paid to VFS when you register</PacketHeading>
        </div>
        <div className="overflow-hidden rounded-[max(14px,calc(20*var(--fx,1px)))] border border-[#eee] bg-[#fafafa]">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-3 border-b border-dashed border-[#778491] p-4 text-[length:max(13px,calc(14*var(--fx,1px)))] leading-5 tabular-nums text-[#778491]">
            {packet.fees.map(([label, amt]) => (
              <span key={label} className="contents">
                <span className="font-semibold">{label}</span>
                <span className="font-bold">${amt}</span>
              </span>
            ))}
          </div>
          <div className="flex items-center justify-between gap-4 p-4">
            <div className="flex flex-col gap-1">
              <span className="text-[length:max(14px,calc(15*var(--fx,1px)))] font-bold leading-6 text-[#1d2826]">Total</span>
              <small className="text-[12px] font-medium leading-5 text-[#778491] sm:text-[14px] sm:leading-6">Card payments add {VFS_FEES.cardSurchargePct}%. From the VFS USA fee table, Nov 2026.</small>
            </div>
            <span className="text-[length:max(16px,calc(19*var(--fx,1px)))] font-bold leading-snug tabular-nums text-black">${packet.total}</span>
          </div>
        </div>
      </div>
      <div className={`flex flex-col gap-1 pt-5 ${pad}`}>
        <PacketHeading>Forms ({packet.forms.length})</PacketHeading>
      </div>
      <ul className={`m-0 flex list-none flex-col gap-2.5 p-0 pb-4 pt-2 ${pad}`}>
        {packet.forms.map((id) => {
          const f = FORM_BY_ID[id];
          const body = (
            <>
              <DocTile small={compact} />
              <span className="flex min-w-0 flex-1 flex-col gap-1">
                <span className={`font-bold ${formHref ? "text-[#07695c] group-hover/row:underline decoration-[#28a291] underline-offset-4" : "text-[#1d2826]"} ${compact ? "text-[length:max(13px,calc(14*var(--fx,1px)))] leading-5" : "text-[length:max(14px,calc(15*var(--fx,1px)))] leading-6"}`}>{f.name}</span>
                {!compact && (
                  <span className="block text-[14px] font-medium leading-6 text-[#1d2826]">
                    {f.when} Signs: {f.signs}. Notary: {f.notary}.
                  </span>
                )}
                <span className="flex flex-wrap items-center gap-1.5">{id === "govform" ? <Tag>Online · answers prepared</Tag> : <Tag tone="g">Filled for you</Tag>}</span>
              </span>
              {formHref && (
                <span className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-[#07695c] bg-white px-3.5 text-[13px] font-extrabold leading-6 text-[#07695c] transition-colors group-hover/row:bg-[#07695c] group-hover/row:text-white">
                  <span className="hidden sm:inline">Open form</span>
                  <ChevronRightIcon className="h-4 w-4 shrink-0" />
                </span>
              )}
            </>
          );
          return (
            <li key={id} className={`m-0 rounded-xl border border-[#eee] bg-white ${formHref ? "transition-all duration-200 hover:border-[#07695c] hover:bg-[#ecfffc]/50 hover:shadow-[0_2px_10px_rgba(7,105,92,0.12)]" : ""}`}>
              {formHref ? (
                <a href={formHref(id)} className={`group/row flex w-full items-center gap-3 rounded-xl px-3 py-3 no-underline sm:gap-4 ${compact ? "" : "sm:px-4 sm:py-4"}`}>
                  {body}
                </a>
              ) : (
                <div className={`flex w-full items-center gap-3 px-3 py-3 sm:gap-4 ${compact ? "" : "sm:px-4 sm:py-4"}`}>{body}</div>
              )}
            </li>
          );
        })}
      </ul>

    </div>
  );
}
