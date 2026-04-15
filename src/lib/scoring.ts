import type { Answer } from "@/engine/types";

// ── Types ──────────────────────────────────────────────────────────

export type Level = "mild" | "moderate" | "high" | "severe";

export interface Dimension {
  key: string;
  label: string;
  score: number; // 0-100
  level: Level;
}

export interface ProfileMetric {
  label: string;
  value: string;
  color?: string;
}

export interface SummaryRow {
  label: string;
  value: string;
}

export interface QuizProfile {
  overallLevel: Level;
  overallScore: number;
  dimensions: Dimension[];
  metrics: [ProfileMetric, ProfileMetric, ProfileMetric];
  summaryRows: SummaryRow[];
  goalWeeks: number;
}

// ── Helpers ────────────────────────────────────────────────────────

function getSingle(
  answers: Record<string, Answer>,
  id: string,
): string | null {
  const a = answers[id];
  if (!a) return null;
  if (a.type === "single" || a.type === "image") return a.value;
  if (a.type === "text") return a.value;
  return null;
}

function getMulti(
  answers: Record<string, Answer>,
  id: string,
): string[] | null {
  const a = answers[id];
  if (!a) return null;
  if (a.type === "multi") return a.values;
  return null;
}

function getLikert(
  answers: Record<string, Answer>,
  id: string,
): number | null {
  const a = answers[id];
  if (!a) return null;
  if (a.type === "likert") return a.value;
  return null;
}

function mapSingle(
  value: string | null,
  mapping: Record<string, number>,
  fallback = 50,
): number {
  if (value === null) return fallback;
  return mapping[value] ?? fallback;
}

function mapMulti(
  values: string[] | null,
  total: number,
  exclude?: string[],
): number {
  if (!values) return 50;
  const filtered = exclude
    ? values.filter((v) => !exclude.includes(v))
    : values;
  return Math.round((filtered.length / total) * 100);
}

/** Likert 1-5 → 0-100 (higher likert = higher score) */
function likertScore(value: number | null): number {
  if (value === null) return 50;
  return (value - 1) * 25;
}

/** Likert 1-5 → 0-100 inverted (1 = 100, 5 = 0) */
function likertInverted(value: number | null): number {
  if (value === null) return 50;
  return (5 - value) * 25;
}

function avg(scores: number[]): number {
  if (scores.length === 0) return 50;
  return Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
}

export function scoreToLevel(score: number): Level {
  if (score <= 25) return "mild";
  if (score <= 50) return "moderate";
  if (score <= 75) return "high";
  return "severe";
}

function makeDimension(key: string, label: string, score: number): Dimension {
  return { key, label, score, level: scoreToLevel(score) };
}

// ── BURNOUT ────────────────────────────────────────────────────────

const BURNOUT_LEVEL_CONFIG: Record<
  Level,
  { label: string; color: string; recovery: string; weeks: number }
> = {
  mild: { label: "Mild", color: "#66CC77", recovery: "4–6 wks", weeks: 5 },
  moderate: {
    label: "Moderate",
    color: "#FFBB44",
    recovery: "6–8 wks",
    weeks: 7,
  },
  high: { label: "High", color: "#FF8855", recovery: "8–10 wks", weeks: 9 },
  severe: {
    label: "Severe",
    color: "#FF4444",
    recovery: "10–12 wks",
    weeks: 11,
  },
};

function computeBurnout(answers: Record<string, Answer>): QuizProfile {
  const freq3 = { often: 100, sometimes: 50, rarely: 0, never: 0 };

  // 1. Overload
  const overload = avg([
    mapSingle(getSingle(answers, "q4_overwhelmed"), freq3),
    likertScore(getLikert(answers, "q8_overwhelmed_tasks")),
    mapSingle(getSingle(answers, "q14_others_first"), {
      often: 100,
      sometimes: 50,
      never: 0,
    }),
  ]);

  // 2. Exhaustion
  const exhaustion = avg([
    mapSingle(getSingle(answers, "q1_tired"), freq3),
    mapSingle(getSingle(answers, "q15_motivation"), {
      never: 100,
      more_year: 75,
      less_year: 50,
      few_weeks: 0,
    }),
    mapMulti(getMulti(answers, "q16_wellbeing_areas"), 5, ["totally_fine"]),
  ]);

  // 3. Control
  const control = avg([
    likertScore(getLikert(answers, "q9_decisions")),
    mapSingle(getSingle(answers, "q2_procrastinate"), freq3),
    mapSingle(getSingle(answers, "q5_mood_swings"), freq3),
  ]);

  // 4. Purpose
  const purpose = avg([
    likertScore(getLikert(answers, "q10_fear_failing")),
    mapMulti(getMulti(answers, "q23_plan_goals"), 6),
  ]);

  // 5. Focus
  const focus = avg([
    mapSingle(getSingle(answers, "q3_focus"), {
      very_hard: 100,
      sometimes_drift: 66,
      rarely: 33,
      locked_in: 0,
    }),
    mapMulti(getMulti(answers, "q19_bad_habits"), 7),
    likertScore(getLikert(answers, "q7_emotions")),
  ]);

  // 6. Sleep
  const sleep = avg([
    mapMulti(getMulti(answers, "q20_sleep"), 5, ["sleep_well"]),
    mapSingle(getSingle(answers, "q17_morning_routine"), {
      phone: 75,
      coffee: 25,
      teeth_shower: 0,
      other: 50,
    }),
  ]);

  const dimensions = [
    makeDimension("overload", "Overload", overload),
    makeDimension("exhaustion", "Exhaustion", exhaustion),
    makeDimension("control", "Control", control),
    makeDimension("purpose", "Purpose", purpose),
    makeDimension("focus", "Focus", focus),
    makeDimension("sleep", "Sleep", sleep),
  ];

  const overallScore = avg(dimensions.map((d) => d.score));
  const overallLevel = scoreToLevel(overallScore);
  const cfg = BURNOUT_LEVEL_CONFIG[overallLevel];

  return {
    overallLevel,
    overallScore,
    dimensions,
    metrics: [
      { label: "Level", value: cfg.label, color: cfg.color },
      { label: "Recovery", value: cfg.recovery },
      { label: "Success", value: "91%" },
    ],
    summaryRows: [
      { label: "Energy", value: dimensions[1].level },
      { label: "Focus", value: dimensions[4].level },
      { label: "Stress", value: dimensions[0].level },
      { label: "Sleep", value: dimensions[5].level },
    ],
    goalWeeks: cfg.weeks,
  };
}

// ── BREAKUP ────────────────────────────────────────────────────────

const BREAKUP_TIMELINE: Record<Level, { timeline: string; weeks: number }> = {
  mild: { timeline: "2–4 wks", weeks: 3 },
  moderate: { timeline: "4–6 wks", weeks: 5 },
  high: { timeline: "6–8 wks", weeks: 7 },
  severe: { timeline: "8–12 wks", weeks: 10 },
};

const Q11_MAP: Record<string, string> = {
  i_ended: "You ended it",
  she_ended: "She ended it",
  mutual: "Mutual",
  complicated: "Complicated",
};

const Q15_MAP: Record<string, string> = {
  friends: "Still in contact",
  no_contact: "No contact",
  intimate: "Physical post-breakup",
  occasional: "Occasional contact",
  business: "Business-only",
};

const Q10_MAP: Record<string, string> = {
  less_week: "< 1 week",
  this_month: "< 1 month",
  "1_3_months": "1–3 months",
  over_3_months: "3+ months",
};

function computeBreakup(answers: Record<string, Answer>): QuizProfile {
  const agree3 = { agree: 100, partly: 50, disagree: 0 };

  // Overthinking
  const overthinking = avg([
    mapSingle(getSingle(answers, "b-q18"), agree3),
    mapSingle(getSingle(answers, "b-q19"), agree3),
    mapSingle(getSingle(answers, "b-q24"), {
      always: 100,
      sometimes: 50,
      never: 0,
    }),
  ]);

  // Emotional impact
  const emotional = avg([
    mapSingle(getSingle(answers, "b-q4"), {
      dropped: 100,
      fluctuates: 60,
      unchanged: 0,
    }),
    mapSingle(getSingle(answers, "b-q17"), {
      often: 100,
      sometimes: 50,
      never: 0,
    }),
    mapMulti(getMulti(answers, "b-q22"), 7),
  ]);

  const overallScore = avg([overthinking, emotional]);
  const overallLevel = scoreToLevel(overallScore);
  const tlCfg = BREAKUP_TIMELINE[overallLevel];

  // Situation label from who ended + current status
  const whoEnded = getSingle(answers, "b-q11");
  const situationLabel = whoEnded ? (Q11_MAP[whoEnded] ?? "Unknown") : "Unknown";

  const dimensions = [
    makeDimension("overthinking", "Overthinking", overthinking),
    makeDimension("emotional", "Emotional Impact", emotional),
  ];

  return {
    overallLevel,
    overallScore,
    dimensions,
    metrics: [
      { label: "Situation", value: situationLabel, color: "#a955ff" },
      { label: "Timeline", value: tlCfg.timeline },
      { label: "Success", value: "93%" },
    ],
    summaryRows: [
      {
        label: "Breakup type",
        value: situationLabel,
      },
      {
        label: "Current situation",
        value:
          Q15_MAP[getSingle(answers, "b-q15") ?? ""] ?? "Unknown",
      },
      {
        label: "Time since breakup",
        value:
          Q10_MAP[getSingle(answers, "b-q10") ?? ""] ?? "Unknown",
      },
      {
        label: "Overthinking score",
        value: scoreToLevel(overthinking).charAt(0).toUpperCase() +
          scoreToLevel(overthinking).slice(1),
      },
    ],
    goalWeeks: tlCfg.weeks,
  };
}

// ── CONFIDENCE ─────────────────────────────────────────────────────

const CONFIDENCE_LEVEL_CONFIG: Record<
  Level,
  { label: string; timeline: string; weeks: number }
> = {
  mild: { label: "Advanced", timeline: "1–2 wks", weeks: 2 },
  moderate: { label: "Intermediate", timeline: "2–3 wks", weeks: 3 },
  high: { label: "Beginner", timeline: "3–4 wks", weeks: 4 },
  severe: { label: "Starter", timeline: "4–6 wks", weeks: 5 },
};

function computeConfidence(answers: Record<string, Answer>): QuizProfile {
  // Confidence Level (inverted — high score = low confidence)
  const confidenceLevel = avg([
    likertInverted(getLikert(answers, "k-q7-hardness")),
    mapSingle(getSingle(answers, "k-q5-premature"), {
      never: 0,
      sometimes: 33,
      often: 66,
      almost_always: 100,
    }),
    mapSingle(getSingle(answers, "k-q12-confidence"), {
      fully: 0,
      could_be_better: 33,
      unsure: 66,
      not_confident: 100,
    }),
  ]);

  // Social Comfort (inverted)
  const socialComfort = avg([
    mapSingle(getSingle(answers, "k-q3-duration"), {
      "10_plus": 0,
      "5_10": 25,
      "2_to_5": 50,
      under_1: 100,
      varies: 50,
    }),
    mapSingle(getSingle(answers, "k-q8-edge"), {
      "10_plus": 0,
      "5_10": 25,
      "2_5": 50,
      under_1: 100,
      hard_to_say: 50,
    }),
    mapSingle(getSingle(answers, "k-q19-positions"), {
      never: 0,
      sometimes: 33,
      often: 66,
      almost_always: 100,
    }),
  ]);

  // Recovery Speed (inverted)
  const recovery = avg([
    likertInverted(getLikert(answers, "k-q18-recovery")),
    mapSingle(getSingle(answers, "k-q9-pullback"), {
      yes: 0,
      hard_to_say: 50,
      no: 100,
    }),
  ]);

  // Drive (inverted)
  const drive = avg([
    likertInverted(getLikert(answers, "k-q11-drive")),
    mapSingle(getSingle(answers, "k-q6-desire"), {
      every_day: 0,
      few_week: 20,
      once_week: 40,
      few_month: 60,
      depends: 50,
    }),
  ]);

  const dimensions = [
    makeDimension("confidence", "Confidence", confidenceLevel),
    makeDimension("social", "Social Comfort", socialComfort),
    makeDimension("recovery", "Recovery Speed", recovery),
    makeDimension("drive", "Drive", drive),
  ];

  const overallScore = avg(dimensions.map((d) => d.score));
  const overallLevel = scoreToLevel(overallScore);
  const cfg = CONFIDENCE_LEVEL_CONFIG[overallLevel];

  return {
    overallLevel,
    overallScore,
    dimensions,
    metrics: [
      { label: "Level", value: cfg.label, color: "#a955ff" },
      { label: "Results in", value: cfg.timeline },
      { label: "Success", value: "87%" },
    ],
    summaryRows: [
      { label: "Confidence", value: dimensions[0].level },
      { label: "Social comfort", value: dimensions[1].level },
      { label: "Recovery", value: dimensions[2].level },
      { label: "Drive", value: dimensions[3].level },
    ],
    goalWeeks: cfg.weeks,
  };
}

// ── Main export ────────────────────────────────────────────────────

export type QuizSlug = "burnout" | "breakup" | "confidence";

export function computeProfile(
  answers: Record<string, Answer>,
  slug: QuizSlug,
): QuizProfile {
  switch (slug) {
    case "burnout":
      return computeBurnout(answers);
    case "breakup":
      return computeBreakup(answers);
    case "confidence":
      return computeConfidence(answers);
  }
}
