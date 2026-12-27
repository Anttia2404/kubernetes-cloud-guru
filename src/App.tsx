import { useEffect, useState } from 'react';
import { CHAPTERS, getChapterById } from './data/chapters';
import { FLASHCARDS } from './data/flashcards';
import { useAppStore } from './hooks/useAppStore';
import { LabId, StudyContextSnapshot } from './types';
import { MainView, Sidebar } from './components/layout/Sidebar';
import { Topbar } from './components/layout/Topbar';
import { CommandPalette } from './components/layout/CommandPalette';
import { DashboardView } from './components/dashboard/DashboardView';
import { ChapterReader } from './components/reader/ChapterReader';
import { LabsHub } from './components/labs/LabsHub';
import { MockExamMode } from './components/exam/MockExamMode';
import { FlashcardsView } from './components/review/FlashcardsView';
import { AISettingsModal, OllamaConnectionState } from './components/ai/AISettingsModal';
import { StudyChatbotWidget } from './components/ai/StudyChatbotWidget';
import { checkOllamaAndFetchModels, pickRecommendedModel } from './services/ollama';

export default function App() {
  const {
    state,
    setChapterStatus,
    setChapterNote,
    toggleBookmark,
    setFlashcardStatus,
    addQuizResult,
    saveExamSession,
    deleteExamSession,
    toggleTheme,
    updateAISettings,
    addAIProgressReport,
    deleteAIProgressReport,
    exportBackup,
    importBackup,
  } = useAppStore();

  const [activeView, setActiveView] = useState<MainView>('dashboard');
  const [activeChapterId, setActiveChapterId] = useState<number>(1);
  const [activeLab, setActiveLab] = useState<LabId>('container-isolation');
  const [examInitialChapter, setExamInitialChapter] = useState<number | undefined>(10);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [aiSettingsOpen, setAiSettingsOpen] = useState(false);
  const [ollamaState, setOllamaState] = useState<OllamaConnectionState>('idle');
  const [ollamaError, setOllamaError] = useState<string | null>(null);
  const [importNotice, setImportNotice] = useState<string | null>(null);

  // Silent background check for Ollama fallback on mount
  useEffect(() => {
    let cancelled = false;
    (async () => {
      setOllamaState('checking');
      const res = await checkOllamaAndFetchModels(state.aiSettings);
      if (cancelled) return;
      if (res.ok) {
        const names = res.models.map((m) => m.name);
        const picked = pickRecommendedModel(names, state.aiSettings.selectedModel);
        updateAISettings({ availableModels: names, selectedModel: picked });
        setOllamaState('online');
        setOllamaError(null);
      } else {
        setOllamaState('offline');
        setOllamaError(res.error ?? null);
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Global keyboard shortcuts: Cmd/Ctrl+K and Left/Right arrows in Chapter Reader
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((v) => !v);
        return;
      }
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (activeView === 'chapter') {
        if (e.key === 'ArrowLeft' && activeChapterId > 1) {
          setActiveChapterId((id) => id - 1);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        } else if (e.key === 'ArrowRight' && activeChapterId < CHAPTERS.length) {
          setActiveChapterId((id) => id + 1);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeView, activeChapterId]);

  const handleOpenChapter = (chapterId: number) => {
    setActiveChapterId(chapterId);
    setActiveView('chapter');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenLab = (labId: LabId) => {
    setActiveLab(labId);
    setActiveView('labs');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenExam = (chapterId?: number) => {
    if (chapterId) setExamInitialChapter(chapterId);
    setActiveView('exam');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleExportBackup = () => {
    const json = exportBackup();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kubernetes-cloud-guru-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportBackup = async (file: File) => {
    const text = await file.text();
    const res = importBackup(text);
    setImportNotice(res.ok ? 'Đã khôi phục dữ liệu từ file JSON!' : (res.error ?? 'Lỗi import JSON'));
    setTimeout(() => setImportNotice(null), 3500);
  };

  const activeChapter = getChapterById(activeChapterId) ?? CHAPTERS[0];

  const breadcrumb =
    activeView === 'dashboard'
      ? 'Kubernetes & Cloud Guru / Catalog (20 Chapters)'
      : activeView === 'chapter'
      ? `Part ${activeChapter.partId.replace('part-', '0')} / Ch ${String(activeChapter.id).padStart(2, '0')} · ${activeChapter.title}`
      : activeView === 'labs'
      ? 'Kubernetes & Cloud Guru / Interactive K8s Labs'
      : activeView === 'exam'
      ? 'Kubernetes & Cloud Guru / 45-Minute Mock Scenario'
      : 'Kubernetes & Cloud Guru / Flashcards & Quiz';

  const studyContext: StudyContextSnapshot = {
    view: activeView,
    chapterId: activeView === 'chapter' ? activeChapter.id : undefined,
    labId: activeView === 'labs' ? activeLab : undefined,
    examChapterId: activeView === 'exam' ? examInitialChapter : undefined,
    note: activeView === 'chapter' ? state.notes[activeChapter.id] ?? '' : undefined,
    chapterStatus: activeView === 'chapter' ? state.chapterStatus[activeChapter.id] ?? 'not_started' : undefined,
    masteredCount: CHAPTERS.filter((c) => state.chapterStatus[c.id] === 'mastered').length,
    inProgressCount: CHAPTERS.filter((c) => state.chapterStatus[c.id] === 'in_progress').length,
    weakFlashcardsCount: FLASHCARDS.filter((c) => (state.flashcardStatus[c.id] ?? 'new') !== 'known').length,
  };

  return (
    <div className="min-h-screen flex bg-white dark:bg-[#1c1e21] text-[#444444] dark:text-[#d8dce0]">
      <Sidebar
        activeView={activeView}
        activeChapterId={activeChapterId}
        chapterStatus={state.chapterStatus}
        bookmarks={state.bookmarks}
        onSelectView={(v) => {
          setActiveView(v);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onSelectChapter={handleOpenChapter}
        onOpenCommandPalette={() => setCmdOpen(true)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <Topbar
          breadcrumb={breadcrumb}
          theme={state.theme}
          aiSettings={state.aiSettings}
          ollamaState={ollamaState}
          onToggleTheme={toggleTheme}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onOpenCommandPalette={() => setCmdOpen(true)}
          onOpenAISettings={() => setAiSettingsOpen(true)}
          onExportBackup={handleExportBackup}
          onImportBackup={handleImportBackup}
        />

        {importNotice && (
          <div className="px-6 py-2 bg-[#eef4ff] dark:bg-[#1e2d4d] border-b border-[#c6dafc] text-xs font-bold text-[#326ce5] dark:text-[#dbeafe]">
            {importNotice}
          </div>
        )}

        <main className="flex-1 min-w-0">
          {activeView === 'dashboard' && (
            <DashboardView
              chapterStatus={state.chapterStatus}
              bookmarks={state.bookmarks}
              flashcardStatus={state.flashcardStatus}
              examSessions={state.examSessions}
              quizHistory={state.quizHistory}
              lastStudiedAt={state.lastStudiedAt}
              aiSettings={state.aiSettings}
              ollamaState={ollamaState}
              aiProgressReports={state.aiProgressReports}
              onSaveProgressReport={addAIProgressReport}
              onDeleteProgressReport={deleteAIProgressReport}
              onUpdateAISettings={updateAISettings}
              onOpenAISettings={() => setAiSettingsOpen(true)}
              onOpenChapter={handleOpenChapter}
              onOpenLab={handleOpenLab}
              onOpenExam={handleOpenExam}
              onOpenFlashcards={() => setActiveView('flashcards')}
            />
          )}

          {activeView === 'chapter' && (
            <ChapterReader
              chapter={activeChapter}
              status={state.chapterStatus[activeChapter.id] ?? 'not_started'}
              note={state.notes[activeChapter.id] ?? ''}
              isBookmarked={state.bookmarks.includes(activeChapter.id)}
              theme={state.theme}
              aiSettings={state.aiSettings}
              onUpdateStatus={(st) => setChapterStatus(activeChapter.id, st)}
              onUpdateNote={(n) => setChapterNote(activeChapter.id, n)}
              onToggleBookmark={() => toggleBookmark(activeChapter.id)}
              onSelectChapter={handleOpenChapter}
              onOpenLab={handleOpenLab}
              onOpenExam={handleOpenExam}
              onUpdateAISettings={updateAISettings}
            />
          )}

          {activeView === 'labs' && (
            <LabsHub activeLab={activeLab} onSelectLab={setActiveLab} />
          )}

          {activeView === 'exam' && (
            <MockExamMode
              initialChapterId={examInitialChapter}
              theme={state.theme}
              sessions={state.examSessions}
              aiSettings={state.aiSettings}
              onUpdateAISettings={updateAISettings}
              onSaveSession={saveExamSession}
              onDeleteSession={deleteExamSession}
              onActiveChapterChange={setExamInitialChapter}
            />
          )}

          {activeView === 'flashcards' && (
            <FlashcardsView
              flashcardStatus={state.flashcardStatus}
              onUpdateFlashcardStatus={setFlashcardStatus}
              onRecordQuizResult={addQuizResult}
            />
          )}
        </main>
      </div>

      <CommandPalette
        open={cmdOpen}
        onClose={() => setCmdOpen(false)}
        onSelectChapter={handleOpenChapter}
        onSelectLab={handleOpenLab}
        onOpenExam={() => handleOpenExam(10)}
        onOpenFlashcards={() => setActiveView('flashcards')}
      />

      <AISettingsModal
        open={aiSettingsOpen}
        onClose={() => setAiSettingsOpen(false)}
        settings={state.aiSettings}
        connectionState={ollamaState}
        connectionError={ollamaError}
        onUpdateSettings={updateAISettings}
        onConnectionResult={(st, err) => {
          setOllamaState(st);
          setOllamaError(err);
        }}
      />

      <StudyChatbotWidget
        studyContext={studyContext}
        aiSettings={state.aiSettings}
        onUpdateAISettings={updateAISettings}
        onOpenAISettings={() => setAiSettingsOpen(true)}
      />
    </div>
  );
}
