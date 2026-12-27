import React, { useEffect, useMemo, useState } from 'react';
import { Search, BookOpen, FlaskConical, Timer, GraduationCap, X } from 'lucide-react';
import { CHAPTERS } from '../../data/chapters';
import { LabId } from '../../types';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onSelectChapter: (id: number) => void;
  onSelectLab: (lab: LabId) => void;
  onOpenExam: () => void;
  onOpenFlashcards: () => void;
}

const LAB_ITEMS: { id: LabId; title: string; sub: string }[] = [
  { id: 'container-isolation', title: 'Lab 01: Namespaces, cgroups & OverlayFS', sub: 'Ch 2–5' },
  { id: 'pod-scheduler-qos', title: 'Lab 02: Pod Scheduler & QoS Eviction', sub: 'Ch 14 & 19' },
  { id: 'service-ingress-router', title: 'Lab 03: Ingress, Service & Readiness Probe', sub: 'Ch 8, 9, 13' },
  { id: 'kubectl-debugger', title: 'Lab 04: Kubectl Production Incident Debugger', sub: 'Ch 10' },
  { id: 'hpa-rolling-update', title: 'Lab 05: Rolling Update & HPA + PDB', sub: 'Ch 7 & 20' },
];

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  open,
  onClose,
  onSelectChapter,
  onSelectLab,
  onOpenExam,
  onOpenFlashcards,
}) => {
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!open) setQuery('');
  }, [open]);

  const q = query.trim().toLowerCase();

  const filteredChapters = useMemo(
    () =>
      CHAPTERS.filter(
        (c) =>
          !q ||
          c.title.toLowerCase().includes(q) ||
          c.vietnameseTitle.toLowerCase().includes(q) ||
          c.tags.some((t) => t.toLowerCase().includes(q)) ||
          String(c.id) === q
      ),
    [q]
  );

  const filteredLabs = useMemo(
    () => LAB_ITEMS.filter((l) => !q || l.title.toLowerCase().includes(q) || l.sub.toLowerCase().includes(q)),
    [q]
  );

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4">
      <div className="fixed inset-0 bg-black/45" onClick={onClose} />
      <div className="relative z-10 w-full max-w-xl rounded-lg border border-[#e5e5e5] dark:border-[#34383f] bg-white dark:bg-[#25282c] shadow-xl overflow-hidden">
        <div className="flex items-center gap-2.5 px-4 h-12 border-b border-[#eeeeee] dark:border-[#34383f]">
          <Search className="w-4 h-4 text-[#326ce5]" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm trong 20 chương, lệnh kubectl, cgroups, Ingress, Labs..."
            className="flex-1 bg-transparent text-sm text-[#212529] dark:text-white focus:outline-none"
          />
          <button type="button" onClick={onClose} className="p-1 text-[#999999] hover:text-[#212529]">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-2 space-y-3">
          {!q && (
            <div>
              <div className="px-2 py-1 font-mono text-[10px] font-bold uppercase text-[#999999]">
                Chế độ luyện tập
              </div>
              <button
                type="button"
                onClick={() => {
                  onOpenExam();
                  onClose();
                }}
                className="w-full px-3 py-2 rounded hover:bg-[#eef4ff] dark:hover:bg-[#1e2d4d]/40 flex items-center gap-2.5 text-sm text-[#212529] dark:text-white cursor-pointer"
              >
                <Timer className="w-4 h-4 text-[#326ce5]" /> Mock Scenario 45 phút (CKA &amp; Cloud)
              </button>
              <button
                type="button"
                onClick={() => {
                  onOpenFlashcards();
                  onClose();
                }}
                className="w-full px-3 py-2 rounded hover:bg-[#eef4ff] dark:hover:bg-[#1e2d4d]/40 flex items-center gap-2.5 text-sm text-[#212529] dark:text-white cursor-pointer"
              >
                <GraduationCap className="w-4 h-4 text-[#326ce5]" /> Flashcards &amp; Quiz ôn tập nhanh
              </button>
            </div>
          )}

          {filteredLabs.length > 0 && (
            <div>
              <div className="px-2 py-1 font-mono text-[10px] font-bold uppercase text-[#999999]">
                Phòng Lab tương tác
              </div>
              {filteredLabs.map((l) => (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => {
                    onSelectLab(l.id);
                    onClose();
                  }}
                  className="w-full px-3 py-2 rounded hover:bg-[#eef4ff] dark:hover:bg-[#1e2d4d]/40 flex items-center justify-between text-sm text-[#212529] dark:text-white cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2.5">
                    <FlaskConical className="w-4 h-4 text-[#326ce5]" /> {l.title}
                  </span>
                  <span className="font-mono text-xs text-[#999999]">{l.sub}</span>
                </button>
              ))}
            </div>
          )}

          <div>
            <div className="px-2 py-1 font-mono text-[10px] font-bold uppercase text-[#999999]">
              20 Chương sách ({filteredChapters.length})
            </div>
            {filteredChapters.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  onSelectChapter(c.id);
                  onClose();
                }}
                className="w-full px-3 py-2 rounded hover:bg-[#eef4ff] dark:hover:bg-[#1e2d4d]/40 flex items-center justify-between gap-2 text-left cursor-pointer"
              >
                <span className="inline-flex items-center gap-2.5 min-w-0">
                  <BookOpen className="w-4 h-4 text-[#326ce5] shrink-0" />
                  <span className="font-mono text-xs text-[#7f8c8d] w-5 shrink-0">
                    {String(c.id).padStart(2, '0')}
                  </span>
                  <span className="text-sm font-bold text-[#212529] dark:text-white truncate">
                    {c.title}
                  </span>
                </span>
                <span className="text-xs text-[#7f8c8d] truncate max-w-[180px] hidden sm:inline">
                  {c.vietnameseTitle}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
