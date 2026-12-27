import { useState, useEffect, useCallback } from 'react';
import {
  AIProgressReport,
  AppBackupData,
  ChapterStatus,
  FlashcardReviewStatus,
  OllamaSettings,
  SavedExamSession,
} from '../types';

const STORAGE_KEY = 'k8s_cloud_guru_v1';

export const DEFAULT_OLLAMA_BASE_URL = 'http://154.66.198.247:11434';
export const DEFAULT_OLLAMA_MODEL =
  'huihui_ai/qwen3-coder-abliterated:30b-a3b-instruct-q4_K_M';
export const DEFAULT_GEMINI_MODEL = 'gemini-3.8-flash';

const ENV_GEMINI_KEY =
  (import.meta.env?.VITE_GEMINI_API_KEY as string | undefined)?.trim() ?? '';

export const DEFAULT_AI_SETTINGS: OllamaSettings = {
  baseUrl: DEFAULT_OLLAMA_BASE_URL,
  useViteProxy: true,
  selectedModel: DEFAULT_OLLAMA_MODEL,
  availableModels: [],
  geminiApiKey: ENV_GEMINI_KEY,
  geminiModel: DEFAULT_GEMINI_MODEL,
  availableGeminiModels: [],
  geminiCooldownUntil: 0,
  geminiCooldownReason: '',
};

interface StoredState {
  chapterStatus: Record<number, ChapterStatus>;
  notes: Record<number, string>;
  bookmarks: number[];
  flashcardStatus: Record<string, FlashcardReviewStatus>;
  quizHistory: AppBackupData['quizHistory'];
  examSessions: SavedExamSession[];
  theme: 'light' | 'dark';
  aiSettings: OllamaSettings;
  aiProgressReports: AIProgressReport[];
  lastStudiedAt?: string;
}

const DEFAULT_STATE: StoredState = {
  chapterStatus: {},
  notes: {},
  bookmarks: [],
  flashcardStatus: {},
  quizHistory: [],
  examSessions: [],
  theme: 'light',
  aiSettings: DEFAULT_AI_SETTINGS,
  aiProgressReports: [],
  lastStudiedAt: undefined,
};

function loadInitialState(): StoredState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_STATE };
    const parsed = JSON.parse(raw) as Partial<StoredState>;
    return {
      chapterStatus: parsed.chapterStatus ?? {},
      notes: parsed.notes ?? {},
      bookmarks: Array.isArray(parsed.bookmarks) ? parsed.bookmarks : [],
      flashcardStatus: parsed.flashcardStatus ?? {},
      quizHistory: Array.isArray(parsed.quizHistory) ? parsed.quizHistory : [],
      examSessions: Array.isArray(parsed.examSessions) ? parsed.examSessions : [],
      theme: parsed.theme === 'dark' ? 'dark' : 'light',
      aiSettings: {
        baseUrl: parsed.aiSettings?.baseUrl || DEFAULT_OLLAMA_BASE_URL,
        useViteProxy: parsed.aiSettings?.useViteProxy ?? true,
        selectedModel: parsed.aiSettings?.selectedModel || DEFAULT_OLLAMA_MODEL,
        availableModels: Array.isArray(parsed.aiSettings?.availableModels)
          ? parsed.aiSettings.availableModels
          : [],
        geminiApiKey: parsed.aiSettings?.geminiApiKey?.trim() || ENV_GEMINI_KEY,
        geminiModel: parsed.aiSettings?.geminiModel || DEFAULT_GEMINI_MODEL,
        availableGeminiModels: Array.isArray(parsed.aiSettings?.availableGeminiModels)
          ? parsed.aiSettings.availableGeminiModels
          : [],
        geminiCooldownUntil:
          typeof parsed.aiSettings?.geminiCooldownUntil === 'number'
            ? parsed.aiSettings.geminiCooldownUntil
            : 0,
        geminiCooldownReason: parsed.aiSettings?.geminiCooldownReason ?? '',
      },
      aiProgressReports: Array.isArray(parsed.aiProgressReports)
        ? parsed.aiProgressReports
        : [],
      lastStudiedAt: parsed.lastStudiedAt,
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export function useAppStore() {
  const [state, setState] = useState<StoredState>(loadInitialState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore
    }
  }, [state]);

  useEffect(() => {
    const root = document.documentElement;
    if (state.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.theme]);

  const toggleTheme = useCallback(() => {
    setState((prev) => ({ ...prev, theme: prev.theme === 'dark' ? 'light' : 'dark' }));
  }, []);

  const setChapterStatus = useCallback((chapterId: number, status: ChapterStatus) => {
    setState((prev) => ({
      ...prev,
      chapterStatus: { ...prev.chapterStatus, [chapterId]: status },
      lastStudiedAt: new Date().toISOString(),
    }));
  }, []);

  const setChapterNote = useCallback((chapterId: number, note: string) => {
    setState((prev) => ({
      ...prev,
      notes: { ...prev.notes, [chapterId]: note },
      lastStudiedAt: new Date().toISOString(),
    }));
  }, []);

  const toggleBookmark = useCallback((chapterId: number) => {
    setState((prev) => {
      const exists = prev.bookmarks.includes(chapterId);
      return {
        ...prev,
        bookmarks: exists
          ? prev.bookmarks.filter((id) => id !== chapterId)
          : [...prev.bookmarks, chapterId],
      };
    });
  }, []);

  const setFlashcardStatus = useCallback((cardId: string, status: FlashcardReviewStatus) => {
    setState((prev) => ({
      ...prev,
      flashcardStatus: { ...prev.flashcardStatus, [cardId]: status },
      lastStudiedAt: new Date().toISOString(),
    }));
  }, []);

  const addQuizResult = useCallback(
    (score: number, total: number, chapterFilter: number | 'all') => {
      setState((prev) => ({
        ...prev,
        quizHistory: [
          { date: new Date().toISOString(), score, total, chapterFilter },
          ...prev.quizHistory,
        ].slice(0, 50),
        lastStudiedAt: new Date().toISOString(),
      }));
    },
    []
  );

  const saveExamSession = useCallback((session: SavedExamSession) => {
    setState((prev) => {
      const idx = prev.examSessions.findIndex((s) => s.id === session.id);
      const next = [...prev.examSessions];
      if (idx >= 0) next[idx] = session;
      else next.unshift(session);
      return { ...prev, examSessions: next, lastStudiedAt: new Date().toISOString() };
    });
  }, []);

  const deleteExamSession = useCallback((sessionId: string) => {
    setState((prev) => ({
      ...prev,
      examSessions: prev.examSessions.filter((s) => s.id !== sessionId),
    }));
  }, []);

  const updateAISettings = useCallback((patch: Partial<OllamaSettings>) => {
    setState((prev) => ({
      ...prev,
      aiSettings: { ...prev.aiSettings, ...patch },
    }));
  }, []);

  const addAIProgressReport = useCallback((report: AIProgressReport) => {
    setState((prev) => ({
      ...prev,
      aiProgressReports: [report, ...prev.aiProgressReports].slice(0, 30),
    }));
  }, []);

  const deleteAIProgressReport = useCallback((reportId: string) => {
    setState((prev) => ({
      ...prev,
      aiProgressReports: prev.aiProgressReports.filter((r) => r.id !== reportId),
    }));
  }, []);

  const exportBackup = useCallback((): string => {
    const payload: AppBackupData = {
      version: 1,
      exportedAt: new Date().toISOString(),
      chapterStatus: state.chapterStatus,
      notes: state.notes,
      bookmarks: state.bookmarks,
      flashcardStatus: state.flashcardStatus,
      quizHistory: state.quizHistory,
      examSessions: state.examSessions,
      theme: state.theme,
      aiSettings: { ...state.aiSettings, geminiApiKey: '' },
      aiProgressReports: state.aiProgressReports,
      lastStudiedAt: state.lastStudiedAt,
    };
    return JSON.stringify(payload, null, 2);
  }, [state]);

  const importBackup = useCallback((jsonText: string): { ok: boolean; error?: string } => {
    try {
      const parsed = JSON.parse(jsonText) as Partial<AppBackupData>;
      if (typeof parsed !== 'object' || parsed === null) {
        return { ok: false, error: 'Định dạng JSON không hợp lệ.' };
      }
      setState((prev) => ({
        chapterStatus: parsed.chapterStatus ?? prev.chapterStatus,
        notes: parsed.notes ?? prev.notes,
        bookmarks: Array.isArray(parsed.bookmarks) ? parsed.bookmarks : prev.bookmarks,
        flashcardStatus: parsed.flashcardStatus ?? prev.flashcardStatus,
        quizHistory: Array.isArray(parsed.quizHistory) ? parsed.quizHistory : prev.quizHistory,
        examSessions: Array.isArray(parsed.examSessions) ? parsed.examSessions : prev.examSessions,
        theme: parsed.theme === 'light' || parsed.theme === 'dark' ? parsed.theme : prev.theme,
        aiSettings: parsed.aiSettings
          ? { ...prev.aiSettings, ...parsed.aiSettings, geminiApiKey: prev.aiSettings.geminiApiKey }
          : prev.aiSettings,
        aiProgressReports: Array.isArray(parsed.aiProgressReports)
          ? parsed.aiProgressReports
          : prev.aiProgressReports,
        lastStudiedAt: parsed.lastStudiedAt ?? prev.lastStudiedAt,
      }));
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : 'Lỗi phân tích JSON.' };
    }
  }, []);

  const resetAllProgress = useCallback(() => {
    setState((prev) => ({
      ...DEFAULT_STATE,
      theme: prev.theme,
      aiSettings: prev.aiSettings,
    }));
  }, []);

  return {
    state,
    toggleTheme,
    setChapterStatus,
    setChapterNote,
    toggleBookmark,
    setFlashcardStatus,
    addQuizResult,
    saveExamSession,
    deleteExamSession,
    updateAISettings,
    addAIProgressReport,
    deleteAIProgressReport,
    exportBackup,
    importBackup,
    resetAllProgress,
  };
}
