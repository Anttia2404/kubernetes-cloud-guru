import React, { useRef, useState } from 'react';
import { X, Send, Square, Sparkles, Trash2 } from 'lucide-react';
import { Chapter, ChatMessage, OllamaSettings } from '../../types';
import { streamSmartAIChat } from '../../services/aiRouter';
import { VIETNAMESE_CLOUD_COACH_SUFFIX } from '../../services/ollama';
import { MarkdownRenderer } from '../common/MarkdownRenderer';

interface AIChapterTutorDrawerProps {
  open: boolean;
  onClose: () => void;
  chapter: Chapter;
  note: string;
  aiSettings: OllamaSettings;
  onUpdateAISettings: (patch: Partial<OllamaSettings>) => void;
}

export const AIChapterTutorDrawer: React.FC<AIChapterTutorDrawerProps> = ({
  open,
  onClose,
  chapter,
  note,
  aiSettings,
  onUpdateAISettings,
}) => {
  const [messages, setMessages] = useState<{ role: 'user' | 'assistant'; content: string }[]>([]);
  const [input, setInput] = useState('');
  const [streaming, setStreaming] = useState(false);
  const [liveReply, setLiveReply] = useState('');
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  if (!open) return null;

  const quickActions = [
    'Kiểm tra ghi chú của tôi xem có hiểu sai hoặc thiếu chỗ nào không',
    'Hỏi tôi 3 câu hỏi tình huống sự cố (scenario) về chương này',
    'Giải thích lại phần Deep Dive bằng ví dụ đời thường thật dễ hiểu',
  ];

  const handleSend = async (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed || streaming) return;
    setError(null);

    const nextHistory = [...messages, { role: 'user' as const, content: trimmed }];
    setMessages(nextHistory);
    setInput('');

    const controller = new AbortController();
    abortRef.current = controller;
    setStreaming(true);
    setLiveReply('');

    const apiMsgs: ChatMessage[] = [
      {
        role: 'system',
        content: `Bạn là Gia sư AI chuyên sâu Kubernetes & Cloud cho Chương ${chapter.id}: ${chapter.title} (${chapter.vietnameseTitle}).
Tóm tắt chương: ${chapter.overview}
Khái niệm cốt lõi: ${chapter.keyConcepts.map((k) => `${k.term}: ${k.explanation}`).join('; ')}
Ghi chú cá nhân của học viên ở chương này:\n${note.trim() || '(Học viên chưa viết ghi chú)'}
${VIETNAMESE_CLOUD_COACH_SUFFIX}`,
      },
      ...nextHistory.slice(-10),
    ];

    try {
      const res = await streamSmartAIChat({
        settings: aiSettings,
        messages: apiMsgs,
        signal: controller.signal,
        onChunk: (full) => setLiveReply(full),
        onSettingsPatch: onUpdateAISettings,
      });
      if (res.text.trim()) {
        setMessages([...nextHistory, { role: 'assistant', content: res.text }]);
      }
    } catch (err) {
      if (!(err instanceof DOMException && err.name === 'AbortError')) {
        setError(err instanceof Error ? err.message : 'Lỗi kết nối AI.');
      }
    } finally {
      setStreaming(false);
      setLiveReply('');
      abortRef.current = null;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="fixed inset-0 bg-black/30" onClick={onClose} />
      <aside className="relative z-10 w-full max-w-md h-full bg-white dark:bg-[#25282c] border-l border-[#e5e5e5] dark:border-[#34383f] flex flex-col shadow-xl">
        <div className="px-4 py-3 border-b border-[#eeeeee] dark:border-[#34383f] bg-[#326ce5] dark:bg-[#1e4db7] text-white flex items-center justify-between">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-white/80">
              <Sparkles className="w-3.5 h-3.5" /> AI Chapter Tutor
            </div>
            <div className="text-sm font-bold truncate">
              Ch {String(chapter.id).padStart(2, '0')}: {chapter.title}
            </div>
          </div>
          <div className="flex items-center gap-1">
            {messages.length > 0 && !streaming && (
              <button
                type="button"
                onClick={() => setMessages([])}
                className="p-1.5 rounded hover:bg-white/15"
                title="Xóa hội thoại"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
            <button type="button" onClick={onClose} className="p-1.5 rounded hover:bg-white/15">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {error && (
            <div className="p-2.5 rounded border border-[#f5c6c1] bg-[#fef5f4] text-xs text-[#dc2626]">
              {error}
            </div>
          )}

          {messages.length === 0 && !streaming && (
            <div className="space-y-2">
              <div className="text-xs text-[#7f8c8d] dark:text-[#9aa3ad]">
                Gia sư đã đọc nội dung Chương {chapter.id} và ghi chú cá nhân của bạn ({note.length} ký tự). Chọn nhanh:
              </div>
              {quickActions.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => handleSend(q)}
                  className="w-full text-left p-2.5 rounded border border-[#eeeeee] dark:border-[#34383f] hover:border-[#326ce5] text-xs text-[#212529] dark:text-white bg-[#fafafa] dark:bg-[#1e2125] cursor-pointer"
                >
                  {q}
                </button>
              ))}
            </div>
          )}

          {messages.map((m, idx) => (
            <div
              key={idx}
              className={`p-3 rounded border text-xs ${
                m.role === 'user'
                  ? 'bg-[#eef4ff] dark:bg-[#1e2d4d]/45 border-[#c6dafc] ml-6'
                  : 'bg-[#fafafa] dark:bg-[#1e2125] border-[#eeeeee] dark:border-[#34383f]'
              }`}
            >
              <MarkdownRenderer content={m.content} />
            </div>
          ))}

          {streaming && (
            <div className="p-3 rounded border bg-[#fafafa] dark:bg-[#1e2125] border-[#eeeeee] dark:border-[#34383f]">
              <MarkdownRenderer content={liveReply} streaming />
            </div>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend(input);
          }}
          className="p-3 border-t border-[#eeeeee] dark:border-[#34383f] bg-[#fafafa] dark:bg-[#1e2125] flex gap-2"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={streaming}
            placeholder="Hỏi thêm về chương này..."
            className="flex-1 h-9 px-3 rounded border border-[#dce1e6] dark:border-[#3a3f46] bg-white dark:bg-[#25282c] text-xs text-[#212529] dark:text-white focus:outline-none focus:border-[#326ce5]"
          />
          {streaming ? (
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
              className="h-9 px-3 rounded bg-[#326ce5] hover:bg-[#1e4db7] disabled:opacity-40 text-white text-xs font-bold inline-flex items-center gap-1"
            >
              <Send className="w-3.5 h-3.5" /> Gửi
            </button>
          )}
        </form>
      </aside>
    </div>
  );
};
