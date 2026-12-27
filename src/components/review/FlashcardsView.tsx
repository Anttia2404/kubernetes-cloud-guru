import React, { useMemo, useState } from 'react';
import { RotateCw, CheckCircle2, AlertCircle, ChevronLeft, ChevronRight } from 'lucide-react';
import { FLASHCARDS } from '../../data/flashcards';
import { CHAPTERS } from '../../data/chapters';
import { FlashcardReviewStatus } from '../../types';

interface FlashcardsViewProps {
  flashcardStatus: Record<string, FlashcardReviewStatus>;
  onUpdateFlashcardStatus: (id: string, status: FlashcardReviewStatus) => void;
  onRecordQuizResult: (score: number, total: number, chapterFilter: number | 'all') => void;
}

export const FlashcardsView: React.FC<FlashcardsViewProps> = ({
  flashcardStatus,
  onUpdateFlashcardStatus,
  onRecordQuizResult,
}) => {
  const [mode, setMode] = useState<'flashcards' | 'quiz'>('flashcards');
  const [chapterFilter, setChapterFilter] = useState<number | 'all' | 'needs_review'>('all');
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  // Quiz state
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  const cards = useMemo(() => {
    return FLASHCARDS.filter((c) => {
      if (chapterFilter === 'all') return true;
      if (chapterFilter === 'needs_review') {
        return (flashcardStatus[c.id] ?? 'new') !== 'known';
      }
      return c.chapterId === chapterFilter;
    });
  }, [chapterFilter, flashcardStatus]);

  const safeIndex = cards.length > 0 ? index % cards.length : 0;
  const activeCard = cards[safeIndex];

  const quizCards = useMemo(() => cards.filter((c) => c.quizOptions && c.quizOptions.length > 0), [cards]);

  const handleSubmitQuiz = () => {
    let score = 0;
    quizCards.forEach((c) => {
      if (quizAnswers[c.id] === c.correctOptionIndex) score += 1;
    });
    setQuizSubmitted(true);
    onRecordQuizResult(score, quizCards.length, typeof chapterFilter === 'number' ? chapterFilter : 'all');
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-8 py-8 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 pb-5 border-b border-[#ecf0f1] dark:border-[#2e3238]">
        <div>
          <div className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#326ce5] dark:text-[#7da9ff]">
            Active Recall · 24 Core Cloud &amp; Kubernetes Cards
          </div>
          <h1 className="text-[28px] font-bold text-[#212529] dark:text-white tracking-tight">
            Flashcards &amp; Trắc nghiệm Ôn tập
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setMode('flashcards')}
            className={`px-3.5 py-1.5 rounded text-xs font-bold cursor-pointer ${
              mode === 'flashcards'
                ? 'bg-[#326ce5] text-white'
                : 'border border-[#dce1e6] dark:border-[#3a3f46] text-[#444444] dark:text-[#d8dce0]'
            }`}
          >
            Thẻ Flashcards
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('quiz');
              setQuizSubmitted(false);
              setQuizAnswers({});
            }}
            className={`px-3.5 py-1.5 rounded text-xs font-bold cursor-pointer ${
              mode === 'quiz'
                ? 'bg-[#326ce5] text-white'
                : 'border border-[#dce1e6] dark:border-[#3a3f46] text-[#444444] dark:text-[#d8dce0]'
            }`}
          >
            Làm Quiz ({quizCards.length} câu)
          </button>
        </div>
      </div>

      {/* Filter */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <select
          value={String(chapterFilter)}
          onChange={(e) => {
            const v = e.target.value;
            setChapterFilter(v === 'all' || v === 'needs_review' ? v : Number(v));
            setIndex(0);
            setFlipped(false);
          }}
          className="h-9 px-3 rounded border border-[#dce1e6] dark:border-[#3a3f46] bg-white dark:bg-[#25282c] text-xs font-bold text-[#212529] dark:text-white"
        >
          <option value="all">Tất cả 20 chương ({FLASHCARDS.length} thẻ)</option>
          <option value="needs_review">Chỉ thẻ chưa thuộc / Cần ôn lại</option>
          {CHAPTERS.filter((ch) => FLASHCARDS.some((f) => f.chapterId === ch.id)).map((ch) => (
            <option key={ch.id} value={ch.id}>
              Ch {String(ch.id).padStart(2, '0')} · {ch.title}
            </option>
          ))}
        </select>
        <span className="font-mono text-xs text-[#7f8c8d] tabular-nums">
          Đã thuộc: {FLASHCARDS.filter((c) => flashcardStatus[c.id] === 'known').length}/{FLASHCARDS.length}
        </span>
      </div>

      {mode === 'flashcards' ? (
        activeCard ? (
          <div className="space-y-4">
            <div
              onClick={() => setFlipped((f) => !f)}
              className="cursor-pointer rounded-lg border border-[#e5e5e5] dark:border-[#34383f] bg-white dark:bg-[#25282c] p-6 sm:p-8 min-h-[260px] flex flex-col justify-between hover:border-[#326ce5] transition-colors"
            >
              <div className="flex items-center justify-between text-xs font-mono text-[#7f8c8d]">
                <span>
                  CH {String(activeCard.chapterId).padStart(2, '0')} · {activeCard.category.toUpperCase()}
                </span>
                <span className="tabular-nums">
                  {safeIndex + 1} / {cards.length}
                </span>
              </div>

              <div className="my-6">
                {!flipped ? (
                  <h2 className="text-[20px] sm:text-[23px] font-bold text-[#212529] dark:text-white leading-snug text-center">
                    {activeCard.question}
                  </h2>
                ) : (
                  <div className="space-y-4">
                    <p className="text-[15.5px] leading-[1.7] text-[#334155] dark:text-[#d8dce0]">
                      {activeCard.answer}
                    </p>
                    <div className="p-3 rounded bg-[#eef4ff] dark:bg-[#1e2d4d]/50 border-l-[3px] border-[#326ce5] text-xs font-bold text-[#1e3a8a] dark:text-[#dbeafe]">
                      Ghi nhớ nhanh: {activeCard.keyTakeaway}
                    </div>
                  </div>
                )}
              </div>

              <div className="text-center text-xs text-[#999999] inline-flex items-center justify-center gap-1.5">
                <RotateCw className="w-3.5 h-3.5" />
                {flipped ? 'Nhấn để quay lại câu hỏi' : 'Nhấn vào thẻ để lật xem đáp án'}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setIndex((i) => (i - 1 + cards.length) % cards.length);
                    setFlipped(false);
                  }}
                  className="px-3 py-2 rounded border border-[#dce1e6] dark:border-[#3a3f46] text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" /> Trước
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIndex((i) => (i + 1) % cards.length);
                    setFlipped(false);
                  }}
                  className="px-3 py-2 rounded border border-[#dce1e6] dark:border-[#3a3f46] text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                >
                  Sau <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onUpdateFlashcardStatus(activeCard.id, 'needs_review');
                    setIndex((i) => (i + 1) % cards.length);
                    setFlipped(false);
                  }}
                  className="px-3.5 py-2 rounded bg-[#fef9e7] border border-[#d97706] text-[#b45309] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <AlertCircle className="w-3.5 h-3.5" /> Cần ôn lại
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onUpdateFlashcardStatus(activeCard.id, 'known');
                    setIndex((i) => (i + 1) % cards.length);
                    setFlipped(false);
                  }}
                  className="px-3.5 py-2 rounded bg-[#eef7ee] border border-[#45670d] text-[#45670d] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" /> Đã thuộc
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="p-8 text-center rounded border border-dashed border-[#dce1e6] text-sm text-[#7f8c8d]">
            Bạn đã thuộc hết thẻ trong bộ lọc này!
          </div>
        )
      ) : (
        <div className="space-y-4">
          {quizCards.map((c, qIdx) => {
            const picked = quizAnswers[c.id];
            return (
              <div
                key={c.id}
                className="p-4 rounded border border-[#e5e5e5] dark:border-[#34383f] bg-white dark:bg-[#25282c] space-y-2.5"
              >
                <div className="text-sm font-bold text-[#212529] dark:text-white">
                  <span className="font-mono text-[#326ce5] mr-2">Q{qIdx + 1}.</span>
                  {c.question}
                </div>
                <div className="space-y-1.5">
                  {c.quizOptions?.map((opt, oIdx) => {
                    const isPicked = picked === oIdx;
                    const isCorrect = oIdx === c.correctOptionIndex;
                    let cls =
                      'border-[#eeeeee] dark:border-[#34383f] bg-[#fafafa] dark:bg-[#1e2125]';
                    if (quizSubmitted) {
                      if (isCorrect) cls = 'border-[#45670d] bg-[#eef7ee] dark:bg-[#233126] font-bold';
                      else if (isPicked) cls = 'border-[#e74c3c] bg-[#fef5f4] dark:bg-[#3a2424]';
                    } else if (isPicked) {
                      cls = 'border-[#326ce5] bg-[#eef4ff] dark:bg-[#1e2d4d] font-bold';
                    }
                    return (
                      <button
                        key={oIdx}
                        type="button"
                        disabled={quizSubmitted}
                        onClick={() => setQuizAnswers((prev) => ({ ...prev, [c.id]: oIdx }))}
                        className={`w-full text-left px-3 py-2 rounded border text-xs text-[#212529] dark:text-white cursor-pointer ${cls}`}
                      >
                        {String.fromCharCode(65 + oIdx)}. {opt}
                      </button>
                    );
                  })}
                </div>
                {quizSubmitted && (
                  <div className="text-xs text-[#45670d] dark:text-emerald-300 pt-1">
                    Giải thích: {c.keyTakeaway}
                  </div>
                )}
              </div>
            );
          })}

          {!quizSubmitted ? (
            <button
              type="button"
              onClick={handleSubmitQuiz}
              className="px-5 py-2.5 rounded bg-[#326ce5] hover:bg-[#1e4db7] text-white text-sm font-bold cursor-pointer"
            >
              Nộp bài Quiz
            </button>
          ) : (
            <div className="p-4 rounded border border-[#326ce5] bg-[#eef4ff] dark:bg-[#1e2d4d]/40 flex items-center justify-between">
              <div className="font-bold text-[#1e3a8a] dark:text-white">
                Kết quả:{' '}
                {quizCards.filter((c) => quizAnswers[c.id] === c.correctOptionIndex).length}/
                {quizCards.length} câu đúng!
              </div>
              <button
                type="button"
                onClick={() => {
                  setQuizAnswers({});
                  setQuizSubmitted(false);
                }}
                className="px-3 py-1.5 rounded bg-[#326ce5] text-white text-xs font-bold cursor-pointer"
              >
                Làm lại
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
