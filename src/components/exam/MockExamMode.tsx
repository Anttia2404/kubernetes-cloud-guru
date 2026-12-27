import React, { useEffect, useState } from 'react';
import { Play, Pause, RotateCcw, Shuffle, Lightbulb, Save, Trash2 } from 'lucide-react';
import { EXAM_PROMPTS } from '../../data/examPrompts';
import { OllamaSettings, SavedExamSession } from '../../types';
import { MermaidDiagram } from '../common/MermaidDiagram';
import { AIExamGrader } from '../ai/AIExamGrader';

interface MockExamModeProps {
  initialChapterId?: number;
  theme: 'light' | 'dark';
  sessions: SavedExamSession[];
  aiSettings: OllamaSettings;
  onUpdateAISettings: (patch: Partial<OllamaSettings>) => void;
  onSaveSession: (session: SavedExamSession) => void;
  onDeleteSession: (id: string) => void;
  onActiveChapterChange?: (chapterId: number) => void;
}

const TOTAL_SECONDS = 45 * 60;

export const MockExamMode: React.FC<MockExamModeProps> = ({
  initialChapterId,
  theme,
  sessions,
  aiSettings,
  onUpdateAISettings,
  onSaveSession,
  onDeleteSession,
  onActiveChapterChange,
}) => {
  const initialPrompt =
    EXAM_PROMPTS.find((p) => p.chapterId === initialChapterId) ?? EXAM_PROMPTS[0];

  const [selectedChapterId, setSelectedChapterId] = useState(initialPrompt.chapterId);
  const [secondsLeft, setSecondsLeft] = useState(TOTAL_SECONDS);
  const [running, setRunning] = useState(false);
  const [activePhase, setActivePhase] = useState<1 | 2 | 3 | 4>(1);
  const [showHints, setShowHints] = useState(false);

  const [step1Notes, setStep1Notes] = useState('');
  const [step2Notes, setStep2Notes] = useState('');
  const [step2Diagram, setStep2Diagram] = useState(initialPrompt.sampleMermaid);
  const [step3Notes, setStep3Notes] = useState('');
  const [step4Notes, setStep4Notes] = useState('');
  const [checkedStep1, setCheckedStep1] = useState<number[]>([]);
  const [checkedStep4, setCheckedStep4] = useState<number[]>([]);
  const [selfScore, setSelfScore] = useState<number>(8);
  const [selfReflection, setSelfReflection] = useState('');
  const [aiFeedback, setAiFeedback] = useState<string | undefined>(undefined);
  const [aiModel, setAiModel] = useState<string | undefined>(undefined);
  const [savedToast, setSavedToast] = useState(false);

  const prompt = EXAM_PROMPTS.find((p) => p.chapterId === selectedChapterId) ?? EXAM_PROMPTS[0];

  useEffect(() => {
    onActiveChapterChange?.(prompt.chapterId);
  }, [prompt.chapterId, onActiveChapterChange]);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [running]);

  const switchPrompt = (chId: number) => {
    const next = EXAM_PROMPTS.find((p) => p.chapterId === chId) ?? EXAM_PROMPTS[0];
    setSelectedChapterId(next.chapterId);
    setStep1Notes('');
    setStep2Notes('');
    setStep2Diagram(next.sampleMermaid);
    setStep3Notes('');
    setStep4Notes('');
    setCheckedStep1([]);
    setCheckedStep4([]);
    setAiFeedback(undefined);
    setSecondsLeft(TOTAL_SECONDS);
    setRunning(false);
    setActivePhase(1);
    setShowHints(false);
  };

  const pickRandom = () => {
    const others = EXAM_PROMPTS.filter((p) => p.chapterId !== selectedChapterId);
    const chosen = others[Math.floor(Math.random() * others.length)] ?? EXAM_PROMPTS[0];
    switchPrompt(chosen.chapterId);
  };

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  const handleSave = () => {
    const session: SavedExamSession = {
      id: `exam_${Date.now()}`,
      chapterId: prompt.chapterId,
      chapterTitle: prompt.title,
      createdAt: new Date().toISOString(),
      durationSecondsUsed: TOTAL_SECONDS - secondsLeft,
      step1Notes,
      step2Notes,
      step2Diagram,
      step3Notes,
      step4Notes,
      checkedStep1,
      checkedStep4,
      selfScore,
      selfReflection,
      aiFeedback,
      aiModel,
      aiGradedAt: aiFeedback ? new Date().toISOString() : undefined,
    };
    onSaveSession(session);
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2000);
  };

  const toggleIdx = (setList: React.Dispatch<React.SetStateAction<number[]>>, idx: number) => {
    setList((prev) => (prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]));
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-8 py-8 space-y-6">
      {/* Header + 45-min Countdown */}
      <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-[#ecf0f1] dark:border-[#2e3238]">
        <div>
          <div className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#326ce5] dark:text-[#7da9ff]">
            45-Minute Cloud &amp; CKA Scenario Interview
          </div>
          <h1 className="text-[28px] font-bold text-[#212529] dark:text-white tracking-tight">
            Chế độ Luyện tình huống 45 phút
          </h1>
        </div>

        <div className="flex items-center gap-2 rounded border border-[#e5e5e5] dark:border-[#34383f] bg-[#fafafa] dark:bg-[#25282c] px-3.5 py-2">
          <span className="font-mono text-2xl font-bold text-[#212529] dark:text-white tabular-nums">
            {mins}:{secs}
          </span>
          <button
            type="button"
            onClick={() => setRunning((r) => !r)}
            className="p-1.5 rounded bg-[#326ce5] hover:bg-[#1e4db7] text-white cursor-pointer"
            title={running ? 'Tạm dừng' : 'Bắt đầu đếm ngược'}
          >
            {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={() => {
              setRunning(false);
              setSecondsLeft(TOTAL_SECONDS);
            }}
            className="p-1.5 rounded border border-[#dce1e6] dark:border-[#3a3f46] text-[#666666] dark:text-[#adb5bd] cursor-pointer"
            title="Reset 45:00"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Scenario Selector */}
      <div className="rounded border border-[#e5e5e5] dark:border-[#34383f] bg-white dark:bg-[#25282c] p-4 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={selectedChapterId}
            onChange={(e) => switchPrompt(Number(e.target.value))}
            className="flex-1 min-w-[240px] h-9 px-3 rounded border border-[#dce1e6] dark:border-[#3a3f46] bg-[#fafafa] dark:bg-[#1e2125] text-sm font-bold text-[#212529] dark:text-white"
          >
            {EXAM_PROMPTS.map((p) => (
              <option key={p.chapterId} value={p.chapterId}>
                Ch {String(p.chapterId).padStart(2, '0')} — {p.title}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={pickRandom}
            className="h-9 px-3 rounded border border-[#dce1e6] dark:border-[#3a3f46] hover:border-[#326ce5] text-xs font-bold text-[#444444] dark:text-[#d8dce0] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Shuffle className="w-3.5 h-3.5" /> Chọn ngẫu nhiên
          </button>
          <button
            type="button"
            onClick={() => setShowHints((h) => !h)}
            className={`h-9 px-3 rounded text-xs font-bold inline-flex items-center gap-1.5 border cursor-pointer ${
              showHints
                ? 'bg-[#fef9e7] border-[#d97706] text-[#b45309]'
                : 'border-[#dce1e6] dark:border-[#3a3f46] text-[#444444] dark:text-[#d8dce0]'
            }`}
          >
            <Lightbulb className="w-3.5 h-3.5" /> {showHints ? 'Ẩn gợi ý từ sách' : 'Hiện gợi ý từ sách'}
          </button>
        </div>

        <blockquote className="rg-blockquote text-[15px]">{prompt.promptStatement}</blockquote>
      </div>

      {/* 4 Phase Tabs */}
      <div className="flex flex-wrap gap-1 border-b border-[#e5e5e5] dark:border-[#34383f]">
        {(
          [
            { id: 1, label: 'Step 1 · Triage & Scope (3–10p)' },
            { id: 2, label: 'Step 2 · Kiến trúc & Sơ đồ (10–15p)' },
            { id: 3, label: 'Step 3 · Deep Dive (10–25p)' },
            { id: 4, label: 'Step 4 · Resiliency & Wrap-up (3–5p)' },
          ] as const
        ).map((ph) => (
          <button
            key={ph.id}
            type="button"
            onClick={() => setActivePhase(ph.id)}
            className={`px-3.5 py-2.5 text-xs font-bold border-b-2 -mb-px cursor-pointer ${
              activePhase === ph.id
                ? 'border-[#326ce5] text-[#326ce5] dark:text-[#7da9ff]'
                : 'border-transparent text-[#7f8c8d] hover:text-[#212529] dark:hover:text-white'
            }`}
          >
            {ph.label}
          </button>
        ))}
      </div>

      {/* Active Phase Workspace */}
      <div className="rounded border border-[#e5e5e5] dark:border-[#34383f] bg-white dark:bg-[#25282c] p-5 space-y-4">
        {activePhase === 1 && (
          <>
            <div className="space-y-2">
              <div className="text-xs font-mono font-bold uppercase text-[#326ce5]">
                Checklist câu hỏi cần xác nhận với Interviewer
              </div>
              {prompt.step1Checklist.map((item, idx) => (
                <label key={idx} className="flex items-start gap-2.5 text-sm text-[#444444] dark:text-[#ced4da] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={checkedStep1.includes(idx)}
                    onChange={() => toggleIdx(setCheckedStep1, idx)}
                    className="mt-1 accent-[#326ce5]"
                  />
                  <span>{item}</span>
                </label>
              ))}
            </div>
            {showHints && (
              <div className="p-3 rounded bg-[#fef9e7] dark:bg-[#352e21] border-l-[3px] border-[#d97706] text-xs space-y-1">
                {prompt.step1Hints.map((h, i) => <div key={i}>• {h}</div>)}
              </div>
            )}
            <textarea
              rows={6}
              value={step1Notes}
              onChange={(e) => setStep1Notes(e.target.value)}
              placeholder="Ghi lại giả định SLA, traffic, môi trường Cloud/On-prem và phạm vi bạn chốt..."
              className="w-full p-3 rounded border border-[#dce1e6] dark:border-[#3a3f46] bg-[#fafafa] dark:bg-[#1e2125] font-mono text-xs text-[#212529] dark:text-white"
            />
          </>
        )}

        {activePhase === 2 && (
          <>
            <p className="text-sm text-[#444444] dark:text-[#ced4da]">{prompt.step2Prompt}</p>
            {showHints && (
              <div className="p-3 rounded bg-[#fef9e7] dark:bg-[#352e21] border-l-[3px] border-[#d97706] text-xs space-y-1">
                {prompt.step2Hints.map((h, i) => <div key={i}>• {h}</div>)}
              </div>
            )}
            <textarea
              rows={5}
              value={step2Notes}
              onChange={(e) => setStep2Notes(e.target.value)}
              placeholder="Viết lệnh kubectl, YAML manifest rút gọn và luồng kiến trúc chính..."
              className="w-full p-3 rounded border border-[#dce1e6] dark:border-[#3a3f46] bg-[#fafafa] dark:bg-[#1e2125] font-mono text-xs text-[#212529] dark:text-white"
            />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div>
                <div className="text-xs font-mono font-bold uppercase text-[#7f8c8d] mb-1.5">
                  Sơ đồ nháp (Mermaid.js)
                </div>
                <textarea
                  rows={8}
                  value={step2Diagram}
                  onChange={(e) => setStep2Diagram(e.target.value)}
                  className="w-full p-3 rounded border border-[#dce1e6] dark:border-[#3a3f46] bg-[#fafafa] dark:bg-[#1e2125] font-mono text-xs text-[#212529] dark:text-white"
                />
              </div>
              <MermaidDiagram chart={step2Diagram} title="Preview kiến trúc của bạn" theme={theme} minHeight={210} />
            </div>
          </>
        )}

        {activePhase === 3 && (
          <>
            <div className="space-y-1.5">
              <div className="text-xs font-mono font-bold uppercase text-[#326ce5]">
                Trọng tâm Deep Dive cần phân tích sâu
              </div>
              <ul className="list-disc pl-5 text-sm text-[#444444] dark:text-[#ced4da] space-y-1">
                {prompt.step3FocusAreas.map((f, i) => <li key={i}>{f}</li>)}
              </ul>
            </div>
            {showHints && (
              <div className="p-3 rounded bg-[#fef9e7] dark:bg-[#352e21] border-l-[3px] border-[#d97706] text-xs space-y-1">
                {prompt.step3Hints.map((h, i) => <div key={i}>• {h}</div>)}
              </div>
            )}
            <textarea
              rows={7}
              value={step3Notes}
              onChange={(e) => setStep3Notes(e.target.value)}
              placeholder="Phân tích trade-offs, nút thắt cổ chai, race condition và cơ chế bảo mật..."
              className="w-full p-3 rounded border border-[#dce1e6] dark:border-[#3a3f46] bg-[#fafafa] dark:bg-[#1e2125] font-mono text-xs text-[#212529] dark:text-white"
            />
          </>
        )}

        {activePhase === 4 && (
          <>
            <div className="space-y-2">
              <div className="text-xs font-mono font-bold uppercase text-[#326ce5]">
                Checklist Wrap-Up (Monitoring, Failure Modes, Security)
              </div>
              {prompt.step4Checklist.map((item, idx) => (
                <label key={idx} className="flex items-start gap-2.5 text-sm text-[#444444] dark:text-[#ced4da] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={checkedStep4.includes(idx)}
                    onChange={() => toggleIdx(setCheckedStep4, idx)}
                    className="mt-1 accent-[#326ce5]"
                  />
                  <span>{item}</span>
                </label>
              ))}
            </div>
            {showHints && (
              <div className="p-3 rounded bg-[#fef9e7] dark:bg-[#352e21] border-l-[3px] border-[#d97706] text-xs space-y-1">
                {prompt.step4Hints.map((h, i) => <div key={i}>• {h}</div>)}
              </div>
            )}
            <textarea
              rows={5}
              value={step4Notes}
              onChange={(e) => setStep4Notes(e.target.value)}
              placeholder="Tóm tắt metrics cảnh báo, runbook rollback và điểm cần cải thiện tiếp..."
              className="w-full p-3 rounded border border-[#dce1e6] dark:border-[#3a3f46] bg-[#fafafa] dark:bg-[#1e2125] font-mono text-xs text-[#212529] dark:text-white"
            />

            <div className="pt-3 border-t border-[#eeeeee] dark:border-[#34383f] flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3 text-xs">
                <label className="font-bold text-[#212529] dark:text-white">
                  Tự chấm điểm (1–10):
                  <input
                    type="number"
                    min={1}
                    max={10}
                    value={selfScore}
                    onChange={(e) => setSelfScore(Number(e.target.value))}
                    className="ml-2 w-16 px-2 py-1 rounded border border-[#dce1e6] dark:border-[#3a3f46] bg-white dark:bg-[#1e2125] font-mono"
                  />
                </label>
                <input
                  value={selfReflection}
                  onChange={(e) => setSelfReflection(e.target.value)}
                  placeholder="Rút kinh nghiệm ngắn..."
                  className="px-3 py-1 rounded border border-[#dce1e6] dark:border-[#3a3f46] bg-white dark:bg-[#1e2125] text-xs w-60"
                />
              </div>
              <button
                type="button"
                onClick={handleSave}
                className="px-4 py-2 rounded bg-[#326ce5] hover:bg-[#1e4db7] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" /> {savedToast ? 'Đã lưu bài làm!' : 'Lưu bài làm'}
              </button>
            </div>
          </>
        )}
      </div>

      {/* AI Exam Grader */}
      <AIExamGrader
        prompt={prompt}
        step1Notes={step1Notes}
        step2Notes={step2Notes}
        step2Diagram={step2Diagram}
        step3Notes={step3Notes}
        step4Notes={step4Notes}
        aiSettings={aiSettings}
        onUpdateAISettings={onUpdateAISettings}
        existingFeedback={aiFeedback}
        onSaveFeedback={(fb, mdl) => {
          setAiFeedback(fb);
          setAiModel(mdl);
        }}
      />

      {/* Saved Sessions History */}
      {sessions.length > 0 && (
        <section className="rounded border border-[#e5e5e5] dark:border-[#34383f] bg-white dark:bg-[#25282c] p-4 space-y-3">
          <div className="font-mono text-xs font-bold uppercase text-[#7f8c8d]">
            Lịch sử bài Mock đã lưu ({sessions.length})
          </div>
          <div className="divide-y divide-[#eeeeee] dark:divide-[#34383f]">
            {sessions.map((s) => (
              <div key={s.id} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                <div>
                  <div className="font-bold text-[#212529] dark:text-white">
                    Ch {String(s.chapterId).padStart(2, '0')} · {s.chapterTitle}
                  </div>
                  <div className="text-[#7f8c8d] font-mono">
                    {new Date(s.createdAt).toLocaleString('vi-VN')} · Tự chấm: {s.selfScore ?? '—'}/10{' '}
                    {s.aiFeedback ? '· Đã có AI chấm' : ''}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onDeleteSession(s.id)}
                  className="p-1.5 text-[#999999] hover:text-[#e74c3c] cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
