import React, { useRef } from 'react';
import {
  Menu,
  Sun,
  Moon,
  Download,
  Upload,
  Search,
  Sparkles,
} from 'lucide-react';
import { OllamaSettings } from '../../types';
import { OllamaConnectionState } from '../ai/AISettingsModal';
import { DEFAULT_GEMINI_MODEL } from '../../hooks/useAppStore';

interface TopbarProps {
  breadcrumb: string;
  theme: 'light' | 'dark';
  aiSettings: OllamaSettings;
  ollamaState: OllamaConnectionState;
  onToggleTheme: () => void;
  onOpenMobileMenu: () => void;
  onOpenCommandPalette: () => void;
  onOpenAISettings: () => void;
  onExportBackup: () => void;
  onImportBackup: (file: File) => void;
}

export const Topbar: React.FC<TopbarProps> = ({
  breadcrumb,
  theme,
  aiSettings,
  ollamaState,
  onToggleTheme,
  onOpenMobileMenu,
  onOpenCommandPalette,
  onOpenAISettings,
  onExportBackup,
  onImportBackup,
}) => {
  const fileRef = useRef<HTMLInputElement>(null);
  const hasGemini = Boolean(aiSettings.geminiApiKey?.trim());

  return (
    <header className="sticky top-0 z-30 h-14 px-4 sm:px-6 border-b border-[#ecf0f1] dark:border-[#2e3238] bg-white/95 dark:bg-[#1c1e21]/95 backdrop-blur-sm flex items-center justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden p-1.5 rounded hover:bg-[#f1f3f5] dark:hover:bg-[#2c3035] text-[#444444] dark:text-[#d8dce0]"
          aria-label="Mở menu"
        >
          <Menu className="w-5 h-5" />
        </button>
        <span className="font-mono text-[12px] text-[#7f8c8d] dark:text-[#9aa3ad] truncate">
          {breadcrumb}
        </span>
      </div>

      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        <button
          type="button"
          onClick={onOpenCommandPalette}
          className="hidden md:inline-flex items-center gap-2 h-8 px-2.5 rounded border border-[#e5e5e5] dark:border-[#34383f] text-xs text-[#7f8c8d] hover:border-[#326ce5] hover:text-[#212529] dark:hover:text-white cursor-pointer"
        >
          <Search className="w-3.5 h-3.5" />
          <span>Tìm chương / Lab</span>
          <kbd className="font-mono text-[10px] px-1 rounded bg-[#f1f3f5] dark:bg-[#2c3035]">⌘K</kbd>
        </button>

        <button
          type="button"
          onClick={onOpenAISettings}
          className="h-8 px-2.5 rounded border border-[#e5e5e5] dark:border-[#34383f] hover:border-[#326ce5] text-xs font-medium text-[#444444] dark:text-[#d8dce0] inline-flex items-center gap-1.5 cursor-pointer"
          title="Cài đặt AI (Gemini & Ollama)"
        >
          <span
            className={`w-2 h-2 rounded-full ${
              hasGemini
                ? 'bg-[#45670d] dark:bg-emerald-400'
                : ollamaState === 'online'
                ? 'bg-[#326ce5]'
                : 'bg-[#bdc3c7]'
            }`}
          />
          <Sparkles className="w-3.5 h-3.5 text-[#326ce5] hidden sm:block" />
          <span className="font-mono text-[11px] max-w-[115px] truncate">
            {hasGemini
              ? aiSettings.geminiModel || DEFAULT_GEMINI_MODEL
              : ollamaState === 'online'
              ? 'Ollama'
              : 'AI Settings'}
          </span>
        </button>

        <button
          type="button"
          onClick={onExportBackup}
          title="Export JSON Backup"
          className="p-1.5 rounded border border-[#e5e5e5] dark:border-[#34383f] hover:border-[#326ce5] text-[#666666] dark:text-[#adb5bd] cursor-pointer"
        >
          <Download className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          title="Import JSON Backup"
          className="p-1.5 rounded border border-[#e5e5e5] dark:border-[#34383f] hover:border-[#326ce5] text-[#666666] dark:text-[#adb5bd] cursor-pointer"
        >
          <Upload className="w-4 h-4" />
        </button>
        <input
          ref={fileRef}
          type="file"
          accept=".json"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) onImportBackup(f);
            e.target.value = '';
          }}
        />

        <button
          type="button"
          onClick={onToggleTheme}
          title={theme === 'light' ? 'Chuyển Dark Mode' : 'Chuyển Light Mode'}
          className="h-8 px-2.5 rounded border border-[#e5e5e5] dark:border-[#34383f] hover:border-[#326ce5] text-xs font-bold text-[#444444] dark:text-[#d8dce0] inline-flex items-center gap-1.5 cursor-pointer"
        >
          {theme === 'light' ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5 text-amber-400" />}
          <span className="hidden sm:inline">{theme === 'light' ? 'Dark' : 'Light'}</span>
        </button>
      </div>
    </header>
  );
};
