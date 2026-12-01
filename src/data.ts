/**
 * All renameable content lives here.
 * Change labels freely. Keep the ids stable so answers stay attached
 * while someone is clicking through the sketch.
 * Nothing in this file is stored or sent.
 */

export type TriState = "yes" | "no" | "not-sure";

export const triChoices: { value: TriState; label: string }[] = [
  { value: "yes", label: "Yes" },
  { value: "no", label: "No" },
  { value: "not-sure", label: "Not sure" },
];

export function triLabel(value: TriState): string {
  return (
    triChoices.find((choice) => choice.value === value)?.label ?? "Not sure"
  );
}

export type Machine = {
  id: string;
  /** Customer-facing name on screen 1 and in the summary. */
  label: string;
  /** Adds the "Boom and swing joint" photo. */
  swingBoom: boolean;
  /** Adds the "Rear and counterweight" photo. Midi excavators only. */
  midi: boolean;
};

export const machines: Machine[] = [
  {
    id: "compact-8",
    label: "Compact excavator, 8 t",
    swingBoom: false,
    midi: false,
  },
  {
    id: "midi-10",
    label: "Midi excavator, 10 t",
    swingBoom: false,
    midi: true,
  },
  {
    id: "crawler-22",
    label: "Crawler excavator, 22 t",
    swingBoom: false,
    midi: false,
  },
  {
    id: "swing-14",
    label: "Swing boom excavator, 14 t",
    swingBoom: true,
    midi: false,
  },
  {
    id: "wheeled-18",
    label: "Wheeled excavator, 18 t",
    swingBoom: false,
    midi: false,
  },
  {
    id: "midi-swing-9",
    label: "Midi excavator with swing boom, 9 t",
    swingBoom: true,
    midi: true,
  },
];

export function pickMachineId(): string {
  const index = Math.floor(Math.random() * machines.length);
  return machines[index]?.id ?? machineById("").id;
}

export function machineById(id: string): Machine {
  const found = machines.find((item) => item.id === id);
  if (found) return found;
  const fallback = machines[0];
  if (!fallback) {
    throw new Error("Add at least one machine in src/data.ts");
  }
  return fallback;
}

export type AttachmentId = "tiltrotator" | "quickCoupler" | "oldSystem";

/** Quick coupler is collected, and it does not add a photo. */
export const attachmentQuestions: { id: AttachmentId; label: string }[] = [
  { id: "tiltrotator", label: "Tiltrotator" },
  { id: "quickCoupler", label: "Quick coupler" },
  { id: "oldSystem", label: "Old machine-control system fitted" },
];

export const otherAttachmentsLabel = "Other attachments";

export function defaultAttachments(): Record<AttachmentId, TriState> {
  return {
    tiltrotator: "not-sure",
    quickCoupler: "not-sure",
    oldSystem: "not-sure",
  };
}

/**
 * Photo rules, in the order they appear.
 * `when` decides if a card is on the list:
 * - always: every machine
 * - swing-boom: the chosen machine has a swing boom
 * - tiltrotator: tiltrotator answer is yes
 * - no-tiltrotator: tiltrotator answer is no or not sure (the bucket shot)
 * - old-system: old system answer is yes
 * - midi: the chosen machine is a midi excavator
 */
export type PhotoWhen =
  | "always"
  | "swing-boom"
  | "tiltrotator"
  | "no-tiltrotator"
  | "old-system"
  | "midi";

export type PhotoShape = "wide" | "standard";

export type PhotoRule = {
  id: string;
  title: string;
  tip: string;
  /** Extra line inside the card. The swing shot uses this for the scale marker. */
  note?: string;
  when: PhotoWhen;
  /** Wide shots use a 16:9 capture window. Standard shots save the whole preview. */
  shape: PhotoShape;
  /** Drop a matching file in public/examples. A missing file shows a placeholder. */
  example?: string;
};

export const photoRules: PhotoRule[] = [
  {
    id: "side",
    title: "Whole machine from the side",
    tip: "Step back so the whole machine fits.",
    when: "always",
    shape: "wide",
    example: "/examples/side.jpg",
  },
  {
    id: "swing-joint",
    title: "Boom and swing joint",
    tip: "Get close to where the boom turns.",
    note: "Tip: put the scale marker next to it, so we can estimate cable lengths.",
    when: "swing-boom",
    shape: "standard",
    example: "/examples/swing-joint.jpg",
  },
  {
    id: "tiltrotator",
    title: "Tiltrotator and hoses",
    tip: "Include the hoses where they meet the attachment.",
    when: "tiltrotator",
    shape: "standard",
    example: "/examples/tiltrotator.jpg",
  },
  {
    id: "bucket",
    title: "Bucket or attachment",
    tip: "Show the attachment that is on the machine now.",
    when: "no-tiltrotator",
    shape: "standard",
    example: "/examples/bucket.jpg",
  },
  {
    id: "old-cab",
    title: "Old display and wiring in the cab",
    tip: "Fine to skip in the demo.",
    when: "old-system",
    shape: "standard",
    example: "/examples/old-cab.jpg",
  },
  {
    id: "rear",
    title: "Rear and counterweight",
    tip: "Stand behind the machine, a few steps back.",
    when: "midi",
    shape: "wide",
    example: "/examples/rear.jpg",
  },
];

/** Shown under a card when that photo is on the list because of an answer or the machine. */
export const photoReasons = {
  swingBoom: "Added because this machine has a swing boom",
  tiltrotatorYes: "Added because you said tiltrotator: yes",
  tiltrotatorNo: "Added because you said tiltrotator: no",
  tiltrotatorNotSure: "Added because you said tiltrotator: not sure",
  oldSystem: "Added because you said old machine-control system: yes",
  midi: "Added because this is a midi excavator",
};

export type PhotoRequest = {
  id: string;
  title: string;
  tip: string;
  note?: string;
  reason?: string;
  shape: PhotoShape;
  example?: string;
};

export function photosFor(input: {
  machine: Machine;
  tiltrotator: TriState;
  oldSystem: TriState;
}): PhotoRequest[] {
  return photoRules
    .filter((rule) => ruleApplies(rule, input))
    .map((rule) => ({
      id: rule.id,
      title: rule.title,
      tip: rule.tip,
      note: rule.note,
      reason: reasonFor(rule, input.tiltrotator),
      shape: rule.shape,
      example: rule.example,
    }));
}

function ruleApplies(
  rule: PhotoRule,
  input: { machine: Machine; tiltrotator: TriState; oldSystem: TriState },
): boolean {
  switch (rule.when) {
    case "always":
      return true;
    case "swing-boom":
      return input.machine.swingBoom;
    case "tiltrotator":
      return input.tiltrotator === "yes";
    case "no-tiltrotator":
      return input.tiltrotator !== "yes";
    case "old-system":
      return input.oldSystem === "yes";
    case "midi":
      return input.machine.midi;
    default: {
      const neverWhen: never = rule.when;
      return neverWhen;
    }
  }
}

function reasonFor(rule: PhotoRule, tiltrotator: TriState): string | undefined {
  switch (rule.when) {
    case "always":
      return undefined;
    case "swing-boom":
      return photoReasons.swingBoom;
    case "tiltrotator":
      return photoReasons.tiltrotatorYes;
    case "no-tiltrotator":
      return tiltrotator === "no"
        ? photoReasons.tiltrotatorNo
        : photoReasons.tiltrotatorNotSure;
    case "old-system":
      return photoReasons.oldSystem;
    case "midi":
      return photoReasons.midi;
    default: {
      const neverWhen: never = rule.when;
      return neverWhen;
    }
  }
}

export type MissingField =
  | { id: string; label: string; kind: "number" | "text" | "week" }
  | { id: string; label: string; kind: "choice"; options: string[] };

/**
 * Sales-gap questions. Each phone shows 2 or 3 of these, chosen on load,
 * so a table of colleagues does not all see the same form.
 */
export const missingFieldPool: MissingField[] = [
  { id: "year", label: "Machine year", kind: "number" },
  {
    id: "where",
    label: "Where is the machine during installation?",
    kind: "choice",
    options: ["Our yard", "On a site", "At a dealer"],
  },
  { id: "who", label: "Who meets the technician?", kind: "text" },
  { id: "week", label: "Preferred installation week", kind: "week" },
  {
    id: "tilt-brand",
    label: "Is there a tiltrotator brand or model we should know?",
    kind: "text",
  },
];

export function pickMissingFields(): MissingField[] {
  const count = Math.random() < 0.5 ? 2 : 3;
  const shuffled = [...missingFieldPool];
  for (let i = shuffled.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const current = shuffled[i];
    shuffled[i] = shuffled[j] ?? current;
    shuffled[j] = current;
  }
  const picked = new Set(shuffled.slice(0, count).map((field) => field.id));
  return missingFieldPool.filter((field) => picked.has(field.id));
}

export function formatAnswer(field: MissingField, value: string): string {
  if (field.kind === "week") {
    const match = /^(\d{4})-W(\d{2})$/.exec(value);
    if (match) {
      return `Week ${Number(match[2])}, ${match[1]}`;
    }
  }
  return value;
}

export const checklist: { id: string; label: string }[] = [
  { id: "battery", label: "Battery charged" },
  { id: "fuel", label: "Fuel tank filled" },
  { id: "cab", label: "Cab cleared of tools and loose items" },
  { id: "parked", label: "Machine parked on firm ground, easy to reach" },
];

export const nextSteps: string[] = [
  "We prepare the kit for your machine",
  "Your technician gets a briefing for this machine",
  "We confirm the installation date with you.",
];

/**
 * Paste a form URL to show "What's missing in this sketch?" on the last screen.
 * Leave it empty to hide that button.
 */
export const FEEDBACK_URL: string = "";
