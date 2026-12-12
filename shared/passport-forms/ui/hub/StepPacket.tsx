// Step 2, "Your packet" (Figma): two counts, the forms this case needs and the documents to gather, ticked off here.

import { useEffect, useRef, useState } from "react";
import { FORM_BY_ID, type Packet } from "../../engine/packet";
import { Tag } from "../bits";
import { ArrowRightIcon, BoxIcon, CheckboxMarkedIcon } from "../icons";
import { H_BODY, H_CARD, H_GAP, H_PAD, H_PX, H_PY_ROW, H_STACK, H_SUBTITLE, HB_OUTLINE, HB_PRIMARY, HubPanel, HubTile } from "./hub-ui";

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className={`${H_CARD} flex flex-col gap-1 lg:gap-2 ${H_PAD}`}>
      <p className="m-0 text-[length:clamp(13px,calc(14*var(--fx,1px)),14px)] font-bold leading-6 text-[#778491]">{label}</p>
      <p className="m-0 font-display text-[length:clamp(28px,calc(32*var(--fx,1px)),32px)] font-bold leading-[1.3] text-[#1d2826]">{value}</p>
    </div>
  );
}

/** Space kept under the fixed site header while the forms card is stuck. */
const STICKY_GAP = 96;

/**
 * Sticky offset for the forms card on the two-column layout. The card scrolls with
 * the page until its own bottom reaches the bottom of the screen, then it stays put
 * while the taller right column keeps scrolling. A card shorter than the screen
 * sticks just under the header instead.
 */
function useStickyTop() {
  const ref = useRef<HTMLDivElement>(null);
  const [top, setTop] = useState(STICKY_GAP);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => setTop(Math.min(STICKY_GAP, Math.round(window.innerHeight - el.offsetHeight - 24)));
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    window.addEventListener("resize", update);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", update);
    };
  }, []);
  return { ref, top };
}

export function StepPacket({
  id,
  packet,
  gathered,
  onGather,
  onBack,
  onNext,
}: {
  id: string;
  packet: Packet;
  /** Kept so callers need no change; the rows no longer link out. */
  formHref?: (id: string) => string;
  gathered: Record<string, boolean>;
  onGather: (doc: string, on: boolean) => void;
  onBack: () => void;
  onNext: () => void;
}) {
  const docs = [...packet.docs, ...packet.extra];
  const n = packet.forms.length;
  const sticky = useStickyTop();
  return (
    <div className={H_STACK}>
      <h3 tabIndex={-1} data-hub-focus className="sr-only">
        Your packet
      </h3>
      <div className={`grid sm:grid-cols-2 ${H_GAP}`}>
        <Stat label="Forms you will need" value={String(n)} />
        <Stat label="Documents you gather" value={String(docs.length)} />
      </div>

      <div className={`grid items-start ${H_GAP} lg:grid-cols-2`}>
        <div ref={sticky.ref} className="min-w-0 lg:sticky" style={{ top: sticky.top }}>
          <HubPanel title="Forms for your situation" sub="Each one is here for a reason.">
            <ul className={`m-0 flex list-none flex-col p-0 ${H_PX}`}>
              {packet.forms.map((id) => {
                const f = FORM_BY_ID[id];
                return (
                  <li key={id} className={`m-0 border-b border-[#eee] last:border-b-0 ${H_PY_ROW}`}>
                    <div className="flex items-center gap-3 lg:gap-5">
                      <HubTile />
                      <span className="flex min-w-0 flex-1 flex-col gap-1">
                        <b className={H_SUBTITLE}>{f.name}</b>
                        <span className="text-[length:clamp(13px,calc(14*var(--fx,1px)),14px)] font-medium leading-6 text-[#1d2826]">
                          {f.when} Signs: {f.signs}. Notary: {f.notary}.
                        </span>
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
          </HubPanel>
        </div>

        <div className={H_STACK}>
          <HubPanel title="Documents to gather">
            <ul className={`m-0 flex list-none flex-col p-0 ${H_PX}`}>
              {docs.map((row) => {
                const on = !!gathered[row[0]];
                return (
                  <li key={row[0]} className="m-0 border-b border-[#eee] last:border-b-0">
                    <label className={`flex cursor-pointer items-start gap-3 lg:gap-4 ${H_PY_ROW}`}>
                      <input type="checkbox" checked={on} onChange={(e) => onGather(row[0], e.target.checked)} className="peer sr-only" />
                      <span className="mt-0.5 shrink-0 rounded text-[#778491] peer-focus-visible:ring-2 peer-focus-visible:ring-[#07695c] peer-focus-visible:ring-offset-2">
                        {on ? <CheckboxMarkedIcon className="text-[#07695c]" /> : <BoxIcon />}
                      </span>
                      <span className="flex min-w-0 flex-1 flex-col gap-1.5">
                        <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          <b className={H_SUBTITLE}>{row[0]}</b>
                          <Tag tone={/notarized/i.test(row[1]) ? "w" : undefined}>{row[1]}</Tag>
                        </span>
                        {row[2] && <span className={H_BODY}>{row[2]}</span>}
                      </span>
                    </label>
                  </li>
                );
              })}
            </ul>
          </HubPanel>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <button type="button" className={HB_OUTLINE} onClick={onBack}>
          Back to my situation
        </button>
        <button type="button" className={HB_PRIMARY} onClick={onNext} data-testid={`${id}-fill`}>
          Fill my {n} forms
          <ArrowRightIcon />
        </button>
      </div>
    </div>
  );
}
