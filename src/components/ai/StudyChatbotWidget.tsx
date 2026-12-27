import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  MessageSquare,
  X,
  Send,
  Square,
  Trash2,
  Settings2,
  Maximize2,
  Minimize2,
  RefreshCw,
  Sparkles,
  BookOpen,
  FlaskConical,
  Timer,
  GraduationCap,
  LayoutGrid,
} from 'lucide-react';
import {
  AIProviderUsed,
  ChatMessage,
  LabId,
  OllamaSettings,
  StudyContextSnapshot,
} from '../../types';
import { getChapterById } from '../../data/chapters';
import { streamSmartAIChat } from '../../services/aiRouter';
import { VIETNAMESE_CLOUD_COACH_SUFFIX } from '../../services/ollama';
import { DEFAULT_GEMINI_MODEL } from '../../hooks/useAppStore';
import { MarkdownRenderer } from '../common/MarkdownRenderer';

interface StudyChatbotWidgetProps {
  studyContext: StudyContextSnapshot;
  aiSettings: OllamaSettings;
  onUpdateAISettings: (patch: Partial<OllamaSettings>) => void;
  onOpenAISettings: () => void;
}

interface WidgetMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  provider?: AIProviderUsed;
  model?: string;
  switchedFromGemini?: boolean;
  recoveredToGemini?: boolean;
}

const LAB_LABELS: Record<LabId, { name: string; chapterId: number; summary: string }> = {
  'container-isolation': {
    name: 'Container Isolation & cgroups Playground',
    chapterId: 2,
    summary: 'Bật/tắt Linux Namespaces (PID/MNT/NET/USER), chỉnh CPU limit/demand (CFS throttling), RAM limit (OOMKilled Exit 137) và ghi file vào OverlayFS upperdir.',
  },
  'pod-scheduler-qos': {
    name: 'Pod Scheduler & QoS Eviction Simulator',
    chapterId: 19,
    summary: 'Mô phỏng 3 Worker Nodes, xếp lịch Pod theo requests/limits, tự phân loại QoS (Guaranteed/Burstable/BestEffort) và kích hoạt MemoryPressure Eviction.',
  },
  'service-ingress-router': {
    name: 'Ingress, Service Endpoints & Readiness Router',
    chapterId: 9,
    summary: 'Gửi HTTP request qua Ingress → Service ClusterIP → Pods và tắt Readiness Probe để quan sát kubelet gỡ Pod lỗi khỏi EndpointSlice.',
  },
  'kubectl-debugger': {
    name: 'Kubectl Production Incident Debugger',
    chapterId: 10,
    summary: 'Chẩn đoán 4 lỗi Pod thực chiến (Pending, ImagePullBackOff, CrashLoopBackOff, OOMKilled) bằng kubectl get/describe/logs --previous.',
  },
  'hpa-rolling-update': {
    name: 'Zero-Downtime Rolling Update & HPA + PDB',
    chapterId: 20,
    summary: 'Bước từng bước Rolling Update (maxSurge=1, maxUnavailable=0) và kéo lưu lượng RPS để quan sát HPA auto-scale 2→10 Pods bảo vệ bởi PDB.',
  },
};

export const StudyChatbotWidget: React.FC<StudyChatbotWidgetProps> = ({
  studyContext,
  aiSettings,
  onUpdateAISettings,
  onOpenAISettings,
}) => {
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [messages, setMessages] = useState<WidgetMessage[]>([]);
  const [input, setInput] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [liveReply, setLiveReply] = useState('');
  const [liveProvider, setLiveProvider] = useState<{
    provider: AIProviderUsed;
    model: string;
    notice?: string;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [nowTick, setNowTick] = useState(() => Date.now());

  const abortRef = useRef<AbortController | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  const cooldownUntil = aiSettings.geminiCooldownUntil ?? 0;
  const cooldownSecondsLeft = Math.max(0, Math.ceil((cooldownUntil - nowTick) / 1000));
  const hasGeminiKey = Boolean(aiSettings.geminiApiKey?.trim());
  const geminiInCooldown = hasGeminiKey && cooldownSecondsLeft > 0;

  useEffect(() => {
    if (!hasGeminiKey || cooldownUntil <= Date.now()) return;
    setNowTick(Date.now());
    const id = window.setInterval(() => {
      const t = Date.now();
      setNowTick(t);
      if (t >= cooldownUntil) window.clearInterval(id);
    }, 1000);
    return () => window.clearInterval(id);
  }, [hasGeminiKey, cooldownUntil]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === '/') {
        e.preventDefault();
        setOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (open) bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, liveReply, open]);

  const contextMeta = useMemo(() => {
    if (studyContext.view === 'chapter' && studyContext.chapterId) {
      const ch = getChapterById(studyContext.chapterId);
      if (ch) {
        return {
          icon: BookOpen,
          badge: `Ch ${String(ch.id).padStart(2, '0')} · ${ch.title}`,
          quickPrompts: [
            `Giải thích dễ hiểu trọng tâm Chương ${ch.id} bằng ví dụ thực tế`,
            `Cho tôi 2 câu hỏi phỏng vấn DevOps/CKA hay gặp nhất ở Chương ${ch.id}`,
            studyContext.note?.trim()
              ? 'Kiểm tra ghi chú Markdown hiện tại của tôi xem có thiếu ý nào không'
              : `Tóm tắt các lệnh kubectl / YAML cốt lõi cần nhớ ở Chương ${ch.id}`,
          ],
        };
      }
    }

    if (studyContext.view === 'labs' && studyContext.labId) {
      const lab = LAB_LABELS[studyContext.labId];
      return {
        icon: FlaskConical,
        badge: `Lab · ${lab.name}`,
        quickPrompts: [
          `Giải thích cơ chế kỹ thuật đằng sau ${lab.name}`,
          'Sự cố thực tế nào trên production liên quan trực tiếp đến Lab này?',
          'Cho tôi 1 bài tập thử nghiệm nhỏ ngay trong Lab này',
        ],
      };
    }

    if (studyContext.view === 'exam') {
      const ch = studyContext.examChapterId
        ? getChapterById(studyContext.examChapterId)
        : undefined;
      return {
        icon: Timer,
        badge: ch ? `Mock 45p · ${ch.title}` : 'Mock Scenario 45p',
        quickPrompts: [
          'Gợi ý các câu hỏi cần hỏi lại ở Step 1 (không spoil bài giải)',
          'Những lệnh kubectl nào nên chạy đầu tiên cho kịch bản này?',
          'Các Red Flags cần tránh khi thiết kế đề Cloud/K8s này?',
        ],
      };
    }

    if (studyContext.view === 'flashcards') {
      return {
        icon: GraduationCap,
        badge: `Flashcards (${studyContext.weakFlashcardsCount} thẻ cần ôn)`,
        quickPrompts: [
          'Đố nhanh tôi 3 câu hỏi thực chiến Kubernetes ngẫu nhiên',
          'So sánh nhanh các khái niệm dễ nhầm (Liveness vs Readiness, cordon vs drain)',
          'Mẹo nhớ thứ tự QoS Eviction và các Exit Code 137 / 143',
        ],
      };
    }

    return {
      icon: LayoutGrid,
      badge: `Catalog · Đã nắm vững ${studyContext.masteredCount}/20`,
      quickPrompts: [
        'Tôi mới học Docker & Kubernetes, nên đi theo lộ trình 20 chương thế nào?',
        'Dựa trên tiến độ hiện tại của tôi, hôm nay tôi nên học chương nào?',
        'Tóm tắt bản đồ liên kết giữa 3 phần của cuốn The Book of Kubernetes',
      ],
    };
  }, [studyContext]);

  const buildDynamicSystemPrompt = (): string => {
    const baseIntro = `Bạn là Trợ lý Học tập AI (Study Chatbot) tích hợp trong ứng dụng "Kubernetes & Cloud Guru" dựa trên cuốn "The Book of Kubernetes" của Alan Hohn.
Tiến độ tổng hiện tại của học viên: ${studyContext.masteredCount}/20 chương đã nắm vững, ${studyContext.inProgressCount} chương đang học, ${studyContext.weakFlashcardsCount} flashcard cần ôn lại.`;

    let screenContext = '';
    if (studyContext.view === 'chapter' && studyContext.chapterId) {
      const ch = getChapterById(studyContext.chapterId);
      if (ch) {
        screenContext = `
NGỮ CẢNH HIỆN TẠI — ĐANG ĐỌC CHƯƠNG ${ch.id}: ${ch.title} (${ch.vietnameseTitle})
- Trạng thái: ${studyContext.chapterStatus ?? 'not_started'}
- Tổng quan: ${ch.overview}
- 4 bước chính:
  * Step 1: ${ch.steps.step1.summary}
  * Step 2: ${ch.steps.step2.summary}
  * Step 3: ${ch.steps.step3.summary}
  * Step 4: ${ch.steps.step4.summary}
- Ghi chú Markdown của người học:\n${studyContext.note?.trim() ? studyContext.note.trim().slice(0, 2000) : '(Chưa có ghi chú)'}`;
      }
    } else if (studyContext.view === 'labs' && studyContext.labId) {
      const lab = LAB_LABELS[studyContext.labId];
      screenContext = `\nNGỮ CẢNH HIỆN TẠI — ĐANG THỰC HÀNH LAB: ${lab.name}\nMô tả: ${lab.summary}`;
    } else if (studyContext.view === 'exam') {
      const ch = studyContext.examChapterId ? getChapterById(studyContext.examChapterId) : undefined;
      screenContext = `\nNGỮ CẢNH HIỆN TẠI — CHẾ ĐỘ MOCK SCENARIO 45 PHÚT${ch ? ` (Ch ${ch.id}: ${ch.title})` : ''}. Gợi mở tư duy, không spoil trừ khi được yêu cầu.`;
    } else if (studyContext.view === 'flashcards') {
      screenContext = `\nNGỮ CẢNH HIỆN TẠI — ÔN TẬP FLASHCARDS & QUIZ (${studyContext.weakFlashcardsCount} thẻ cần ôn).`;
    } else {
      screenContext = `\nNGỮ CẢNH HIỆN TẠI — TRANG CATALOG 20 CHƯƠNG KUBERNETES & CLOUD.`;
    }

    return `${baseIntro}\n${screenContext}\n\n${VIETNAMESE_CLOUD_COACH_SUFFIX}`;
  };

  const handleSend = async (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed || isStreaming) return;
    setError(null);

    if (!hasGeminiKey && !aiSettings.selectedModel) {
      setError('Chưa có Gemini API Key và chưa chọn model Ollama. Hãy mở Cài đặt AI để cấu hình.');
      return;
    }

    const userMsg: WidgetMessage = { id: `u_${Date.now()}`, role: 'user', content: trimmed };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');

    const controller = new AbortController();
    abortRef.current = controller;
    setIsStreaming(true);
    setLiveReply('');
    setLiveProvider(null);

    const apiMessages: ChatMessage[] = [
      { role: 'system', content: buildDynamicSystemPrompt() },
      ...nextHistory.slice(-12).map((m) => ({ role: m.role, content: m.content })),
    ];

    try {
      const result = await streamSmartAIChat({
        settings: aiSettings,
        messages: apiMessages,
        signal: controller.signal,
        timeoutMs: 60_000,
        onChunk: (full) => setLiveReply(full),
        onSettingsPatch: onUpdateAISettings,
        onProviderEvent: (ev) => {
          let notice: string | undefined;
          if (ev.switchedFromGemini) {
            const sec = ev.cooldownUntil
              ? Math.max(1, Math.ceil((ev.cooldownUntil - Date.now()) / 1000))
              : 60;
            notice = `${ev.reason || 'Gemini hết lượt miễn phí'} → tự động chuyển sang Ollama (${ev.model}), tự thử lại Gemini sau ~${sec}s.`;
          } else if (ev.recoveredToGemini) {
            notice = `Gemini đã có lượt trở lại — tự động chuyển về ${ev.model}!`;
          }
          setLiveProvider({ provider: ev.provider, model: ev.model, notice });
        },
      });

      if (result.text.trim()) {
        setMessages([
          ...nextHistory,
          {
            id: `a_${Date.now()}`,
            role: 'assistant',
            content: result.text,
            provider: result.provider,
            model: result.model,
            switchedFromGemini: result.switchedFromGemini,
            recoveredToGemini: result.recoveredToGemini,
          },
        ]);
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        if (liveReply.trim()) {
          setMessages([
            ...nextHistory,
            {
              id: `a_${Date.now()}`,
              role: 'assistant',
              content: liveReply,
              provider: liveProvider?.provider,
              model: liveProvider?.model,
            },
          ]);
        }
      } else {
        setError(err instanceof Error ? err.message : 'Lỗi kết nối AI.');
      }
    } finally {
      setIsStreaming(false);
      setLiveReply('');
      setLiveProvider(null);
      abortRef.current = null;
    }
  };

  const ContextIcon = contextMeta.icon;

  return (
    <>
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          title="Mở Trợ lý AI Kubernetes (Ctrl+/)"
          className="fixed bottom-5 right-5 z-40 h-12 px-4 rounded-full bg-[#326ce5] hover:bg-[#1e4db7] text-white shadow-lg border-2 border-white/25 inline-flex items-center gap-2.5 text-sm font-bold transition-transform duration-150 hover:scale-[1.03] cursor-pointer"
        >
          <span className="relative flex items-center justify-center">
            <MessageSquare className="w-4 h-4" />
            <span
              className={`absolute -top-1 -right-1 w-2 h-2 rounded-full border border-[#326ce5] ${
                hasGeminiKey && !geminiInCooldown
                  ? 'bg-[#b8f28b]'
                  : geminiInCooldown
                  ? 'bg-[#ffe082]'
                  : 'bg-white'
              }`}
            />
          </span>
          <span>Hỏi AI</span>
          <span className="hidden sm:inline font-mono text-[10px] px-1.5 py-0.5 rounded bg-black/20 text-white/90">
            Ctrl+/
          </span>
        </button>
      )}

      {open && (
        <div
          className={`fixed z-40 bottom-4 right-4 flex flex-col rounded-lg border border-[#e5e5e5] dark:border-[#34383f] bg-white dark:bg-[#25282c] shadow-2xl overflow-hidden transition-all duration-150 ${
            expanded
              ? 'w-[calc(100vw-2rem)] sm:w-[640px] h-[min(82vh,760px)]'
              : 'w-[calc(100vw-2rem)] sm:w-[420px] h-[min(76vh,620px)]'
          }`}
        >
          {/* Kubernetes Cobalt Header */}
          <div className="px-4 py-3 bg-[#326ce5] dark:bg-[#1e4db7] text-white flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded bg-black/20 flex items-center justify-center shrink-0">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <div className="min-w-0">
                <div className="text-[14.5px] font-bold leading-tight truncate">
                  Trợ lý học Kubernetes &amp; Cloud
                </div>
                <div className="text-[11px] text-white/85 truncate flex items-center gap-1 mt-0.5">
                  <ContextIcon className="w-3 h-3 shrink-0" />
                  <span className="truncate">{contextMeta.badge}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-0.5 shrink-0">
              <button
                type="button"
                onClick={onOpenAISettings}
                title="Cài đặt Gemini API & Ollama"
                className="p-1.5 rounded text-white/85 hover:text-white hover:bg-white/15"
              >
                <Settings2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setExpanded((e) => !e)}
                title={expanded ? 'Thu gọn' : 'Mở rộng'}
                className="hidden sm:inline-flex p-1.5 rounded text-white/85 hover:text-white hover:bg-white/15"
              >
                {expanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>
              {messages.length > 0 && !isStreaming && (
                <button
                  type="button"
                  onClick={() => setMessages([])}
                  title="Xóa hội thoại"
                  className="p-1.5 rounded text-white/85 hover:text-white hover:bg-white/15"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                title="Đóng chatbot"
                className="p-1.5 rounded text-white/85 hover:text-white hover:bg-white/15"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Live Smart Provider Status Bar */}
          <div className="px-3.5 py-2 border-b border-[#eeeeee] dark:border-[#34383f] bg-[#fafafa] dark:bg-[#1e2125] flex flex-wrap items-center justify-between gap-2 text-[11px] shrink-0">
            {hasGeminiKey && !geminiInCooldown ? (
              <div className="flex items-center gap-1.5 text-[#45670d] dark:text-emerald-400 font-bold min-w-0">
                <span className="w-2 h-2 rounded-full bg-[#45670d] dark:bg-emerald-400 shrink-0" />
                <span className="truncate">
                  Ưu tiên: {aiSettings.geminiModel || DEFAULT_GEMINI_MODEL}
                </span>
                <span className="text-[#999999] font-normal hidden sm:inline">
                  (Dự phòng: Ollama)
                </span>
              </div>
            ) : geminiInCooldown ? (
              <div className="flex items-center justify-between gap-2 w-full">
                <div className="flex items-center gap-1.5 text-[#b45309] dark:text-amber-400 font-bold min-w-0">
                  <span className="w-2 h-2 rounded-full bg-[#f39c12] animate-pulse shrink-0" />
                  <span className="truncate tabular-nums">
                    Ollama dự phòng · Thử lại Gemini sau {cooldownSecondsLeft}s
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onUpdateAISettings({ geminiCooldownUntil: 0, geminiCooldownReason: '' });
                    setNowTick(Date.now());
                  }}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-[#f39c12]/50 bg-[#fef9f0] dark:bg-[#352e21] text-[10px] font-bold text-[#b45309] dark:text-amber-300 shrink-0"
                >
                  <RefreshCw className="w-2.5 h-2.5" /> Thử ngay
                </button>
              </div>
            ) : (
              <div className="flex items-center justify-between gap-2 w-full">
                <div className="flex items-center gap-1.5 text-[#555555] dark:text-[#ced4da] min-w-0">
                  <span className="w-2 h-2 rounded-full bg-[#326ce5] shrink-0" />
                  <span className="truncate font-mono text-[10.5px]">
                    Ollama: {aiSettings.selectedModel || 'Chưa chọn'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={onOpenAISettings}
                  className="px-2 py-0.5 rounded bg-[#eef4ff] dark:bg-[#326ce5]/20 border border-[#c6dafc] text-[10.5px] font-bold text-[#326ce5] hover:bg-[#326ce5] hover:text-white transition-colors shrink-0"
                >
                  + Nhập Gemini Key
                </button>
              </div>
            )}
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-3.5 space-y-3">
            {error && (
              <div className="p-2.5 rounded border border-[#f5c6c1] bg-[#fef5f4] dark:bg-[#3a2424] text-xs text-[#dc2626] dark:text-rose-300 space-y-1">
                <div>{error}</div>
                <button type="button" onClick={onOpenAISettings} className="font-bold underline">
                  Mở Cài đặt AI
                </button>
              </div>
            )}

            {messages.length === 0 && !isStreaming && (
              <div className="space-y-3 py-1">
                <div className="p-3 rounded border border-[#eeeeee] dark:border-[#34383f] bg-[#fafafa] dark:bg-[#1e2125] text-xs text-[#444444] dark:text-[#ced4da] leading-relaxed">
                  Mình đang theo dõi trực tiếp màn hình học hiện tại của bạn (
                  <strong className="text-[#212529] dark:text-white">{contextMeta.badge}</strong>
                  ). Cứ hỏi bất cứ lệnh <code className="rg-code">kubectl</code>, YAML hay kiến trúc Cloud nào chưa rõ!
                </div>
                <div className="space-y-1.5">
                  <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#999999]">
                    Gợi ý câu hỏi theo bài đang xem
                  </div>
                  {contextMeta.quickPrompts.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => handleSend(q)}
                      className="w-full text-left px-3 py-2 rounded border border-[#eeeeee] dark:border-[#34383f] bg-white dark:bg-[#1e2125] hover:border-[#326ce5] hover:text-[#326ce5] text-xs text-[#444444] dark:text-[#e5e7eb] transition-colors cursor-pointer"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((m) => (
              <div
                key={m.id}
                className={`p-3 rounded border ${
                  m.role === 'user'
                    ? 'bg-[#eef4ff] dark:bg-[#1e2d4d]/45 border-[#c6dafc] dark:border-[#326ce5]/40 ml-7'
                    : 'bg-[#fafafa] dark:bg-[#1e2125] border-[#eeeeee] dark:border-[#34383f] mr-2'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#7f8c8d] dark:text-[#9aa3ad]">
                    {m.role === 'user' ? 'Bạn' : 'Cloud AI Coach'}
                  </span>
                  {m.role === 'assistant' && m.provider && (
                    <span
                      className={`font-mono text-[9.5px] font-bold px-1.5 py-0.5 rounded ${
                        m.provider === 'gemini'
                          ? 'bg-[#eef7ee] dark:bg-[#233126] text-[#45670d] dark:text-emerald-400'
                          : 'bg-[#fef9f0] dark:bg-[#352e21] text-[#b45309] dark:text-amber-300'
                      }`}
                    >
                      {m.provider === 'gemini' ? `Gemini · ${m.model}` : `Ollama · ${m.model}`}
                    </span>
                  )}
                </div>
                <MarkdownRenderer content={m.content} />
              </div>
            ))}

            {isStreaming && (
              <div className="p-3 rounded border border-[#eeeeee] dark:border-[#34383f] bg-[#fafafa] dark:bg-[#1e2125] mr-2 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#326ce5]">
                    AI Coach đang trả lời...
                  </span>
                  {liveProvider && (
                    <span className="font-mono text-[9.5px] font-bold px-1.5 py-0.5 rounded bg-[#eef7ee] text-[#45670d]">
                      {liveProvider.provider === 'gemini' ? `Gemini · ${liveProvider.model}` : `Ollama · ${liveProvider.model}`}
                    </span>
                  )}
                </div>
                {liveProvider?.notice && (
                  <div className="px-2 py-1 rounded bg-[#fef9f0] border border-[#f39c12]/40 text-[10.5px] text-[#b45309]">
                    {liveProvider.notice}
                  </div>
                )}
                <MarkdownRenderer content={liveReply} streaming />
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend(input);
            }}
            className="p-3 border-t border-[#eeeeee] dark:border-[#34383f] bg-[#fafafa] dark:bg-[#1e2125] flex items-center gap-2 shrink-0"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={isStreaming}
              placeholder="Hỏi về Kubernetes, Docker, YAML, kubectl..."
              className="flex-1 h-9 px-3 rounded border border-[#e5e5e5] dark:border-[#3f444d] bg-white dark:bg-[#25282c] text-xs text-[#212529] dark:text-white placeholder:text-[#999999] focus:outline-none focus:border-[#326ce5]"
            />
            {isStreaming ? (
              <button
                type="button"
                onClick={() => abortRef.current?.abort()}
                className="h-9 px-3 rounded bg-[#212529] text-white text-xs font-bold inline-flex items-center gap-1"
              >
                <Square className="w-3 h-3 fill-current" /> Dừng
              </button>
            ) : (
              <button
                type="submit"
                disabled={!input.trim()}
                className="h-9 px-3.5 rounded bg-[#326ce5] hover:bg-[#1e4db7] disabled:opacity-40 text-white text-xs font-bold inline-flex items-center gap-1"
              >
                <Send className="w-3.5 h-3.5" /> Gửi
              </button>
            )}
          </form>
        </div>
      )}
    </>
  );
};
