import React from 'react';
import { CHAPTERS, PARTS, getChaptersByPart } from '../../data/chapters';
import { FLASHCARDS } from '../../data/flashcards';
import {
  AIProgressReport,
  ChapterStatus,
  FlashcardReviewStatus,
  LabId,
  OllamaSettings,
  SavedExamSession,
} from '../../types';
import { AIProgressAnalyst } from '../ai/AIProgressAnalyst';
import { OllamaConnectionState } from '../ai/AISettingsModal';
import { K8sChapterIllustration } from '../visuals/K8sChapterIllustrations';

interface DashboardViewProps {
  chapterStatus: Record<number, ChapterStatus>;
  bookmarks: number[];
  flashcardStatus: Record<string, FlashcardReviewStatus>;
  examSessions: SavedExamSession[];
  quizHistory: { date: string; score: number; total: number; chapterFilter: number | 'all' }[];
  lastStudiedAt?: string;
  aiSettings: OllamaSettings;
  ollamaState: OllamaConnectionState;
  aiProgressReports: AIProgressReport[];
  onSaveProgressReport: (report: AIProgressReport) => void;
  onDeleteProgressReport: (id: string) => void;
  onUpdateAISettings: (patch: Partial<OllamaSettings>) => void;
  onOpenAISettings: () => void;
  onOpenChapter: (chapterId: number) => void;
  onOpenLab: (labId: LabId) => void;
  onOpenExam: (chapterId?: number) => void;
  onOpenFlashcards: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  chapterStatus,
  bookmarks,
  flashcardStatus,
  examSessions,
  quizHistory,
  lastStudiedAt,
  aiSettings,
  ollamaState,
  aiProgressReports,
  onSaveProgressReport,
  onDeleteProgressReport,
  onUpdateAISettings,
  onOpenAISettings,
  onOpenChapter,
  onOpenLab,
  onOpenExam,
  onOpenFlashcards,
}) => {
  const masteredCount = CHAPTERS.filter((c) => chapterStatus[c.id] === 'mastered').length;
  const inProgressCount = CHAPTERS.filter((c) => chapterStatus[c.id] === 'in_progress').length;
  const progressPct = Math.round(((masteredCount + inProgressCount * 0.4) / CHAPTERS.length) * 100);
  const knownCards = FLASHCARDS.filter((c) => flashcardStatus[c.id] === 'known').length;

  return (
    <div className="min-h-full flex flex-col">
      <div className="flex-1 max-w-[1160px] w-full mx-auto px-5 sm:px-10 py-10 space-y-12">
        {/* Editorial Intro Header */}
        <header className="space-y-4 pb-8 border-b border-[#ecf0f1] dark:border-[#2e3238]">
          <div className="text-[13px] text-[#999999]">
            The Book of Kubernetes · Alan Hohn (No Starch Press)
          </div>
          <h1 className="text-[36px] sm:text-[48px] font-bold leading-[1.12] text-[#212529] dark:text-white">
            Danh mục Kubernetes &amp; Cloud
          </h1>
          <p className="text-[17px] leading-[1.65] text-[#444444] dark:text-[#ced4da] max-w-[720px]">
            Học Container từ nhân Linux (Namespaces, cgroups, OverlayFS) đến vận hành Kubernetes thực chiến qua <strong>20 chương có hình minh họa</strong>, 14 mô phỏng trực quan, 5 phòng Lab tương tác và luyện tình huống CKA/SRE 45 phút cùng AI Coach.
          </p>

          <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onOpenChapter(1)}
                className="px-5 py-2.5 rounded bg-[#326ce5] hover:bg-[#1e4db7] text-white text-[15px] font-bold transition-colors duration-150 cursor-pointer"
              >
                Bắt đầu đọc Chương 01 →
              </button>
              <button
                type="button"
                onClick={() => onOpenExam(10)}
                className="px-4 py-2.5 rounded bg-[#212529] hover:bg-black dark:bg-[#2c3035] dark:hover:bg-[#3a3f46] text-white text-[14px] font-bold transition-colors duration-150 cursor-pointer"
              >
                Luyện Mock 45 phút
              </button>
              <button
                type="button"
                onClick={onOpenFlashcards}
                className="px-4 py-2.5 rounded border border-[#e5e5e5] dark:border-[#34383f] hover:border-[#326ce5] text-[14px] font-bold text-[#444444] dark:text-[#d8dce0] transition-colors duration-150 cursor-pointer"
              >
                Flashcards ({knownCards}/{FLASHCARDS.length})
              </button>
            </div>

            <div className="w-full sm:w-56 space-y-1">
              <div className="flex justify-between text-xs text-[#7f8c8d] tabular-nums">
                <span>Tiến độ hoàn thành</span>
                <strong className="text-[#212529] dark:text-white">
                  {masteredCount}/{CHAPTERS.length} ({progressPct}%)
                </strong>
              </div>
              <div className="h-1.5 w-full bg-[#ecf0f1] dark:bg-[#2e3238] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#326ce5] transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
          </div>
        </header>

        {/* 3-Part Illustrated Refactoring.Guru Pattern Catalog (20 Chapters) */}
        <div className="space-y-12">
          {PARTS.map((part, partIndex) => {
            const chapters = getChaptersByPart(part.id);
            return (
              <section key={part.id} className="space-y-5">
                <div className="space-y-1.5">
                  <div className="text-xs font-bold uppercase tracking-wider text-[#326ce5] dark:text-[#7da9ff]">
                    Phần {partIndex + 1} · {part.englishTitle}
                  </div>
                  <h2 className="text-[26px] sm:text-[30px] font-bold leading-tight text-[#212529] dark:text-white">
                    {part.title.replace(/^Phần \d+:\s*/, '')}
                  </h2>
                  <p className="text-[15px] text-[#7f8c8d] dark:text-[#9aa3ad] max-w-[680px]">
                    {part.description}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                  {chapters.map((ch) => {
                    const st = chapterStatus[ch.id] ?? 'not_started';
                    const isBookmarked = bookmarks.includes(ch.id);
                    return (
                      <div
                        key={ch.id}
                        onClick={() => onOpenChapter(ch.id)}
                        className="group cursor-pointer rounded bg-white dark:bg-[#25282c] border border-[#eeeeee] dark:border-[#34383f] hover:border-[#326ce5] dark:hover:border-[#5b93ff] p-4 flex flex-col justify-between min-h-[235px] transition-colors duration-150"
                      >
                        <div>
                          <div className="flex items-center justify-between text-[11px] font-mono text-[#999999] mb-2">
                            <span className="tabular-nums">CH {String(ch.id).padStart(2, '0')}</span>
                            <div className="flex items-center gap-1.5">
                              {isBookmarked && <span className="text-[#326ce5]">★</span>}
                              <span
                                className={`w-2 h-2 rounded-full ${
                                  st === 'mastered'
                                    ? 'bg-[#45670d] dark:bg-emerald-400'
                                    : st === 'in_progress'
                                    ? 'bg-[#f39c12]'
                                    : 'bg-[#e0e0e0] dark:bg-[#495057]'
                                }`}
                              />
                            </div>
                          </div>

                          {/* Flat-Vector Editorial Plate Thumbnail */}
                          <div className="rounded overflow-hidden border border-[#f1f3f5] dark:border-[#34383f] bg-white mb-2.5 aspect-[2/1]">
                            <K8sChapterIllustration chapterId={ch.id} className="w-full h-full" />
                          </div>

                          <h3 className="text-[15.5px] font-bold text-[#212529] dark:text-white text-center leading-snug group-hover:text-[#326ce5] dark:group-hover:text-[#7da9ff] transition-colors duration-150">
                            {ch.title}
                          </h3>
                          <p className="text-[12.5px] text-[#7f8c8d] dark:text-[#9aa3ad] text-center mt-1 line-clamp-2 leading-snug">
                            {ch.vietnameseTitle}
                          </p>
                        </div>

                        {(ch.linkedLab || ch.examEligible) && (
                          <div
                            className="mt-3 pt-2 border-t border-[#f5f5f5] dark:border-[#30343a] flex items-center justify-center gap-4 text-[12px]"
                            onClick={(e) => e.stopPropagation()}
                          >
                            {ch.linkedLab && (
                              <button
                                type="button"
                                onClick={() => onOpenLab(ch.linkedLab!)}
                                className="rg-link text-[12px] cursor-pointer"
                              >
                                Mở Lab
                              </button>
                            )}
                            {ch.examEligible && (
                              <button
                                type="button"
                                onClick={() => onOpenExam(ch.id)}
                                className="text-[#7f8c8d] hover:text-[#326ce5] font-bold transition-colors cursor-pointer"
                              >
                                Mock 45p
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>

        {/* AI Progress Analyst */}
        <div className="pt-4">
          <AIProgressAnalyst
            chapterStatus={chapterStatus}
            flashcardStatus={flashcardStatus}
            examSessions={examSessions}
            quizHistory={quizHistory}
            lastStudiedAt={lastStudiedAt}
            aiSettings={aiSettings}
            connectionState={ollamaState}
            reports={aiProgressReports}
            onSaveReport={onSaveProgressReport}
            onDeleteReport={onDeleteProgressReport}
            onUpdateAISettings={onUpdateAISettings}
            onOpenAISettings={onOpenAISettings}
          />
        </div>
      </div>

      {/* Classic Refactoring.Guru Two-Tone Book Footer */}
      <footer className="mt-12 border-t border-[#ecf0f1] dark:border-[#2e3238]">
        <div className="bg-[#e9ecef] dark:bg-[#22252a] px-6 sm:px-10 py-5 text-xs text-[#6c757d] dark:text-[#9aa3ad] flex flex-wrap items-center justify-between gap-2">
          <span>
            <strong>Kubernetes &amp; Cloud Guru</strong> · Dựa trên &ldquo;The Book of Kubernetes&rdquo; của Alan Hohn
          </span>
          <span>100% Offline-first · LocalStorage + Smart Gemini/Ollama AI Coach</span>
        </div>
        <div className="bg-[#dee2e6] dark:bg-[#191b1f] px-6 sm:px-10 py-2.5 text-[11px] text-[#6c757d] dark:text-[#8c959f] flex items-center justify-between">
          <span>Phím tắt: ⌘K tìm nhanh · Ctrl+/ hỏi AI · ← / → chuyển chương</span>
          <span>20 Chapters · 5 Interactive K8s Labs</span>
        </div>
      </footer>
    </div>
  );
};
