import { useState } from "react";
import { CameraScreen, ExamplePhoto } from "./camera";
import {
  FEEDBACK_URL,
  attachmentQuestions,
  checklist,
  formatAnswer,
  machines,
  nextSteps,
  otherAttachmentsLabel,
  triChoices,
  triLabel,
  type AttachmentId,
  type Machine,
  type MissingField,
  type PhotoRequest,
  type TriState,
} from "./data";

export type Shot = {
  status: "done" | "skipped";
  url?: string;
};

type AttachmentMap = Record<AttachmentId, TriState>;

export function MachineStep({
  machine,
  onMachine,
  attachments,
  onAttachment,
  other,
  onOther,
}: {
  machine: Machine;
  onMachine: (id: string) => void;
  attachments: AttachmentMap;
  onAttachment: (id: AttachmentId, value: TriState) => void;
  other: string;
  onOther: (value: string) => void;
}) {
  return (
    <section className="screen">
      <h2 aria-live="polite">Your machine</h2>
      <p className="lede">
        Your installation is coming up. A few minutes now saves time on the day.
      </p>

      <article className="card">
        <h3>From your order</h3>
        <p className="kicker">Machine type</p>
        <p className="machine-name">{machine.label}</p>
        <label className="field-label" htmlFor="machine">
          Not right? Change
        </label>
        <select
          id="machine"
          value={machine.id}
          onChange={(event) => onMachine(event.target.value)}>
          {machines.map((item) => (
            <option key={item.id} value={item.id}>
              {item.label}
            </option>
          ))}
        </select>
      </article>

      <article className="card stack">
        <h3>Attachments</h3>
        {attachmentQuestions.map((question) => (
          <Segmented
            key={question.id}
            name={question.id}
            label={question.label}
            value={attachments[question.id]}
            onChange={(value) => onAttachment(question.id, value)}
          />
        ))}
        <div>
          <label className="field-label" htmlFor="other-attachments">
            {otherAttachmentsLabel}
          </label>
          <input
            id="other-attachments"
            type="text"
            value={other}
            placeholder="Optional"
            autoComplete="off"
            onChange={(event) => onOther(event.target.value)}
          />
        </div>
      </article>
    </section>
  );
}

export function PhotosStep({
  photos,
  shots,
  onTake,
  onRemove,
  onSkip,
}: {
  photos: PhotoRequest[];
  shots: Record<string, Shot>;
  onTake: (id: string, file: File) => void;
  onRemove: (id: string) => void;
  onSkip: (id: string) => void;
}) {
  const [openId, setOpenId] = useState<string | null>(null);
  const openPhoto = photos.find((item) => item.id === openId) ?? null;

  return (
    <section className="screen">
      <h2 aria-live="polite">Photos of your machine</h2>
      <p className="lede">Your answers decide which photos we ask for.</p>
      <ul className="photo-list">
        {photos.map((photo) => {
          const shot = shots[photo.id];
          const status = shot?.status ?? "todo";
          const url = shot?.status === "done" ? shot.url : undefined;
          return (
            <li key={photo.id} className="photo-block">
              <article className="card">
                <div className="photo-head">
                  <span className="photo-icon">
                    <IconCamera />
                  </span>
                  <h3>{photo.title}</h3>
                  <ExamplePhoto
                    src={photo.example}
                    alt=""
                    className="example-card"
                  />
                  <Status status={status} />
                </div>
                <p className="tip">{photo.tip}</p>
                {photo.note ? <p className="note">{photo.note}</p> : null}
                {url ? (
                  <img
                    className="thumb"
                    src={url}
                    alt={`Photo: ${photo.title}`}
                  />
                ) : null}
                <div className="actions">
                  {url ? (
                    <>
                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={() => setOpenId(photo.id)}
                      >
                        Retake
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={() => onRemove(photo.id)}
                      >
                        Remove
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => setOpenId(photo.id)}
                    >
                      Take photo
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => onSkip(photo.id)}
                  >
                    Skip
                  </button>
                </div>
              </article>
              {photo.reason ? <p className="reason">{photo.reason}</p> : null}
            </li>
          );
        })}
      </ul>
      <p className="lede">Photos stay on this phone. Nothing is uploaded.</p>
      {openPhoto ? (
        <CameraScreen
          photo={openPhoto}
          onClose={() => setOpenId(null)}
          onUse={(file) => {
            onTake(openPhoto.id, file);
            setOpenId(null);
          }}
        />
      ) : null}
    </section>
  );
}

export function MissingStep({
  fields,
  answers,
  onAnswer,
  checks,
  onCheck,
}: {
  fields: MissingField[];
  answers: Record<string, string>;
  onAnswer: (id: string, value: string) => void;
  checks: Record<string, boolean>;
  onCheck: (id: string, checked: boolean) => void;
}) {
  return (
    <section className="screen">
      <h2 aria-live="polite">Missing from your order</h2>
      <div className="stack">
        <h3 className="section-title">Sales left these empty</h3>
        {fields.map((field) => {
          const inputId = `missing-${field.id}`;
          return (
            <article key={field.id} className="card">
              <div className="field-head">
                <label htmlFor={inputId}>{field.label}</label>
                <span className="tag">Missing</span>
              </div>
              <MissingControl
                id={inputId}
                field={field}
                value={answers[field.id] ?? ""}
                onAnswer={onAnswer}
              />
            </article>
          );
        })}
      </div>

      <div className="stack">
        <h3 className="section-title">Before the visit</h3>
        <div className="card">
          <ul className="checks">
            {checklist.map((item) => (
              <li key={item.id}>
                <label className="check">
                  <input
                    type="checkbox"
                    checked={checks[item.id] ?? false}
                    onChange={(event) => onCheck(item.id, event.target.checked)}
                  />
                  <span>{item.label}</span>
                </label>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

export function DoneStep({
  machine,
  attachments,
  other,
  photos,
  shots,
  fields,
  answers,
  checks,
  onStartOver,
}: {
  machine: Machine;
  attachments: AttachmentMap;
  other: string;
  photos: PhotoRequest[];
  shots: Record<string, Shot>;
  fields: MissingField[];
  answers: Record<string, string>;
  checks: Record<string, boolean>;
  onStartOver: () => void;
}) {
  const taken = photos.flatMap((photo) => {
    const shot = shots[photo.id];
    if (shot?.status === "done" && shot.url) {
      return [{ id: photo.id, title: photo.title, url: shot.url }];
    }
    return [];
  });
  const answered = fields.flatMap((field) => {
    const value = (answers[field.id] ?? "").trim();
    if (!value) return [];
    return [
      { id: field.id, label: field.label, value: formatAnswer(field, value) },
    ];
  });
  const checkedCount = checklist.filter((item) => checks[item.id]).length;
  const otherValue = other.trim();

  return (
    <section className="screen">
      <div className="thanks">
        <div className="thanks-icon" aria-hidden="true">
          <IconCheck large />
        </div>
        <h2 aria-live="polite">Thanks, that's everything we need.</h2>
      </div>

      <article className="card summary-card">
        <h3>Summary</h3>
        <div className="summary-block">
          <h3>Machine</h3>
          <p className="summary-value">{machine.label}</p>
        </div>
        <div className="summary-block">
          <h3>Attachments</h3>
          <ul className="kv">
            {attachmentQuestions.map((question) => (
              <li key={question.id}>
                <span className="k">{question.label}</span>
                <span className="v">{triLabel(attachments[question.id])}</span>
              </li>
            ))}
            {otherValue ? (
              <li>
                <span className="k">{otherAttachmentsLabel}</span>
                <span className="v">{otherValue}</span>
              </li>
            ) : null}
          </ul>
        </div>
        <div className="summary-block">
          <h3>Photos</h3>
          <p className="summary-value">
            {taken.length} of {photos.length} photos taken
          </p>
          {taken.length > 0 ? (
            <ul className="thumbs">
              {taken.map((photo) => (
                <li key={photo.id}>
                  <img src={photo.url} alt={`Photo: ${photo.title}`} />
                </li>
              ))}
            </ul>
          ) : null}
        </div>
        <div className="summary-block">
          <h3>Answered missing fields</h3>
          {answered.length > 0 ? (
            <ul className="kv">
              {answered.map((field) => (
                <li key={field.id}>
                  <span className="k">{field.label}</span>
                  <span className="v">{field.value}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="lede">None answered</p>
          )}
        </div>
        <div className="summary-block">
          <h3>Checklist</h3>
          <p className="summary-value">
            {checkedCount} of {checklist.length} checked
          </p>
        </div>
      </article>

      <article className="card">
        <h3>What happens next</h3>
        <ol className="next-steps">
          {nextSteps.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ol>
      </article>

      <div className="stack">
        <button type="button" className="btn btn-primary" onClick={onStartOver}>
          Start over
        </button>
        {FEEDBACK_URL ? (
          <a
            className="btn btn-secondary"
            href={FEEDBACK_URL}
            target="_blank"
            rel="noopener noreferrer">
            What's missing in this sketch?
          </a>
        ) : null}
      </div>
    </section>
  );
}

function Segmented({
  name,
  label,
  value,
  onChange,
}: {
  name: string;
  label: string;
  value: TriState;
  onChange: (value: TriState) => void;
}) {
  return (
    <fieldset className="segment-field">
      <legend>{label}</legend>
      <div className="segment">
        {triChoices.map((choice) => {
          const selected = value === choice.value;
          return (
            <label
              key={choice.value}
              className={
                selected ? "segment-option is-selected" : "segment-option"
              }>
              <input
                type="radio"
                name={name}
                value={choice.value}
                checked={selected}
                onChange={() => onChange(choice.value)}
              />
              {choice.label}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

function MissingControl({
  id,
  field,
  value,
  onAnswer,
}: {
  id: string;
  field: MissingField;
  value: string;
  onAnswer: (id: string, value: string) => void;
}) {
  if (field.kind === "choice") {
    return (
      <select
        id={id}
        value={value}
        onChange={(event) => onAnswer(field.id, event.target.value)}>
        <option value="">Choose one</option>
        {field.options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    );
  }

  if (field.kind === "number") {
    return (
      <input
        id={id}
        type="number"
        inputMode="numeric"
        autoComplete="off"
        value={value}
        onChange={(event) => onAnswer(field.id, event.target.value)}
      />
    );
  }

  if (field.kind === "week") {
    return (
      <input
        id={id}
        type="week"
        autoComplete="off"
        value={value}
        onChange={(event) => onAnswer(field.id, event.target.value)}
      />
    );
  }

  return (
    <input
      id={id}
      type="text"
      autoComplete="off"
      value={value}
      onChange={(event) => onAnswer(field.id, event.target.value)}
    />
  );
}

function Status({ status }: { status: "todo" | "done" | "skipped" }) {
  if (status === "done") {
    return (
      <span className="status status-done">
        <IconCheck />
        Done
      </span>
    );
  }
  if (status === "skipped") {
    return (
      <span className="status status-skipped">
        <IconMinus />
        Skipped
      </span>
    );
  }
  return (
    <span className="status status-todo">
      <IconCircle />
      To do
    </span>
  );
}

function IconCamera() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 8h3.2l1.6-2h6.4l1.6 2H20v11H4V8z" />
      <circle cx="12" cy="13" r="3.2" />
    </svg>
  );
}

function IconCheck({ large = false }: { large?: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={large ? "icon-large" : undefined}>
      <path d="M5 12.5 10 17.5 19 7.5" />
    </svg>
  );
}

function IconCircle() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="7" />
    </svg>
  );
}

function IconMinus() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M6 12h12" />
    </svg>
  );
}
