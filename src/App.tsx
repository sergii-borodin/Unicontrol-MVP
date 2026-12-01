import { useEffect, useRef, useState } from "react";
import {
  defaultAttachments,
  machineById,
  photosFor,
  pickMachineId,
  pickMissingFields,
  type AttachmentId,
  type MissingField,
  type TriState,
} from "./data";
import { DoneStep, MachineStep, MissingStep, PhotosStep, type Shot } from "./ui";

const STEP_COUNT = 4;

export function App() {
  const mainRef = useRef<HTMLElement | null>(null);
  const [step, setStep] = useState(1);
  const [machineId, setMachineId] = useState(pickMachineId);
  const [attachments, setAttachments] = useState(defaultAttachments);
  const [otherAttachments, setOtherAttachments] = useState("");
  const [shots, setShots] = useState<Record<string, Shot>>({});
  const [missingFields, setMissingFields] = useState<MissingField[]>(pickMissingFields);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [checks, setChecks] = useState<Record<string, boolean>>({});

  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0, left: 0 });
  }, [step]);

  const machine = machineById(machineId);
  const photos = photosFor({
    machine,
    tiltrotator: attachments.tiltrotator,
    oldSystem: attachments.oldSystem,
  });

  function setAttachment(id: AttachmentId, value: TriState) {
    setAttachments((current) => ({ ...current, [id]: value }));
  }

  function takePhoto(id: string, file: File) {
    const url = URL.createObjectURL(file);
    setShots((current) => {
      const previous = current[id]?.url;
      if (previous) URL.revokeObjectURL(previous);
      return { ...current, [id]: { status: "done", url } };
    });
  }

  function removePhoto(id: string) {
    setShots((current) => {
      const previous = current[id]?.url;
      if (previous) URL.revokeObjectURL(previous);
      const next = { ...current };
      delete next[id];
      return next;
    });
  }

  function skipPhoto(id: string) {
    setShots((current) => {
      const previous = current[id]?.url;
      if (previous) URL.revokeObjectURL(previous);
      return { ...current, [id]: { status: "skipped" } };
    });
  }

  function startOver() {
    setShots((current) => {
      for (const shot of Object.values(current)) {
        if (shot.url) URL.revokeObjectURL(shot.url);
      }
      return {};
    });
    setMachineId(pickMachineId());
    setAttachments(defaultAttachments());
    setOtherAttachments("");
    setMissingFields(pickMissingFields());
    setAnswers({});
    setChecks({});
    setStep(1);
  }

  return (
    <div className="app">
      <div className="top">
        <p className="banner">A sketch to react to · nothing is saved or sent</p>
        <header className="header">
          <div className="header-row">
            <h1>Installation prep</h1>
            <p id="step-heading" aria-live="polite" aria-atomic="true">
              Step {step} of {STEP_COUNT}
            </p>
          </div>
          <div
            className="progress"
            role="progressbar"
            aria-valuemin={1}
            aria-valuemax={STEP_COUNT}
            aria-valuenow={step}
            aria-labelledby="step-heading"
          >
            <span style={{ width: `${(step / STEP_COUNT) * 100}%` }} />
          </div>
        </header>
      </div>

      <main ref={mainRef} className="main">
        {step === 1 ? (
          <MachineStep
            machine={machine}
            onMachine={setMachineId}
            attachments={attachments}
            onAttachment={setAttachment}
            other={otherAttachments}
            onOther={setOtherAttachments}
          />
        ) : null}
        {step === 2 ? (
          <PhotosStep
            photos={photos}
            shots={shots}
            onTake={takePhoto}
            onRemove={removePhoto}
            onSkip={skipPhoto}
          />
        ) : null}
        {step === 3 ? (
          <MissingStep
            fields={missingFields}
            answers={answers}
            onAnswer={(id, value) => {
              setAnswers((current) => ({ ...current, [id]: value }));
            }}
            checks={checks}
            onCheck={(id, checked) => {
              setChecks((current) => ({ ...current, [id]: checked }));
            }}
          />
        ) : null}
        {step === 4 ? (
          <DoneStep
            machine={machine}
            attachments={attachments}
            other={otherAttachments}
            photos={photos}
            shots={shots}
            fields={missingFields}
            answers={answers}
            checks={checks}
            onStartOver={startOver}
          />
        ) : null}
      </main>

      <div className="bar">
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => setStep((current) => Math.max(1, current - 1))}
          disabled={step === 1}
        >
          Back
        </button>
        {step < STEP_COUNT ? (
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setStep((current) => Math.min(STEP_COUNT, current + 1))}
          >
            {step === 3 ? "Send" : "Next"}
          </button>
        ) : null}
      </div>
    </div>
  );
}
