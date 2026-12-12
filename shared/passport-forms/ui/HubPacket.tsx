// The hub's four-step packet flow, as in the Figma "Passport forms" frames (DES-13):
// 1 Your situation (one question at a time), 2 Your packet (forms, documents),
// 3 Fill the forms (a form list beside one form's fields) and 4 Download (the PDFs and
// what happens next). Only the hub uses it; the form pages and the blog posts keep
// FormFill. The answers (`d`) are one set for the whole packet, so a detail typed for
// one form fills every form that asks it. Each step lives in ./hub.

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { hasChange, validate, type Details, type Packet, type Situation } from "../engine/packet";
import { track } from "./analytics";
import { StepDownload } from "./hub/StepDownload";
import { StepFill } from "./hub/StepFill";
import { StepPacket } from "./hub/StepPacket";
import { StepSituation, questionsFor, type QKey } from "./hub/StepSituation";
import { H_STACK, HubStepper } from "./hub/hub-ui";
import { useDownloads } from "./useDownloads";

type Step = 1 | 2 | 3 | 4;

export function HubPacket({
  id,
  situ,
  d,
  packet,
  source,
  onSitu,
  onDetails,
  formHref,
  signup,
}: {
  id: string;
  situ: Situation;
  d: Details;
  packet: Packet;
  source: string;
  onSitu: (key: keyof Situation, value: string, checked?: boolean) => void;
  onDetails: (k: string, v: string) => void;
  formHref: (id: string) => string;
  /** The "Rather not deal with this?" block, shown inside "What happens next". */
  signup: ReactNode;
}) {
  const formIds = packet.forms;
  const n = formIds.length;
  const idPrefix = `${id}-d`;
  const [step, setStep] = useState<Step>(1);
  const [q, setQ] = useState<QKey>("who");
  const [tab, setTab] = useState<string>(formIds[0]);
  const active = formIds.includes(tab) ? tab : formIds[0];
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [focusNext, setFocusNext] = useState(false);
  const [gathered, setGathered] = useState<Record<string, boolean>>({});
  const spouseVisible = d.married === "yes" || hasChange(situ, "spouse");
  // A form counts as complete once nothing it requires is missing (the same check the download runs).
  const done = useMemo(() => formIds.filter((f) => Object.keys(validate([f], d)).length === 0), [formIds, d]);
  // A step is complete once the reader has finished it; the next one stays locked until then.
  // A completed step can always be revisited.
  const [completed, setCompleted] = useState<Step[]>([]);
  const complete = (s: Step) => setCompleted((c) => (c.includes(s) ? c : [...c, s]));
  const doneSteps = ([1, 2, 3, 4] as Step[]).map((s) => completed.includes(s));
  const locked = ([1, 2, 3, 4] as Step[]).map((s) => doneSteps.slice(0, s - 1).some((x) => !x));
  const { busy, status, download } = useDownloads(situ, d, (key) => {
    complete(4);
    if (key === "all") track("packet_download", { forms: n, source });
    else track("pdf_download", { form: key, source });
  });

  const top = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const prev = useRef({ step, q });

  const goTo = (s: Step) => {
    if (locked[s - 1]) return;
    setStep(s);
    if (s === 3) track("form_view", { form: active, source });
  };

  // After the reader moves to another step or question, put keyboard and screen reader focus on
  // its heading, and on a step change bring the stepper back into view (a phone lands mid-page otherwise).
  useEffect(() => {
    if (prev.current.step === step && prev.current.q === q) return;
    if (prev.current.step !== step) top.current?.scrollIntoView({ block: "start", behavior: "smooth" });
    prev.current = { step, q };
    requestAnimationFrame(() => panel.current?.querySelector<HTMLElement>("[data-hub-focus]")?.focus({ preventScroll: true }));
  }, [step, q]);

  // After a failed download the fields are on step 3: go there and focus the first one missing.
  useEffect(() => {
    if (step !== 3 || !focusNext) return;
    setFocusNext(false);
    requestAnimationFrame(() => (document.querySelector(`[id^="${idPrefix}-"][aria-invalid="true"]`) as HTMLElement | null)?.focus());
  }, [step, focusNext, idPrefix]);

  // Changing an answer in step 1 changes the packet, so filling and downloading have to be confirmed again.
  const changeSitu = (key: keyof Situation, value: string, checked?: boolean) => {
    setCompleted((c) => c.filter((x) => x < 3));
    onSitu(key, value, checked);
  };

  // "Continue to download": every form has to be complete first, otherwise show what is missing.
  const finishFill = () => {
    const e = validate(formIds, d);
    if (Object.keys(e).length) {
      setErrors(e);
      setTab(formIds.find((f) => Object.keys(validate([f], d)).length > 0) ?? formIds[0]);
      setFocusNext(true);
      return;
    }
    setErrors({});
    setCompleted((c) => (c.includes(3) ? c : [...c, 3]));
    setStep(4);
  };

  const change = (k: string, v: string) => {
    onDetails(k, v);
    if (errors[k]) setErrors(({ [k]: _gone, ...rest }) => rest);
  };

  const start = (key: string) => {
    const ids = key === "all" ? formIds : [key];
    const e = validate(ids, d);
    setErrors(e);
    if (Object.keys(e).length) {
      setTab(ids.find((f) => Object.keys(validate([f], d)).length > 0) ?? ids[0]);
      setStep(3);
      setFocusNext(true);
      return;
    }
    void download(key);
  };

  const steps = [
    { title: "Your situation", note: `${questionsFor(situ).length} questions` },
    { title: "Your packet", note: `${n} forms` },
    { title: "Fill the forms", note: `${done.length} of ${n} forms` },
    { title: "Download", note: "Download your filled forms" },
  ];

  return (
    <div className={H_STACK}>
      <div ref={top} className="scroll-mt-24">
        <HubStepper steps={steps} current={step} completed={doneSteps} locked={locked} onSelect={(s) => goTo(s as Step)} />
      </div>

      <div ref={panel}>
        {step === 1 && (
          <StepSituation
            id={id}
            situ={situ}
            q={q}
            onQ={setQ}
            onSitu={changeSitu}
            onDone={() => {
              complete(1);
              setStep(2);
            }}
          />
        )}

        {step === 2 && (
          <StepPacket
            id={id}
            packet={packet}
            formHref={formHref}
            gathered={gathered}
            onGather={(doc, on) => setGathered((g) => ({ ...g, [doc]: on }))}
            onBack={() => goTo(1)}
            onNext={() => {
              complete(2);
              setStep(3);
              track("form_view", { form: active, source });
            }}
          />
        )}

        {step === 3 && (
          <StepFill
            id={id}
            formIds={formIds}
            active={active}
            done={done}
            d={d}
            errors={errors}
            spouseVisible={spouseVisible}
            idPrefix={idPrefix}
            onTab={setTab}
            onChange={change}
            onComplete={(field) => track("field_complete", { form: active, field, source })}
            onBack={() => goTo(2)}
            onNext={finishFill}
          />
        )}

        {step === 4 && <StepDownload formIds={formIds} busy={busy} status={status} onDownload={start} onBack={() => goTo(3)} signup={signup} />}
      </div>
    </div>
  );
}
