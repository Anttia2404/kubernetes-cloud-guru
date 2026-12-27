import React, { useState } from 'react';
import {
  Bookmark,
  ChevronLeft,
  ChevronRight,
  FlaskConical,
  NotebookPen,
  Sparkles,
  Timer,
  X,
} from 'lucide-react';
import { Chapter, ChapterStatus, LabId, OllamaSettings } from '../../types';
import { CHAPTERS } from '../../data/chapters';
import { MermaidDiagram } from '../common/MermaidDiagram';
import { MarkdownNotes } from '../common/MarkdownNotes';
import { AIChapterTutorDrawer } from '../ai/AIChapterTutorDrawer';
import {
  CHAPTER_ILLUSTRATION_CAPTIONS,
  K8sChapterIllustration,
} from '../visuals/K8sChapterIllustrations';
import { K8sVisual } from '../visuals/K8sVisuals';
import { InlineText } from '../common/InlineText';

interface ChapterReaderProps {
  chapter: Chapter;
  status: ChapterStatus;
  note: string;
  isBookmarked: boolean;
  theme: 'light' | 'dark';
  aiSettings: OllamaSettings;
  onUpdateStatus: (status: ChapterStatus) => void;
  onUpdateNote: (note: string) => void;
  onToggleBookmark: () => void;
  onSelectChapter: (chapterId: number) => void;
  onOpenLab: (labId: LabId) => void;
  onOpenExam: (chapterId: number) => void;
  onUpdateAISettings: (patch: Partial<OllamaSettings>) => void;
}

const STEP_META = [
  { key: 'step1' as const, id: 'step-1', num: '01', title: 'Bối cảnh & Yêu cầu (Scope)' },
  { key: 'step2' as const, id: 'step-2', num: '02', title: 'Kiến trúc & Cơ chế cốt lõi (High-Level)' },
  { key: 'step3' as const, id: 'step-3', num: '03', title: 'Đào sâu & Đánh đổi (Deep Dive)' },
  { key: 'step4' as const, id: 'step-4', num: '04', title: 'Vận hành thực tế & Tổng kết (Wrap Up)' },
];

export const ChapterReader: React.FC<ChapterReaderProps> = ({
  chapter,
  status,
  note,
  isBookmarked,
  theme,
  aiSettings,
  onUpdateStatus,
  onUpdateNote,
  onToggleBookmark,
  onSelectChapter,
  onOpenLab,
  onOpenExam,
  onUpdateAISettings,
}) => {
  const [activeTab, setActiveTab] = useState<'lesson' | 'notes'>('lesson');
  const [notesDrawerOpen, setNotesDrawerOpen] = useState(false);
  const [tutorOpen, setTutorOpen] = useState(false);

  const prevChapter = CHAPTERS.find((c) => c.id === chapter.id - 1);
  const nextChapter = CHAPTERS.find((c) => c.id === chapter.id + 1);

  return (
    <div className="max-w-[1140px] mx-auto px-5 sm:px-10 py-8">
      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,740px)_240px] gap-10 items-start">
        {/* Main Editorial Reading Column */}
        <article className="min-w-0 space-y-8">
          {/* Header */}
          <header className="space-y-4 pb-6 border-b border-[#ecf0f1] dark:border-[#2e3238]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#326ce5] dark:text-[#7da9ff]">
                Chapter {String(chapter.id).padStart(2, '0')} · ~{chapter.estimatedMinutes} phút đọc
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={onToggleBookmark}
                  className={`h-8 px-2.5 rounded border text-xs font-bold inline-flex items-center gap-1 cursor-pointer ${
                    isBookmarked
                      ? 'bg-[#eef4ff] dark:bg-[#1e2d4d] border-[#326ce5] text-[#326ce5] dark:text-[#7da9ff]'
                      : 'border-[#e5e5e5] dark:border-[#34383f] text-[#666666] dark:text-[#adb5bd]'
                  }`}
                >
                  <Bookmark className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-current' : ''}`} />
                  {isBookmarked ? 'Đã lưu' : 'Bookmark'}
                </button>
                <button
                  type="button"
                  onClick={() => setTutorOpen(true)}
                  className="h-8 px-3 rounded bg-[#326ce5] hover:bg-[#1e4db7] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" /> AI Tutor
                </button>
              </div>
            </div>

            <div>
              <h1 className="text-[32px] sm:text-[40px] font-bold leading-[1.15] text-[#212529] dark:text-white tracking-tight">
                {chapter.title}
              </h1>
              <p className="text-[17px] text-[#7f8c8d] dark:text-[#9aa3ad] mt-1">
                {chapter.vietnameseTitle}
              </p>
            </div>

            {/* Status selector */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex items-center gap-1.5 text-xs">
                <span className="text-[#7f8c8d] mr-1">Trạng thái:</span>
                {(
                  [
                    { id: 'not_started', label: 'Chưa học' },
                    { id: 'in_progress', label: 'Đang học' },
                    { id: 'mastered', label: 'Đã nắm vững' },
                  ] as const
                ).map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => onUpdateStatus(st.id)}
                    className={`px-2.5 py-1 rounded text-xs font-bold border transition-colors cursor-pointer ${
                      status === st.id
                        ? st.id === 'mastered'
                          ? 'bg-[#eef7ee] dark:bg-[#233126] border-[#45670d] text-[#45670d] dark:text-emerald-300'
                          : st.id === 'in_progress'
                          ? 'bg-[#fef9e7] dark:bg-[#352e21] border-[#d97706] text-[#b45309] dark:text-amber-300'
                          : 'bg-[#f1f3f5] dark:bg-[#2c3035] border-[#94a3b8] text-[#212529] dark:text-white'
                        : 'border-[#eeeeee] dark:border-[#34383f] text-[#7f8c8d] hover:border-[#326ce5]'
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-4 border-b border-transparent">
                <button
                  type="button"
                  onClick={() => setActiveTab('lesson')}
                  className={`pb-1 text-sm font-bold border-b-2 cursor-pointer ${
                    activeTab === 'lesson'
                      ? 'border-[#326ce5] text-[#326ce5] dark:text-[#7da9ff]'
                      : 'border-transparent text-[#7f8c8d]'
                  }`}
                >
                  Bài học
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('notes')}
                  className={`pb-1 text-sm font-bold border-b-2 cursor-pointer ${
                    activeTab === 'notes'
                      ? 'border-[#326ce5] text-[#326ce5] dark:text-[#7da9ff]'
                      : 'border-transparent text-[#7f8c8d]'
                  }`}
                >
                  Ghi chú ({note.length > 0 ? 'Có' : 'Trống'})
                </button>
              </div>
            </div>
          </header>

          {activeTab === 'notes' ? (
            <MarkdownNotes
              value={note}
              onChange={onUpdateNote}
              chapterTitle={`Ch ${chapter.id}: ${chapter.title}`}
            />
          ) : (
            <div className="space-y-10 text-[16px] leading-[1.75]">
              {/* Hero Editorial Figure Plate */}
              <figure className="rounded border border-[#e5e5e5] dark:border-[#34383f] bg-white overflow-hidden">
                <div className="p-3 sm:p-5 flex justify-center bg-white">
                  <K8sChapterIllustration
                    chapterId={chapter.id}
                    className="w-full max-w-[540px] h-auto"
                  />
                </div>
                <figcaption className="px-4 py-2 border-t border-[#ecf0f1] bg-[#fafafa] text-[12.5px] italic text-[#999999] text-center">
                  {CHAPTER_ILLUSTRATION_CAPTIONS[chapter.id] || chapter.subtitle}
                </figcaption>
              </figure>

              {/* Overview Blockquote */}
              <blockquote className="rg-blockquote text-[16px]">
                <InlineText text={chapter.overview} />
              </blockquote>

              {/* Beginner Analogy */}
              {chapter.beginnerAnalogy && (
                <section className="rounded border border-[#c6dafc] dark:border-[#326ce5]/35 bg-[#eef4ff]/60 dark:bg-[#1e2d4d]/30 p-5 space-y-3">
                  <div className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#326ce5] dark:text-[#7da9ff]">
                    Ví dụ đời thường dễ nhớ
                  </div>
                  <h2 className="text-[19px] font-bold text-[#212529] dark:text-white">
                    {chapter.beginnerAnalogy.title}
                  </h2>
                  <p className="text-[15.5px] text-[#334155] dark:text-[#d8dce0]">
                    <InlineText text={chapter.beginnerAnalogy.story} />
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                    {chapter.beginnerAnalogy.mapping.map((m, idx) => (
                      <div
                        key={idx}
                        className="px-3 py-2 rounded bg-white dark:bg-[#25282c] border border-[#dce7fd] dark:border-[#34383f] text-[13.5px]"
                      >
                        <strong className="text-[#212529] dark:text-white">{m.realWorld}</strong>
                        <span className="mx-1.5 text-[#326ce5]">→</span>
                        <span className="text-[#444444] dark:text-[#ced4da]">
                          <InlineText text={m.cloudConcept} />
                        </span>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Key Concepts Grid */}
              <section id="key-concepts" className="space-y-3">
                <h2 className="text-[22px] font-bold text-[#212529] dark:text-white">
                  Khái niệm cốt lõi
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {chapter.keyConcepts.map((kc) => (
                    <div
                      key={kc.term}
                      className="p-3.5 rounded border border-[#eeeeee] dark:border-[#34383f] bg-[#fafafa] dark:bg-[#25282c]"
                    >
                      <div className="font-mono text-[13px] font-bold text-[#326ce5] dark:text-[#7da9ff]">
                        {kc.term}
                      </div>
                      <p className="text-[14px] text-[#444444] dark:text-[#ced4da] mt-1 leading-relaxed">
                        <InlineText text={kc.explanation} />
                      </p>
                    </div>
                  ))}
                </div>
              </section>

              {/* 4 Structured Steps */}
              {STEP_META.map((meta) => {
                const step = chapter.steps[meta.key];
                return (
                  <section
                    key={meta.id}
                    id={meta.id}
                    className="pt-6 border-t border-[#ecf0f1] dark:border-[#2e3238] space-y-4"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-[#eef4ff] dark:bg-[#1e2d4d] text-[#326ce5] dark:text-[#7da9ff]">
                        STEP {meta.num}
                      </span>
                      <h2 className="text-[22px] font-bold text-[#212529] dark:text-white">
                        {meta.title}
                      </h2>
                    </div>

                    <p className="text-[#334155] dark:text-[#d8dce0]">
                      <InlineText text={step.summary} />
                    </p>

                    {step.metrics && step.metrics.length > 0 && (
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                        {step.metrics.map((m) => (
                          <div
                            key={m.label}
                            className="p-3 rounded border border-[#eeeeee] dark:border-[#34383f] bg-[#fafafa] dark:bg-[#25282c]"
                          >
                            <div className="font-mono text-[10.5px] uppercase text-[#7f8c8d]">
                              {m.label}
                            </div>
                            <div className="font-mono text-[15px] font-bold text-[#326ce5] dark:text-[#7da9ff] tabular-nums mt-0.5">
                              {m.value}
                            </div>
                            {m.detail && (
                              <div className="text-[12px] text-[#7f8c8d] mt-0.5">{m.detail}</div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    <ul className="list-disc pl-6 space-y-2 text-[15.5px] text-[#444444] dark:text-[#ced4da]">
                      {step.bullets.map((b, i) => (
                        <li key={i}>
                          <InlineText text={b} />
                        </li>
                      ))}
                    </ul>

                    {step.codeOrYaml && (
                      <pre className="p-4 rounded bg-[#1c1e21] text-[#e5e7eb] font-mono text-[12.5px] leading-relaxed overflow-x-auto border border-[#34383f]">
                        <code>{step.codeOrYaml}</code>
                      </pre>
                    )}

                    {step.visualId && <K8sVisual visualId={step.visualId} />}

                    {step.inlineDiagram && (
                      <MermaidDiagram
                        chart={step.inlineDiagram.mermaid}
                        title={step.inlineDiagram.title}
                        caption={step.inlineDiagram.caption}
                        theme={theme}
                      />
                    )}

                    {step.callouts &&
                      step.callouts.map((c, idx) => {
                        const cls =
                          c.type === 'warning'
                            ? 'bg-[#fef5f4] dark:bg-[#3a2424]/45 border-l-[#e74c3c]'
                            : c.type === 'tip'
                            ? 'bg-[#fef9e7] dark:bg-[#352e21]/50 border-l-[#d97706]'
                            : 'bg-[#eef4ff] dark:bg-[#1e2d4d]/45 border-l-[#326ce5]';
                        return (
                          <div
                            key={idx}
                            className={`p-4 rounded-r border-l-[3px] ${cls} text-[14.5px]`}
                          >
                            <div className="font-bold text-[#212529] dark:text-white mb-1">
                              {c.title}
                            </div>
                            <p className="text-[#444444] dark:text-[#ced4da]">
                              <InlineText text={c.content} />
                            </p>
                          </div>
                        );
                      })}
                  </section>
                );
              })}

              {/* Chapter Architecture Diagrams */}
              {chapter.diagrams.length > 0 && (
                <section id="diagrams" className="pt-6 border-t border-[#ecf0f1] dark:border-[#2e3238] space-y-4">
                  <h2 className="text-[22px] font-bold text-[#212529] dark:text-white">
                    Sơ đồ kiến trúc chương {chapter.id}
                  </h2>
                  {chapter.diagrams.map((d) => (
                    <MermaidDiagram
                      key={d.id}
                      chart={d.mermaid}
                      title={d.title}
                      caption={d.caption}
                      theme={theme}
                    />
                  ))}
                </section>
              )}

              {/* Trade-offs Tables */}
              {chapter.tradeoffs.length > 0 && (
                <section id="tradeoffs" className="pt-6 border-t border-[#ecf0f1] dark:border-[#2e3238] space-y-5">
                  <h2 className="text-[22px] font-bold text-[#212529] dark:text-white">
                    Bảng so sánh &amp; Đánh đổi (Trade-offs)
                  </h2>
                  {chapter.tradeoffs.map((tb) => (
                    <div
                      key={tb.title}
                      className="rounded border border-[#e5e5e5] dark:border-[#34383f] overflow-hidden"
                    >
                      <div className="px-4 py-2.5 bg-[#f8f9fa] dark:bg-[#22252a] border-b border-[#eeeeee] dark:border-[#34383f] font-bold text-[14px] text-[#212529] dark:text-white">
                        {tb.title}
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-[13.5px] border-collapse">
                          <thead>
                            <tr className="bg-[#fafafa] dark:bg-[#1e2125] border-b border-[#eeeeee] dark:border-[#34383f] font-mono text-[11px] uppercase text-[#7f8c8d]">
                              {tb.columns.map((col) => (
                                <th key={col} className="px-4 py-2.5 font-bold">
                                  {col}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#eeeeee] dark:divide-[#34383f]">
                            {tb.rows.map((r, i) => (
                              <tr key={i} className="even:bg-[#fafafa]/60 dark:even:bg-[#1e2125]/50">
                                <td className="px-4 py-2.5 font-bold text-[#212529] dark:text-white">
                                  {r.aspect}
                                </td>
                                <td className="px-4 py-2.5 text-[#444444] dark:text-[#ced4da]">
                                  {r.optionA}
                                </td>
                                <td className="px-4 py-2.5 text-[#444444] dark:text-[#ced4da]">
                                  {r.optionB}
                                </td>
                                {tb.columns.length === 4 && (
                                  <td className="px-4 py-2.5 text-[#444444] dark:text-[#ced4da]">
                                    {r.optionC ?? '—'}
                                  </td>
                                )}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  ))}
                </section>
              )}

              {/* Bottom Return / Read Next Navigation */}
              <nav className="pt-8 border-t border-[#ecf0f1] dark:border-[#2e3238] flex flex-wrap items-center justify-between gap-4">
                {prevChapter ? (
                  <button
                    type="button"
                    onClick={() => onSelectChapter(prevChapter.id)}
                    className="flex items-center gap-2 px-4 py-2.5 rounded border border-[#e5e5e5] dark:border-[#34383f] hover:border-[#326ce5] text-left cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4 text-[#326ce5]" />
                    <div>
                      <div className="font-mono text-[10px] uppercase text-[#999999]">RETURN</div>
                      <div className="text-sm font-bold text-[#212529] dark:text-white">
                        Ch {String(prevChapter.id).padStart(2, '0')}: {prevChapter.title}
                      </div>
                    </div>
                  </button>
                ) : (
                  <div />
                )}

                {nextChapter && (
                  <button
                    type="button"
                    onClick={() => onSelectChapter(nextChapter.id)}
                    className="flex items-center gap-2 px-4 py-2.5 rounded bg-[#326ce5] hover:bg-[#1e4db7] text-white text-right cursor-pointer"
                  >
                    <div>
                      <div className="font-mono text-[10px] uppercase text-white/80">READ NEXT</div>
                      <div className="text-sm font-bold">
                        Ch {String(nextChapter.id).padStart(2, '0')}: {nextChapter.title}
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                )}
              </nav>
            </div>
          )}
        </article>

        {/* Right Sticky Rail (TOC + Practice Actions) */}
        <aside className="hidden xl:block sticky top-20 space-y-5">
          <div className="rounded border border-[#eeeeee] dark:border-[#34383f] bg-[#fafafa] dark:bg-[#25282c] p-4 space-y-2.5">
            <div className="font-mono text-[10.5px] font-bold uppercase tracking-wider text-[#326ce5] dark:text-[#7da9ff]">
              Thực hành chương này
            </div>
            {chapter.linkedLab && (
              <button
                type="button"
                onClick={() => onOpenLab(chapter.linkedLab!)}
                className="w-full px-3 py-2 rounded bg-[#326ce5] hover:bg-[#1e4db7] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <FlaskConical className="w-3.5 h-3.5" /> Mở Lab tương tác
              </button>
            )}
            {chapter.examEligible && (
              <button
                type="button"
                onClick={() => onOpenExam(chapter.id)}
                className="w-full px-3 py-2 rounded border border-[#dce1e6] dark:border-[#3a3f46] hover:border-[#326ce5] text-xs font-bold text-[#212529] dark:text-white inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Timer className="w-3.5 h-3.5 text-[#326ce5]" /> Luyện Mock 45p
              </button>
            )}
            <button
              type="button"
              onClick={() => setNotesDrawerOpen(true)}
              className="w-full px-3 py-2 rounded border border-[#dce1e6] dark:border-[#3a3f46] hover:border-[#326ce5] text-xs font-bold text-[#444444] dark:text-[#d8dce0] inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <NotebookPen className="w-3.5 h-3.5" /> Ghi chú nhanh
            </button>
          </div>

          <div className="space-y-2 pl-3 border-l border-[#eeeeee] dark:border-[#34383f]">
            <div className="font-mono text-[10.5px] font-bold uppercase tracking-wider text-[#999999]">
              On this page
            </div>
            <ul className="space-y-1.5 text-[13px] text-[#666666] dark:text-[#9aa3ad]">
              <li>
                <a href="#key-concepts" className="hover:text-[#326ce5]">
                  Khái niệm cốt lõi
                </a>
              </li>
              {STEP_META.map((m) => (
                <li key={m.id}>
                  <a href={`#${m.id}`} className="hover:text-[#326ce5]">
                    {m.num}. {m.title.split(' (')[0]}
                  </a>
                </li>
              ))}
              {chapter.diagrams.length > 0 && (
                <li>
                  <a href="#diagrams" className="hover:text-[#326ce5]">
                    Sơ đồ kiến trúc
                  </a>
                </li>
              )}
              {chapter.tradeoffs.length > 0 && (
                <li>
                  <a href="#tradeoffs" className="hover:text-[#326ce5]">
                    Bảng Trade-offs
                  </a>
                </li>
              )}
            </ul>
          </div>
        </aside>
      </div>

      {/* Quick Notes Slide-over Drawer */}
      {notesDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="fixed inset-0 bg-black/30" onClick={() => setNotesDrawerOpen(false)} />
          <div className="relative z-10 w-full max-w-md h-full bg-white dark:bg-[#25282c] p-4 flex flex-col gap-3 shadow-xl">
            <div className="flex items-center justify-between">
              <div className="font-bold text-sm text-[#212529] dark:text-white">
                Ghi chú Ch {String(chapter.id).padStart(2, '0')}
              </div>
              <button
                type="button"
                onClick={() => setNotesDrawerOpen(false)}
                className="p-1 text-[#7f8c8d] hover:text-[#212529]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <MarkdownNotes
              value={note}
              onChange={onUpdateNote}
              chapterTitle={`Ch ${chapter.id}: ${chapter.title}`}
              compact
            />
          </div>
        </div>
      )}

      {/* AI Chapter Tutor Drawer */}
      <AIChapterTutorDrawer
        open={tutorOpen}
        onClose={() => setTutorOpen(false)}
        chapter={chapter}
        note={note}
        aiSettings={aiSettings}
        onUpdateAISettings={onUpdateAISettings}
      />
    </div>
  );
};
