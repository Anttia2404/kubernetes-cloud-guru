import React from 'react';
import {
  Search,
  X,
  LayoutGrid,
  FlaskConical,
  Timer,
  GraduationCap,
  Box,
  Ship,
  Gauge,
} from 'lucide-react';
import { CHAPTERS, PARTS, getChaptersByPart } from '../../data/chapters';
import { ChapterStatus } from '../../types';

export type MainView = 'dashboard' | 'chapter' | 'labs' | 'exam' | 'flashcards';

interface SidebarProps {
  activeView: MainView;
  activeChapterId: number;
  chapterStatus: Record<number, ChapterStatus>;
  bookmarks: number[];
  onSelectView: (view: MainView) => void;
  onSelectChapter: (chapterId: number) => void;
  onOpenCommandPalette: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const PART_META: Record<string, { label: string; icon: React.ComponentType<{ className?: string }> }> = {
  'part-1': { label: 'Phần 1 · Containers', icon: Box },
  'part-2': { label: 'Phần 2 · Kubernetes', icon: Ship },
  'part-3': { label: 'Phần 3 · Performant K8s', icon: Gauge },
};

/**
 * Custom Kubernetes & Cloud Guru geometric helm-wheel medallion
 */
export const BrandLogoMark: React.FC<{ className?: string }> = ({ className = 'w-9 h-9' }) => (
  <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
    <rect x="2" y="2" width="60" height="60" rx="14" fill="rgba(0,0,0,0.18)" stroke="rgba(255,255,255,0.35)" strokeWidth="2" />
    <polygon
      points="32,11 49,20 53,39 41,53 23,53 11,39 15,20"
      fill="none"
      stroke="#ffffff"
      strokeOpacity="0.45"
      strokeWidth="2"
    />
    <circle cx="32" cy="33" r="11" stroke="#ffffff" strokeWidth="2.8" />
    <circle cx="32" cy="33" r="4" fill="#ffffff" />
    <line x1="32" y1="14" x2="32" y2="22" stroke="#ffffff" strokeWidth="2.6" strokeLinecap="round" />
    <line x1="46" y1="23" x2="40" y2="27" stroke="#ffffff" strokeWidth="2.6" strokeLinecap="round" />
    <line x1="48" y1="39" x2="42" y2="36" stroke="#ffffff" strokeWidth="2.6" strokeLinecap="round" />
    <line x1="40" y1="49" x2="37" y2="43" stroke="#ffffff" strokeWidth="2.6" strokeLinecap="round" />
    <line x1="24" y1="49" x2="27" y2="43" stroke="#ffffff" strokeWidth="2.6" strokeLinecap="round" />
    <line x1="16" y1="39" x2="22" y2="36" stroke="#ffffff" strokeWidth="2.6" strokeLinecap="round" />
    <line x1="18" y1="23" x2="24" y2="27" stroke="#ffffff" strokeWidth="2.6" strokeLinecap="round" />
  </svg>
);

export const Sidebar: React.FC<SidebarProps> = ({
  activeView,
  activeChapterId,
  chapterStatus,
  bookmarks,
  onSelectView,
  onSelectChapter,
  onOpenCommandPalette,
  mobileOpen,
  onCloseMobile,
}) => {
  const masteredCount = CHAPTERS.filter((c) => chapterStatus[c.id] === 'mastered').length;
  const pct = Math.round((masteredCount / CHAPTERS.length) * 100);

  const navContent = (
    <div className="flex flex-col h-full w-[256px] shrink-0 bg-[#326ce5] dark:bg-[#1e4db7] text-white select-none">
      {/* Brand Header */}
      <div className="h-16 px-4 flex items-center justify-between border-b border-white/15">
        <button
          type="button"
          onClick={() => {
            onSelectView('dashboard');
            onCloseMobile();
          }}
          className="flex items-center gap-2.5 text-left group cursor-pointer"
        >
          <BrandLogoMark className="w-9 h-9 shrink-0 transition-transform duration-150 group-hover:scale-105" />
          <div className="min-w-0">
            <div className="text-[15px] font-bold tracking-wider uppercase leading-none text-white">
              KUBERNETES
            </div>
            <div className="flex items-center gap-1 mt-1 text-[10.5px] font-mono tracking-widest uppercase text-[#eef4ff]/85">
              <span>•</span>
              <span>CLOUD GURU</span>
              <span>•</span>
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden p-1 rounded text-white/80 hover:text-white hover:bg-white/10"
          aria-label="Đóng menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Command Search */}
      <div className="px-4 pt-3.5 pb-2">
        <button
          type="button"
          onClick={() => {
            onOpenCommandPalette();
            onCloseMobile();
          }}
          className="w-full h-8 px-2.5 rounded bg-black/15 hover:bg-black/25 flex items-center justify-between text-xs text-[#eef4ff]/90 transition-colors duration-150 cursor-pointer"
        >
          <span className="inline-flex items-center gap-2 truncate">
            <Search className="w-3.5 h-3.5 opacity-80 shrink-0" />
            <span>Tìm nhanh...</span>
          </span>
          <kbd className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-black/20 text-white/90">
            ⌘K
          </kbd>
        </button>
      </div>

      {/* Main Nav */}
      <div className="py-1.5 border-b border-white/15">
        {[
          { id: 'dashboard' as const, label: 'Catalog (20 Chương)', icon: LayoutGrid },
          { id: 'labs' as const, label: 'Phòng Lab K8s (5)', icon: FlaskConical },
          { id: 'exam' as const, label: 'Mock Scenario 45p', icon: Timer },
          { id: 'flashcards' as const, label: 'Flashcards & Quiz', icon: GraduationCap },
        ].map((item) => {
          const active = activeView === item.id;
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectView(item.id);
                onCloseMobile();
              }}
              className={`w-full px-4 py-2 text-left text-[14.5px] flex items-center justify-between transition-colors duration-150 cursor-pointer ${
                active
                  ? 'bg-black/20 text-white font-bold'
                  : 'text-white/95 hover:bg-white/10 font-normal'
              }`}
            >
              <span className="inline-flex items-center gap-2.5 min-w-0">
                <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-white' : 'text-white/80'}`} />
                <span className="truncate">{item.label}</span>
              </span>
              {active && <span className="font-mono text-sm shrink-0">→</span>}
            </button>
          );
        })}
      </div>

      {/* 3-Part 20-Chapter Tree */}
      <nav className="flex-1 overflow-y-auto py-3 space-y-4">
        {PARTS.map((part) => {
          const chapters = getChaptersByPart(part.id);
          const meta = PART_META[part.id];
          const PartIcon = meta?.icon ?? Box;
          return (
            <div key={part.id}>
              <div className="px-4 pb-1.5 text-[11px] font-bold uppercase tracking-wider text-white/80 flex items-center gap-2">
                <PartIcon className="w-3.5 h-3.5 text-white/75 shrink-0" />
                <span>{meta?.label ?? part.title}</span>
              </div>
              <div>
                {chapters.map((ch) => {
                  const active = activeView === 'chapter' && activeChapterId === ch.id;
                  const status = chapterStatus[ch.id] ?? 'not_started';
                  const isBookmarked = bookmarks.includes(ch.id);
                  const dotClass =
                    status === 'mastered'
                      ? 'bg-[#b8f28b]'
                      : status === 'in_progress'
                      ? 'bg-[#ffe082]'
                      : 'bg-white/25';

                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => {
                        onSelectChapter(ch.id);
                        onCloseMobile();
                      }}
                      className={`w-full pl-5 pr-4 py-1.5 text-left text-[14px] leading-snug flex items-center gap-2 transition-colors duration-150 cursor-pointer ${
                        active
                          ? 'bg-black/20 text-white font-bold'
                          : 'text-[#eef4ff] hover:bg-white/10 font-normal'
                      }`}
                    >
                      <span className="font-mono text-[11px] text-white/65 w-4 shrink-0 tabular-nums">
                        {String(ch.id).padStart(2, '0')}
                      </span>
                      <span className="truncate flex-1">{ch.title}</span>
                      {isBookmarked && (
                        <span className="text-[11px] text-[#ffe082] shrink-0" title="Bookmarked">
                          ★
                        </span>
                      )}
                      {active ? (
                        <span className="font-mono text-xs text-white shrink-0">→</span>
                      ) : (
                        <span
                          className={`w-1.5 h-1.5 rounded-full shrink-0 ${dotClass}`}
                          title={
                            status === 'mastered'
                              ? 'Đã nắm vững'
                              : status === 'in_progress'
                              ? 'Đang học'
                              : 'Chưa học'
                          }
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>

      {/* Bottom Progress Bar */}
      <div className="px-5 py-3.5 border-t border-white/15 bg-black/10">
        <div className="flex items-center justify-between text-[12px] text-white/90 mb-1.5 tabular-nums">
          <span>Tiến độ học</span>
          <span className="font-bold">
            {masteredCount}/{CHAPTERS.length} ({pct}%)
          </span>
        </div>
        <div className="h-1.5 w-full bg-black/25 rounded-full overflow-hidden">
          <div className="h-full bg-white transition-all duration-300" style={{ width: `${pct}%` }} />
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:flex h-screen sticky top-0">{navContent}</aside>
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/50" onClick={onCloseMobile} />
          <div className="relative z-10 h-full opacity-[0.98]">{navContent}</div>
        </div>
      )}
    </>
  );
};
