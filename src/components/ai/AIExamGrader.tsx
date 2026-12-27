import React, { useRef, useState } from 'react';
import { Sparkles, Square, Send } from 'lucide-react';
import { ChatMessage, MockScenarioPrompt, OllamaSettings } from '../../types';
import { streamSmartAIChat } from '../../services/aiRouter';
import { VIETNAMESE_CLOUD_COACH_SUFFIX } from '../../services/ollama';
import { MarkdownRenderer } from '../common/MarkdownRenderer';

interface AIExamGraderProps {
  prompt: MockScenarioPrompt;
  step1Notes: string;
  step2Notes: string;
  step2Diagram: string;
  step3Notes: string;
  step4Notes: string;
  aiSettings: OllamaSettings;
  onUpdateAISettings: (patch: Partial<OllamaSettings>) => void;
  onSaveFeedback: (feedback: string, model: string) => void;
  existingFeedback?: string;
}

export const AIExamGrader: React.FC<AIExamGraderProps> = ({
  prompt,
  step1Notes,
  step2Notes,
  step2Diagram,
  step3Notes,
  step4Notes,
  aiSettings,
  onUpdateAISettings,
  onSaveFeedback,
  existingFeedback,
}) => {
  const [feedback, setFeedback] = useState(existingFeedback ?? '');
  const [streaming, setStreaming] = useState(false);
  const [followUps, setFollowUps] = useState<{ role: 'user' | 'assistant'; content: string }[]>([]);
  const [followInput, setFollowInput] = useState('');
  const [liveFollow, setLiveFollow] = useState('');
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const handleGrade = async () => {
    setError(null);
    const controller = new AbortController();
    abortRef.current = controller;
    setStreaming(true);
    setFeedback('');

    const systemPrompt = `Bạn là Principal Kubernetes & Cloud Architect đang chấm bài Mock Interview / CKA Scenario 45 phút theo khung 4 bước.
Hãy chấm bài làm của ứng viên và trả về Markdown rõ ràng gồm:
## 1. Điểm từng bước (thang 10)
- Step 1 (Triage & Scope): X/10
- Step 2 (Kiến trúc & YAML/Commands): X/10
- Step 3 (Deep Dive & Trade-offs): X/10
- Step 4 (Production Resiliency & Wrap-up): X/10
## 2. Red Flags cần sửa
## 3. 3 Câu hỏi vặn (Follow-up Questions)
${VIETNAMESE_CLOUD_COACH_SUFFIX}`;

    const userWork = `Đề bài: ${prompt.title}\n${prompt.promptStatement}\n\n--- BÀI LÀM CỦA ỨNG VIÊN ---\n[Step 1]: ${step1Notes || '(Bỏ trống)'}\n[Step 2]: ${step2Notes || '(Bỏ trống)'}\n[Sơ đồ Mermaid]:\n${step2Diagram}\n[Step 3]: ${step3Notes || '(Bỏ trống)'}\n[Step 4]: ${step4Notes || '(Bỏ trống)'}`;

    try {
      const res = await streamSmartAIChat({
        settings: aiSettings,
        signal: controller.signal,
        onChunk: (full) => setFeedback(full),
        onSettingsPatch: onUpdateAISettings,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userWork },
        ],
      });
      if (res.text.trim()) {
        onSaveFeedback(res.text, `${res.provider}:${res.model}`);
      }
    } catch (err) {
      if (!(err instanceof DOMException && err.name === 'AbortError')) {
        setError(err instanceof Error ? err.message : 'Lỗi chấm bài AI.');
      }
    } finally {
      setStreaming(false);
      abortRef.current = null;
    }
  };

  const handleFollowUp = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = followInput.trim();
    if (!q || streaming) return;
    setFollowInput('');
    const next = [...followUps, { role: 'user' as const, content: q }];
    setFollowUps(next);
    setStreaming(true);
    setLiveFollow('');
    const controller = new AbortController();
    abortRef.current = controller;

    const apiMsgs: ChatMessage[] = [
      {
        role: 'system',
        content: `Bạn là Principal Cloud Interviewer đang hỏi vặn ứng viên về bài "${prompt.title}". Nhận xét trực diện câu trả lời follow-up của ứng viên.\n${VIETNAMESE_CLOUD_COACH_SUFFIX}`,
      },
      { role: 'assistant', content: feedback },
      ...next,
    ];

    try {
      const res = await streamSmartAIChat({
        settings: aiSettings,
        signal: controller.signal,
        onChunk: (full) => setLiveFollow(full),
        onSettingsPatch: onUpdateAISettings,
        messages: apiMsgs,
      });
      if (res.text.trim()) {
        setFollowUps([...next, { role: 'assistant', content: res.text }]);
      }
    } catch (err) {
      if (!(err instanceof DOMException && err.name === 'AbortError')) {
        setError(err instanceof Error ? err.message : 'Lỗi AI.');
      }
    } finally {
      setStreaming(false);
      setLiveFollow('');
      abortRef.current = null;
    }
  };

  return (
    <div className="rounded border border-[#e5e5e5] dark:border-[#34383f] bg-white dark:bg-[#25282c] overflow-hidden">
      <div className="px-4 py-3 border-b border-[#eeeeee] dark:border-[#34383f] bg-[#f8f9fa] dark:bg-[#1e2125] flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="font-mono text-[10px] font-bold uppercase text-[#326ce5] dark:text-[#7da9ff]">
            AI Cloud Interviewer &amp; Grader
          </div>
          <div className="text-sm font-bold text-[#212529] dark:text-white">
            Chấm điểm bài làm theo tiêu chuẩn SRE / CKA
          </div>
        </div>
        {streaming ? (
          <button
            type="button"
            onClick={() => abortRef.current?.abort()}
            className="px-3 py-1.5 rounded bg-[#212529] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Square className="w-3 h-3 fill-current" /> Dừng
          </button>
        ) : (
          <button
            type="button"
            onClick={handleGrade}
            className="px-3.5 py-1.5 rounded bg-[#326ce5] hover:bg-[#1e4db7] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" /> Nhờ AI chấm bài
          </button>
        )}
      </div>

      <div className="p-4 space-y-4">
        {error && (
          <div className="p-2.5 rounded border border-[#f5c6c1] bg-[#fef5f4] text-xs text-[#dc2626]">
            {error}
          </div>
        )}

        {feedback ? (
          <MarkdownRenderer content={feedback} streaming={streaming && !liveFollow} />
        ) : (
          <p className="text-xs text-[#7f8c8d] dark:text-[#9aa3ad]">
            Sau khi hoàn thành ghi chú 4 bước ở trên, bấm <strong>&ldquo;Nhờ AI chấm bài&rdquo;</strong> để nhận điểm chi tiết, Red Flags và 3 câu hỏi vặn thực chiến.
          </p>
        )}

        {feedback && (
          <div className="pt-3 border-t border-[#eeeeee] dark:border-[#34383f] space-y-3">
            {followUps.map((m, i) => (
              <div
                key={i}
                className={`p-3 rounded border text-xs ${
                  m.role === 'user'
                    ? 'bg-[#eef4ff] dark:bg-[#1e2d4d]/40 border-[#c6dafc] ml-8'
                    : 'bg-[#fafafa] dark:bg-[#1e2125] border-[#eeeeee] dark:border-[#34383f]'
                }`}
              >
                <div className="font-mono text-[10px] font-bold uppercase text-[#7f8c8d] mb-1">
                  {m.role === 'user' ? 'Câu trả lời của bạn' : 'AI Interviewer'}
                </div>
                <MarkdownRenderer content={m.content} />
              </div>
            ))}
            {liveFollow && (
              <div className="p-3 rounded border bg-[#fafafa] dark:bg-[#1e2125] border-[#eeeeee] dark:border-[#34383f]">
                <MarkdownRenderer content={liveFollow} streaming />
              </div>
            )}

            <form onSubmit={handleFollowUp} className="flex gap-2">
              <input
                value={followInput}
                onChange={(e) => setFollowInput(e.target.value)}
                disabled={streaming}
                placeholder="Trả lời câu hỏi vặn của AI Interviewer tại đây..."
                className="flex-1 h-9 px-3 rounded border border-[#dce1e6] dark:border-[#3a3f46] bg-white dark:bg-[#1e2125] text-xs text-[#212529] dark:text-white focus:outline-none focus:border-[#326ce5]"
              />
              <button
                type="submit"
                disabled={streaming || !followInput.trim()}
                className="h-9 px-3.5 rounded bg-[#326ce5] hover:bg-[#1e4db7] disabled:opacity-40 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" /> Trả lời
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
