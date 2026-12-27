import React, { useState } from 'react';
import { X, RefreshCw, Check, Server } from 'lucide-react';
import { OllamaSettings } from '../../types';
import { checkOllamaAndFetchModels, pickRecommendedModel } from '../../services/ollama';
import { DEFAULT_OLLAMA_BASE_URL } from '../../hooks/useAppStore';

export type OllamaConnectionState = 'idle' | 'checking' | 'online' | 'offline';

interface AISettingsModalProps {
  open: boolean;
  onClose: () => void;
  settings: OllamaSettings;
  connectionState: OllamaConnectionState;
  connectionError: string | null;
  onUpdateSettings: (patch: Partial<OllamaSettings>) => void;
  onConnectionResult: (state: OllamaConnectionState, error: string | null) => void;
}

export const AISettingsModal: React.FC<AISettingsModalProps> = ({
  open, onClose, settings, connectionState, connectionError, onUpdateSettings, onConnectionResult,
}) => {
  const [testingOllama, setTestingOllama] = useState(false);

  if (!open) return null;

  const handleTestAndLoadOllama = async () => {
    setTestingOllama(true);
    onConnectionResult('checking', null);
    const res = await checkOllamaAndFetchModels(settings);
    setTestingOllama(false);
    if (res.ok) {
      const names = res.models.map((m) => m.name);
      onUpdateSettings({ availableModels: names, selectedModel: pickRecommendedModel(names, settings.selectedModel) });
      onConnectionResult('online', null);
    } else {
      onConnectionResult('offline', res.error ?? 'Không thể kết nối Ollama.');
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-[#212529]/45 dark:bg-[#191b1f]/75" onClick={onClose} />
      <div className="relative z-10 w-full max-w-lg max-h-[90vh] flex flex-col rounded-lg border border-[#eeeeee] dark:border-[#34383f] bg-white dark:bg-[#1e2125] shadow-md overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#eeeeee] dark:border-[#34383f] bg-[#fafafa] dark:bg-[#25282c] flex items-center justify-between shrink-0">
          <div>
            <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#326ce5] dark:text-[#7da9ff]">
              Personal Ollama API Server
            </div>
            <h3 className="text-base font-bold text-[#212529] dark:text-white">Cài đặt AI (Ollama API)</h3>
          </div>
          <button type="button" onClick={onClose} className="p-1 rounded-md text-[#7f8c8d] hover:text-[#212529] dark:hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-4">
          <div className={`px-3.5 py-2.5 rounded border text-xs flex items-start gap-2.5 ${connectionState === 'online' ? 'bg-[#eef7ee] dark:bg-[#233126] border-[#45670d]/40 text-[#45670d] dark:text-emerald-300' : connectionState === 'offline' ? 'bg-[#fef5f4] dark:bg-[#3a2424] border-[#e74c3c]/40 text-[#aa0000] dark:text-red-300' : 'bg-[#fafafa] dark:bg-[#25282c] border-[#eeeeee] dark:border-[#34383f]'}`}>
            <span className={`w-2 h-2 rounded-full mt-1 shrink-0 ${connectionState === 'online' ? 'bg-[#45670d] dark:bg-emerald-400' : connectionState === 'offline' ? 'bg-[#e74c3c]' : 'bg-[#bdc3c7]'}`} />
            <div className="space-y-0.5 min-w-0">
              <div className="font-bold">
                {connectionState === 'online' ? `Online · ${settings.selectedModel || 'Chưa chọn model'}` : connectionState === 'offline' ? 'Offline · Không kết nối được Ollama' : connectionState === 'checking' ? 'Đang kiểm tra kết nối...' : 'Chưa kiểm tra kết nối'}
              </div>
              {connectionError && <p className="text-[11px] opacity-90">{connectionError}</p>}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block font-mono text-[10px] font-bold uppercase tracking-wider text-[#7f8c8d]">Ollama Base URL</label>
            <div className="flex gap-2">
              <input type="text" value={settings.baseUrl} onChange={(e) => onUpdateSettings({ baseUrl: e.target.value })} placeholder={DEFAULT_OLLAMA_BASE_URL} className="flex-1 h-9 px-3 rounded border border-[#eeeeee] dark:border-[#3f444d] bg-[#fafafa] dark:bg-[#25282c] font-mono text-xs text-[#212529] dark:text-white focus:outline-none focus:border-[#326ce5]" />
              {settings.baseUrl !== DEFAULT_OLLAMA_BASE_URL && (
                <button type="button" onClick={() => onUpdateSettings({ baseUrl: DEFAULT_OLLAMA_BASE_URL, useViteProxy: true })} className="h-9 px-2.5 rounded border text-xs">Mặc định</button>
              )}
            </div>
          </div>

          <label className="flex items-start gap-2.5 p-3 rounded border border-[#eeeeee] dark:border-[#34383f] bg-[#fafafa] dark:bg-[#25282c]/50 cursor-pointer">
            <input type="checkbox" checked={settings.useViteProxy} onChange={(e) => onUpdateSettings({ useViteProxy: e.target.checked })} className="mt-0.5 accent-[#326ce5]" />
            <div className="text-xs leading-relaxed">
              <div className="font-bold text-[#212529] dark:text-white">Dùng Vite Local Proxy (<code className="font-mono text-[#326ce5]">/api/ollama</code>) chống CORS</div>
              <div className="text-[11px] text-[#7f8c8d]">Khuyến nghị bật khi dùng server <code className="font-mono">{DEFAULT_OLLAMA_BASE_URL}</code>.</div>
            </div>
          </label>

          <button type="button" disabled={testingOllama} onClick={handleTestAndLoadOllama} className="w-full h-9 px-4 rounded bg-[#326ce5] hover:bg-[#1e4db7] disabled:opacity-60 text-white text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer">
            <RefreshCw className={`w-3.5 h-3.5 ${testingOllama ? 'animate-spin' : ''}`} />
            {testingOllama ? 'Đang kết nối & tải model...' : 'Kiểm tra kết nối Ollama & Tải Model'}
          </button>

          <div className="space-y-2">
            <div className="flex items-center justify-between font-mono text-[10px] font-bold uppercase tracking-wider text-[#7f8c8d]">
              <span>Ollama Models ({settings.availableModels.length})</span>
              {settings.selectedModel && <span className="text-[#326ce5] dark:text-[#7da9ff] normal-case truncate max-w-[240px]">{settings.selectedModel}</span>}
            </div>
            {settings.availableModels.length === 0 ? (
              <div className="p-4 rounded border border-dashed text-center text-xs text-[#7f8c8d] space-y-1">
                <Server className="w-4 h-4 mx-auto text-[#999999]" />
                <div>Bấm &ldquo;Kiểm tra kết nối Ollama &amp; Tải Model&rdquo; để lấy danh sách từ server.</div>
              </div>
            ) : (
              <div className="max-h-52 overflow-y-auto border border-[#eeeeee] dark:border-[#34383f] rounded divide-y divide-[#eeeeee] dark:divide-[#34383f]">
                {settings.availableModels.map((modelName) => (
                  <button key={modelName} type="button" onClick={() => onUpdateSettings({ selectedModel: modelName })} className={`w-full px-3 py-2 text-left flex items-center justify-between text-xs font-mono cursor-pointer ${settings.selectedModel === modelName ? 'bg-[#eef4ff] dark:bg-[#326ce5]/20 text-[#326ce5] dark:text-[#dbeafe] font-bold' : 'bg-white dark:bg-[#25282c]'}`}>
                    <span className="truncate">{modelName}</span>
                    {settings.selectedModel === modelName && <Check className="w-3.5 h-3.5 text-[#326ce5] shrink-0" />}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
