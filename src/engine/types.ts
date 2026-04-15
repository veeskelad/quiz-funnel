// ──────────────────────────────────────────
// Quiz Config (root)
// ──────────────────────────────────────────

export interface QuizConfig {
  slug: string;
  meta: QuizMeta;
  settings: QuizSettings;
  steps: Step[];
}

export interface QuizMeta {
  title: string;
  description: string;
  ogImage: string;
}

export interface QuizSettings {
  /** Step types that count toward progress bar percentage */
  progressStepTypes: StepType[];
  /** Step types on which progress bar is visible */
  showProgressOn: StepType[];
  /** Step types on which back button is hidden */
  hideBackOn: StepType[];
  /** Prefix for analytics events: "burnout", "breakup", "confidence" */
  analyticsPrefix: string;
}

// ──────────────────────────────────────────
// Step Types (discriminated union)
// ──────────────────────────────────────────

export type StepType =
  | "single-select"
  | "multi-select"
  | "likert"
  | "image-cards"
  | "text-input"
  | "interstitial"
  | "loading"
  | "email-capture"
  | "paywall";

export type Step =
  | SingleSelectStep
  | MultiSelectStep
  | LikertStep
  | ImageCardsStep
  | TextInputStep
  | InterstitialStep
  | LoadingStep
  | EmailCaptureStep
  | PaywallStep;

// ── Single Select ──

export interface SingleSelectStep {
  type: "single-select";
  id: string;
  question: string;
  subtitle?: string;
  options: SelectOption[];
  branchRules?: BranchRule[];
}

export interface SelectOption {
  label: string;
  value: string;
  icon?: string;
}

// ── Multi Select ──

export interface MultiSelectStep {
  type: "multi-select";
  id: string;
  question: string;
  subtitle?: string;
  options: SelectOption[];
  minSelect?: number;
  maxSelect?: number;
  branchRules?: BranchRule[];
}

// ── Likert ──

export interface LikertStep {
  type: "likert";
  id: string;
  statement: string;
  subtitle?: string;
  min: number;
  max: number;
  minLabel: string;
  maxLabel: string;
  branchRules?: BranchRule[];
}

// ── Image Cards ──

export interface ImageCardsStep {
  type: "image-cards";
  id: string;
  question: string;
  subtitle?: string;
  options: ImageOption[];
  columns?: 2 | 3;
  branchRules?: BranchRule[];
}

export interface ImageOption {
  label: string;
  value: string;
  image?: string;
  icon?: string;
}

// ── Text Input ──

export interface TextInputStep {
  type: "text-input";
  id: string;
  question: string;
  subtitle?: string;
  placeholder: string;
  validation?: {
    required?: boolean;
    minLength?: number;
    maxLength?: number;
    pattern?: string;
  };
}

// ── Interstitial ──

export interface InterstitialReview {
  text: string;
  author: string;
}

export interface InterstitialStep {
  type: "interstitial";
  id: string;
  heading: string;
  body: string;
  variant?: "social-proof" | "stat" | "expert" | "commitment" | "profile-summary";
  image?: string;
  expertName?: string;
  expertTitle?: string;
  buttonText?: string;
  reviews?: InterstitialReview[];
}

// ── Loading ──

export interface LoadingStep {
  type: "loading";
  id: string;
  heading: string;
  durationMs: number;
  phases: LoadingPhase[];
  socialProof?: string;
  reviews?: LoadingReview[];
}

export interface LoadingPhase {
  label: string;
  durationMs: number;
}

export interface LoadingReview {
  text: string;
  author: string;
  rating: number;
}

// ── Email Capture ──

export interface EmailCaptureStep {
  type: "email-capture";
  id: string;
  heading: string;
  subtitle?: string;
  placeholder: string;
  buttonText: string;
  privacyText: string;
}

// ── Paywall ──

export type PaywallChartType = "radar" | "trajectory" | "progress";

export interface PaywallMetric {
  label: string;
  value: string;
  color?: string;
}

export interface PaywallStep {
  type: "paywall";
  id: string;
  heading: string;
  subtitle?: string;
  badge: string;
  chartType: PaywallChartType;
  metrics: [PaywallMetric, PaywallMetric, PaywallMetric];
  /** Answer key to extract user's name for promo code */
  nameKey?: string;
}

// ──────────────────────────────────────────
// Branching
// ──────────────────────────────────────────

export interface BranchRule {
  if: BranchCondition;
  goto: string;
}

export interface BranchCondition {
  stepId: string;
  op: "eq" | "in" | "gt" | "lt";
  value: string | number | string[];
}

// ──────────────────────────────────────────
// Answer types
// ──────────────────────────────────────────

export type Answer =
  | SingleAnswer
  | MultiAnswer
  | LikertAnswer
  | TextAnswer
  | ImageAnswer;

export interface SingleAnswer {
  type: "single";
  value: string;
}

export interface MultiAnswer {
  type: "multi";
  values: string[];
}

export interface LikertAnswer {
  type: "likert";
  value: number;
}

export interface TextAnswer {
  type: "text";
  value: string;
}

export interface ImageAnswer {
  type: "image";
  value: string;
}

// ──────────────────────────────────────────
// Quiz State
// ──────────────────────────────────────────

export enum QuizStatus {
  IDLE = "IDLE",
  ACTIVE = "ACTIVE",
  ANALYZING = "ANALYZING",
  COMPLETE = "COMPLETE",
}

// ──────────────────────────────────────────
// Quiz Engine Runtime State
// ──────────────────────────────────────────

export interface QuizRuntimeState {
  status: QuizStatus;
  currentStepIndex: number;
  answers: Record<string, Answer>;
  sessionId: string | null;
  direction: 1 | -1;
}
