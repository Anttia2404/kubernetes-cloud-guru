import React, { useRef, useState } from 'react';
import { Sparkles, Square, Trash2, Settings2, Clock } from 'lucide-react';
import { CHAPTERS } from '../../data/chapters';
import { FLASHCARDS } from '../../data/flashcards';
import {
  AIProgressReport,
  ChapterStatus,
  FlashcardReviewStatus,
  OllamaSettings,
  SavedExamSession,
} from '../../types';
import { streamSmartAIChat } from '../../services/aiRouter';
import { VIETNAMESE_CLOUD_COACH_SUFFIX } from '../../services/ollama';
import { MarkdownRenderer } from '../common/MarkdownRenderer';
import { OllamaConnectionState } from './AISettingsModal';

interface AIProgressAnalystProps {
  chapterStatus: Record<number, ChapterStatus>;
  flashcardStatus: Record<string, FlashcardReviewStatus>;
  examSessions: SavedExamSession[];
  quizHistory: { date: string; score: number; total: number; chapterFilter: number | 'all' }[];
  lastStudiedAt?: string;
  aiSettings: OllamaSettings;
  connectionState: OllamaConnectionState;
  reports: AIProgressReport[];
  onSaveReport: (report: AIProgressReport) => void;
  onDeleteReport: (id: string) => void;
  onUpdateAISettings: (patch: Partial<OllamaSettings>) => void;
  onOpenAISettings: () => void;
}

export const AIProgressAnalyst: React.FC<AIProgressAnalystProps> = ({
  chapterStatus,
  flashcardStatus,
  examSessions,
  quizHistory,
  lastStudiedAt,
  aiSettings,
  connectionState,
  reports,
  onSaveReport,
  onDeleteReport,
  onUpdateAISettings,
  onOpenAISettings,
}) => {
  const [streaming, setStreaming] = useState(false);
  const [liveContent, setLiveContent] = useState('');
  const [selectedReportId, setSelectedReportId] = useState<string | null>(reports[0]?.id ?? null);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const activeReport = reports.find((r) => r.id === selectedReportId) ?? reports[0] ?? null;

  const handleAnalyze = async () => {
    setError(null);
    if (!aiSettings.geminiApiKey?.trim() && !aiSettings.selectedModel) {
      setError('Chưa cấu hình Gemini API Key hoặc Ollama model.');
      return;
    }

    const mastered = CHAPTERS.filter((c) => chapterStatus[c.id] === 'mastered').length;
    const inProgress = CHAPTERS.filter((c) => chapterStatus[c.id] === 'in_progress').length;
    const weakCards = FLASHCARDS.filter((c) => flashcardStatus[c.id] === 'needs_review').length;

    const summaryPayload = {
      book: 'The Book of Kubernetes — Alan Hohn (20 Chapters)',
      lastStudiedAt: lastStudiedAt ?? 'Hôm nay',
      chapters: CHAPTERS.map((c) => ({
        id: c.id,
        part: c.partId,
        title: c.title,
        status: chapterStatus[c.id] ?? 'not_started',
      })),
      flashcards: {
        total: FLASHCARDS.length,
        known: FLASHCARDS.filter((c) => flashcardStatus[c.id] === 'known').length,
        needsReview: weakCards,
      },
      examSessionsCount: examSessions.length,
      recentExams: examSessions.slice(0, 5).map((e) => ({
        chapter: e.chapterTitle,
        selfScore: e.selfScore,
        date: e.createdAt,
      })),
      recentQuizzes: quizHistory.slice(0, 5),
    };

    const controller = new AbortController();
    abortRef.current = controller;
    setStreaming(true);
    setLiveContent('');

    try {
      const res = await streamSmartAIChat({
        settings: aiSettings,
        signal: controller.signal,
        onChunk: (full) => setLiveContent(full),
        onSettingsPatch: onUpdateAISettings,
        messages: [
          {
            role: 'system',
            content: `Bạn là Principal Kubernetes & Cloud Coach. Phân tích dữ liệu học tập JSON của học viên theo cuốn "The Book of Kubernetes" và trả về báo cáo Markdown ngắn gọn gồm đúng 3 mục:
## 1. Đánh giá hiện tại
(Mức độ sẵn sàng cho phỏng vấn DevOps/SRE/CKA theo % + nhận xét súc tích)
## 2. Lỗ hổng kiến thức cần lấp
(Chỉ rõ mảng đang thiếu, ví dụ nắm Deployment nhưng chưa vững Networking/cgroups/QoS/Troubleshooting)
## 3. Kế hoạch phiên học tiếp theo
(Đề xuất chính xác: 1 Chương nên đọc tiếp + 1 Phòng Lab nên làm + 1 Tình huống Mock Exam 45p)
${VIETNAMESE_CLOUD_COACH_SUFFIX}`,
          },
          {
            role: 'user',
            content: `Hãy phân tích tiến độ học tập Cloud/Kubernetes hiện tại của tôi:\n\`\`\`json\n${JSON.stringify(summaryPayload, null, 2)}\n\`\`\``,
          },
        ],
      });

      if (res.text.trim()) {
        const newRep: AIProgressReport = {
          id: `rep_${Date.now()}`,
          createdAt: new Date().toISOString(),
          model: `${res.provider}:${res.model}`,
          content: res.text,
          snapshot: { mastered, inProgress, weakCards, examCount: examSessions.length },
        };
        onSaveReport(newRep);
        setSelectedReportId(newRep.id);
      }
    } catch (err) {
      if (!(err instanceof DOMException && err.name === 'AbortError')) {
        setError(err instanceof Error ? err.message : 'Lỗi phân tích AI.');
      }
    } finally {
      setStreaming(false);
      setLiveContent('');
      abortRef.current = null;
    }
  };

  return (
    <section className="rounded border border-[#e5e5e5] dark:border-[#34383f] bg-white dark:bg-[#25282c] overflow-hidden">
      <div className="px-5 py-3.5 border-b border-[#eeeeee] dark:border-[#34383f] bg-[#f8f9fa] dark:bg-[#1e2125] flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#326ce5] dark:text-[#7da9ff]">
            AI Cloud &amp; Kubernetes Coach
          </div>
          <h3 className="text-[16px] font-bold text-[#212529] dark:text-white">
            Phân tích tiến độ học tập &amp; Lộ trình CKA/SRE
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenAISettings}
            className="h-9 px-3 rounded border border-[#dce1e6] dark:border-[#3a3f46] text-xs font-bold text-[#444444] dark:text-[#d8dce0] hover:border-[#326ce5] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Settings2 className="w-3.5 h-3.5" />
            {aiSettings.geminiApiKey?.trim()
              ? `Gemini · ${aiSettings.geminiModel || 'gemini-3.8-flash'}`
              : connectionState === 'online'
              ? `Ollama · ${aiSettings.selectedModel}`
              : 'Cài đặt AI'}
          </button>
          {streaming ? (
            <button
              type="button"
              onClick={() => abortRef.current?.abort()}
              className="h-9 px-4 rounded bg-[#212529] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Square className="w-3 h-3 fill-current" /> Dừng
            </button>
          ) : (
            <button
              type="button"
              onClick={handleAnalyze}
              className="h-9 px-4 rounded bg-[#326ce5] hover:bg-[#1e4db7] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" /> Phân tích tiến độ học tập
            </button>
          )}
        </div>
      </div>

      <div className="p-5 space-y-4">
        {error && (
          <div className="p-3 rounded border border-[#f5c6c1] bg-[#fef5f4] dark:bg-[#3a2424] text-xs text-[#dc2626] dark:text-rose-300">
            {error}
          </div>
        )}

        {reports.length > 0 && !streaming && (
          <div className="flex flex-wrap items-center gap-2">
            {reports.slice(0, 6).map((r) => (
              <div
                key={r.id}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded border text-xs font-mono ${
                  activeReport?.id === r.id
                    ? 'bg-[#eef4ff] dark:bg-[#1e2d4d] border-[#326ce5] text-[#326ce5] dark:text-[#7da9ff] font-bold'
                    : 'bg-[#fafafa] dark:bg-[#1e2125] border-[#eeeeee] dark:border-[#34383f] text-[#7f8c8d]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setSelectedReportId(r.id)}
                  className="inline-flex items-center gap-1 cursor-pointer"
                >
                  <Clock className="w-3 h-3" />
                  {new Date(r.createdAt).toLocaleDateString('vi-VN')} ({r.snapshot.mastered}/20)
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteReport(r.id)}
                  className="opacity-60 hover:opacity-100 hover:text-[#e74c3c] cursor-pointer"
                  title="Xóa báo cáo"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        )}

        {streaming ? (
          <MarkdownRenderer content={liveContent} streaming />
        ) : activeReport ? (
          <div className="space-y-2">
            <div className="text-[11px] font-mono text-[#999999]">
              Model: {activeReport.model} · Tạo lúc {new Date(activeReport.createdAt).toLocaleString('vi-VN')}
            </div>
            <MarkdownRenderer content={activeReport.content} />
          </div>
        ) : (
          <p className="text-sm text-[#7f8c8d] dark:text-[#9aa3ad]">
            Bấm <strong>&ldquo;Phân tích tiến độ học tập&rdquo;</strong> để AI tổng hợp 20 chương, kết quả Flashcard và các buổi Mock Scenario của bạn thành lộ trình học cá nhân hóa.
          </p>
        )}
      </div>
    </section>
  );
};
