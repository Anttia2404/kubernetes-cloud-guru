export type PartId = 'part-1' | 'part-2' | 'part-3';

export type ChapterStatus = 'not_started' | 'in_progress' | 'mastered';

export type LabId =
  | 'container-isolation'
  | 'pod-scheduler-qos'
  | 'service-ingress-router'
  | 'kubectl-debugger'
  | 'hpa-rolling-update';

export interface TradeoffRow {
  aspect: string;
  optionA: string;
  optionB: string;
  optionC?: string;
}

export interface TradeoffTable {
  title: string;
  columns: [string, string, string] | [string, string, string, string];
  rows: TradeoffRow[];
}

export interface KeyValueBlock {
  label: string;
  value: string;
  detail?: string;
}

export type StepVisualId =
  | 'k8s-vm-vs-container'
  | 'k8s-linux-namespaces'
  | 'k8s-cgroups-oom'
  | 'k8s-veth-bridge'
  | 'k8s-overlayfs-layers'
  | 'k8s-control-plane'
  | 'k8s-pod-deployment'
  | 'k8s-service-ingress'
  | 'k8s-troubleshooting-tree'
  | 'k8s-rbac-flow'
  | 'k8s-probes-timeline'
  | 'k8s-pv-pvc-sc'
  | 'k8s-qos-eviction'
  | 'k8s-hpa-pdb';

export interface BeginnerAnalogy {
  title: string;
  story: string;
  mapping: { realWorld: string; cloudConcept: string }[];
}

export interface ChapterStepContent {
  summary: string;
  bullets: string[];
  visualId?: StepVisualId;
  inlineDiagram?: {
    title: string;
    caption?: string;
    mermaid: string;
  };
  callouts?: {
    type: 'info' | 'tip' | 'warning';
    title: string;
    content: string;
  }[];
  metrics?: KeyValueBlock[];
  codeOrYaml?: string;
}

export interface ChapterDiagram {
  id: string;
  title: string;
  caption?: string;
  mermaid: string;
}

export interface Chapter {
  id: number;
  slug: string;
  partId: PartId;
  title: string;
  subtitle: string;
  vietnameseTitle: string;
  detailed: boolean;
  estimatedMinutes: number;
  tags: string[];
  linkedLab?: LabId;
  examEligible: boolean;
  overview: string;
  beginnerAnalogy?: BeginnerAnalogy;
  keyConcepts: { term: string; explanation: string }[];
  steps: {
    step1: ChapterStepContent;
    step2: ChapterStepContent;
    step3: ChapterStepContent;
    step4: ChapterStepContent;
  };
  diagrams: ChapterDiagram[];
  tradeoffs: TradeoffTable[];
}

export interface PartMeta {
  id: PartId;
  title: string;
  englishTitle: string;
  description: string;
}

export interface Flashcard {
  id: string;
  chapterId: number;
  category: 'containers' | 'architecture' | 'networking' | 'troubleshooting' | 'security';
  question: string;
  answer: string;
  keyTakeaway: string;
  quizOptions?: string[];
  correctOptionIndex?: number;
}

export type FlashcardReviewStatus = 'new' | 'needs_review' | 'known';

export interface MockScenarioPrompt {
  chapterId: number;
  title: string;
  promptStatement: string;
  step1Checklist: string[];
  step1Hints: string[];
  step2Prompt: string;
  step2Hints: string[];
  step3FocusAreas: string[];
  step3Hints: string[];
  step4Checklist: string[];
  step4Hints: string[];
  sampleMermaid: string;
}

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface SavedExamSession {
  id: string;
  chapterId: number;
  chapterTitle: string;
  createdAt: string;
  durationSecondsUsed: number;
  step1Notes: string;
  step2Notes: string;
  step2Diagram: string;
  step3Notes: string;
  step4Notes: string;
  checkedStep1: number[];
  checkedStep4: number[];
  selfScore: number | null;
  selfReflection: string;
  aiFeedback?: string;
  aiGradedAt?: string;
  aiModel?: string;
  aiFollowUpMessages?: { role: 'user' | 'assistant'; content: string }[];
}

export type AIProviderUsed = 'gemini' | 'ollama';

export interface OllamaSettings {
  baseUrl: string;
  useViteProxy: boolean;
  selectedModel: string;
  availableModels: string[];
  geminiApiKey?: string;
  geminiModel?: string;
  availableGeminiModels?: string[];
  geminiCooldownUntil?: number;
  geminiCooldownReason?: string;
}

export interface StudyContextSnapshot {
  view: 'dashboard' | 'chapter' | 'labs' | 'exam' | 'flashcards';
  chapterId?: number;
  labId?: LabId;
  examChapterId?: number;
  note?: string;
  chapterStatus?: ChapterStatus;
  masteredCount: number;
  inProgressCount: number;
  weakFlashcardsCount: number;
}

export interface AIProgressReport {
  id: string;
  createdAt: string;
  model: string;
  content: string;
  snapshot: {
    mastered: number;
    inProgress: number;
    weakCards: number;
    examCount: number;
  };
}

export interface AppBackupData {
  version: number;
  exportedAt: string;
  chapterStatus: Record<number, ChapterStatus>;
  notes: Record<number, string>;
  bookmarks: number[];
  flashcardStatus: Record<string, FlashcardReviewStatus>;
  quizHistory: {
    date: string;
    score: number;
    total: number;
    chapterFilter: number | 'all';
  }[];
  examSessions: SavedExamSession[];
  theme: 'light' | 'dark';
  aiSettings?: OllamaSettings;
  aiProgressReports?: AIProgressReport[];
  lastStudiedAt?: string;
}
