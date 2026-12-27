import { AIProviderUsed, ChatMessage, OllamaSettings } from '../types';
import { DEFAULT_GEMINI_MODEL } from '../hooks/useAppStore';
import { streamOllamaChat } from './ollama';

export const GEMINI_MODELS = [
  { id: 'gemini-3.8-flash', label: 'Gemini 3.8 Flash (Mặc định · Free Tier mạnh & nhanh nhất)' },
  { id: 'gemini-helium', label: 'Gemini Helium (Free Tier · Suy luận tốt)' },
  { id: 'gemini-3.7-flash', label: 'Gemini 3.7 Flash (Free Tier · Ổn định)' },
  { id: 'gemini-3.5-flash-lite', label: 'Gemini 3.5 Flash-Lite (Free Tier · Siêu nhanh < 0.5s)' },
  { id: 'gemini-3.1-flash-lite', label: 'Gemini 3.1 Flash-Lite (Free Tier · Nhiều lượt/ngày)' },
  { id: 'gemini-3-flash-preview', label: 'Gemini 3 Flash Preview (Free Tier)' },
];

const GEMINI_DIRECT_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';

function getGeminiApiBase(): string {
  if (
    typeof window !== 'undefined' &&
    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
  ) {
    return '/api/gemini/v1beta/models';
  }
  return GEMINI_DIRECT_BASE;
}

export interface GeminiModelInfo {
  id: string;
  displayName: string;
}

export async function fetchGeminiModels(
  apiKey: string,
  timeoutMs = 10_000
): Promise<{ ok: boolean; models: GeminiModelInfo[]; error?: string }> {
  const key = apiKey.trim();
  if (!key) return { ok: false, models: [], error: 'Chưa nhập Gemini API Key.' };

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${getGeminiApiBase()}?key=${encodeURIComponent(key)}&pageSize=100`, {
      method: 'GET',
      signal: controller.signal,
    });
    if (!res.ok) return { ok: false, models: [], error: `HTTP ${res.status}` };
    const data = (await res.json()) as {
      models?: { name?: string; displayName?: string; supportedGenerationMethods?: string[] }[];
    };
    const raw = Array.isArray(data.models) ? data.models : [];
    const filtered = raw
      .filter(
        (m) =>
          m.name &&
          /^models\/gemini-/i.test(m.name) &&
          !/embedding|imagen|veo|tts|image|audio|live|aqa|transcribe/i.test(m.name) &&
          Array.isArray(m.supportedGenerationMethods) &&
          m.supportedGenerationMethods.includes('generateContent')
      )
      .map((m) => ({
        id: m.name!.replace(/^models\//, ''),
        displayName: m.displayName || m.name!.replace(/^models\//, ''),
      }));

    const score = (id: string): number => {
      if (/^gemini-3\.8-flash$/i.test(id)) return 100;
      if (/^gemini-helium$/i.test(id)) return 96;
      if (/^gemini-3\.7-flash$/i.test(id)) return 92;
      if (/^gemini-3\.5-flash-lite$/i.test(id)) return 88;
      if (/^gemini-3\.1-flash-lite$/i.test(id)) return 84;
      if (/^gemini-3-flash/i.test(id)) return 80;
      return 40;
    };
    filtered.sort((a, b) => score(b.id) - score(a.id) || b.id.localeCompare(a.id));
    return { ok: true, models: filtered };
  } catch {
    return { ok: false, models: [], error: 'Không thể tải danh sách model Gemini.' };
  } finally {
    window.clearTimeout(timer);
  }
}

export class GeminiQuotaError extends Error {
  status: number;
  retryAfterMs: number;
  constructor(message: string, status: number, retryAfterMs: number) {
    super(message);
    this.name = 'GeminiQuotaError';
    this.status = status;
    this.retryAfterMs = retryAfterMs;
  }
}

function parseGeminiRetryMs(errBody: string, status: number): number {
  const match = errBody.match(/"retryDelay"\s*:\s*"(\d+(?:\.\d+)?)s"/i);
  if (match) {
    const sec = Math.ceil(Number(match[1]));
    if (isFinite(sec) && sec > 0) return Math.min(300_000, Math.max(30_000, (sec + 3) * 1000));
  }
  const lower = errBody.toLowerCase();
  if (lower.includes('perday') || lower.includes('daily')) return 300_000;
  return status === 429 ? 65_000 : 45_000;
}

export async function testGeminiConnection(
  apiKey: string,
  model = DEFAULT_GEMINI_MODEL
): Promise<{ ok: boolean; error?: string; quotaExhausted?: boolean }> {
  const key = apiKey.trim();
  if (!key) return { ok: false, error: 'Vui lòng nhập Gemini API Key.' };

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 25_000);
  try {
    const url = `${getGeminiApiBase()}/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(key)}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: 'Say OK' }] }] }),
      signal: controller.signal,
    });
    if (res.ok) return { ok: true };
    const text = await res.text().catch(() => '');
    if (res.status === 429) {
      return {
        ok: false,
        quotaExhausted: true,
        error: 'API Key hợp lệ nhưng model này đang hết lượt free (HTTP 429). Chatbot sẽ tự dùng Ollama và tự quay lại Gemini khi hồi lượt.',
      };
    }
    return {
      ok: false,
      error: `Gemini trả về HTTP ${res.status}${text ? `: ${text.slice(0, 120)}` : ''}`,
    };
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      return { ok: false, error: 'Timeout kết nối Gemini API (25s). Hãy thử model `gemini-3.8-flash`.' };
    }
    return { ok: false, error: 'Không thể kết nối tới Gemini API.' };
  } finally {
    window.clearTimeout(timer);
  }
}

export async function streamGeminiChat({
  apiKey,
  model = DEFAULT_GEMINI_MODEL,
  messages,
  signal,
  timeoutMs = 60_000,
  onChunk,
}: {
  apiKey: string;
  model?: string;
  messages: ChatMessage[];
  signal?: AbortSignal;
  timeoutMs?: number;
  onChunk: (fullText: string, delta: string) => void;
}): Promise<string> {
  const key = apiKey.trim();
  if (!key) throw new GeminiQuotaError('Chưa cấu hình Gemini API Key.', 401, 0);

  const systemText = messages
    .filter((m) => m.role === 'system')
    .map((m) => m.content)
    .join('\n\n')
    .trim();

  const contents = messages
    .filter((m) => m.role !== 'system')
    .map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }],
    }));

  const internalController = new AbortController();
  let timedOut = false;
  const onExternalAbort = () => internalController.abort();
  if (signal) {
    if (signal.aborted) throw new DOMException('Aborted', 'AbortError');
    signal.addEventListener('abort', onExternalAbort, { once: true });
  }

  let idleTimer = window.setTimeout(() => {
    timedOut = true;
    internalController.abort();
  }, timeoutMs);

  const resetIdleTimer = () => {
    window.clearTimeout(idleTimer);
    idleTimer = window.setTimeout(() => {
      timedOut = true;
      internalController.abort();
    }, timeoutMs);
  };

  try {
    const url = `${getGeminiApiBase()}/${encodeURIComponent(model)}:streamGenerateContent?alt=sse&key=${encodeURIComponent(key)}`;
    const payload: Record<string, unknown> = {
      contents,
      generationConfig: { temperature: 0.6 },
    };
    if (systemText) {
      payload.systemInstruction = { parts: [{ text: systemText }] };
    }

    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: internalController.signal,
    });

    if (!res.ok) {
      const errBody = await res.text().catch(() => '');
      if (res.status === 429 || res.status === 503 || res.status === 500) {
        throw new GeminiQuotaError(
          res.status === 429
            ? 'Gemini tạm hết lượt gọi miễn phí (HTTP 429)'
            : `Gemini đang quá tải tạm thời (HTTP ${res.status})`,
          res.status,
          parseGeminiRetryMs(errBody, res.status)
        );
      }
      throw new Error(`Gemini API lỗi HTTP ${res.status}`);
    }

    if (!res.body) throw new Error('Trình duyệt không hỗ trợ streaming.');

    const reader = res.body.getReader();
    const decoder = new TextDecoder('utf-8');
    let buffer = '';
    let accumulated = '';

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      resetIdleTimer();

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split(/\r?\n/);
      buffer = lines.pop() ?? '';

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed.startsWith('data:')) continue;
        const jsonStr = trimmed.slice(5).trim();
        if (!jsonStr || jsonStr === '[DONE]') continue;
        try {
          const parsed = JSON.parse(jsonStr) as {
            candidates?: { content?: { parts?: { text?: string }[] } }[];
            error?: { message?: string; code?: number };
          };
          if (parsed.error?.code === 429) {
            throw new GeminiQuotaError('Gemini hết lượt gọi miễn phí (429)', 429, 65_000);
          }
          const delta = (parsed.candidates?.[0]?.content?.parts ?? [])
            .map((p) => p.text ?? '')
            .join('');
          if (delta) {
            accumulated += delta;
            onChunk(accumulated, delta);
          }
        } catch (parseErr) {
          if (parseErr instanceof GeminiQuotaError) throw parseErr;
        }
      }
    }
    return accumulated;
  } catch (err) {
    if (timedOut) throw new GeminiQuotaError('Gemini phản hồi quá chậm (timeout)', 504, 45_000);
    throw err;
  } finally {
    window.clearTimeout(idleTimer);
    if (signal) signal.removeEventListener('abort', onExternalAbort);
  }
}

export interface SmartAIChatOptions {
  settings: OllamaSettings;
  messages: ChatMessage[];
  signal?: AbortSignal;
  timeoutMs?: number;
  onChunk: (fullText: string, delta: string) => void;
  onSettingsPatch?: (patch: Partial<OllamaSettings>) => void;
  onProviderEvent?: (event: {
    provider: AIProviderUsed;
    model: string;
    switchedFromGemini?: boolean;
    recoveredToGemini?: boolean;
    reason?: string;
    cooldownUntil?: number;
  }) => void;
}

export async function streamSmartAIChat({
  settings,
  messages,
  signal,
  timeoutMs = 60_000,
  onChunk,
  onSettingsPatch,
  onProviderEvent,
}: SmartAIChatOptions): Promise<{
  text: string;
  provider: AIProviderUsed;
  model: string;
  switchedFromGemini?: boolean;
  recoveredToGemini?: boolean;
}> {
  const hasGeminiKey = Boolean(settings.geminiApiKey?.trim());
  const geminiModel = settings.geminiModel || DEFAULT_GEMINI_MODEL;
  const now = Date.now();
  const prevCooldownUntil = settings.geminiCooldownUntil ?? 0;
  const inCooldown = prevCooldownUntil > now;
  const wasInCooldown = prevCooldownUntil > 0 && !inCooldown;

  if (hasGeminiKey && !inCooldown) {
    onProviderEvent?.({
      provider: 'gemini',
      model: geminiModel,
      recoveredToGemini: wasInCooldown,
    });
    try {
      const text = await streamGeminiChat({
        apiKey: settings.geminiApiKey!,
        model: geminiModel,
        messages,
        signal,
        timeoutMs,
        onChunk,
      });
      if (prevCooldownUntil > 0 || settings.geminiCooldownReason) {
        onSettingsPatch?.({ geminiCooldownUntil: 0, geminiCooldownReason: '' });
      }
      return { text, provider: 'gemini', model: geminiModel, recoveredToGemini: wasInCooldown };
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') throw err;
      const retryMs = err instanceof GeminiQuotaError ? err.retryAfterMs : 60_000;
      const cooldownUntil = Date.now() + retryMs;
      const reason = err instanceof Error ? err.message : 'Gemini tạm thời không khả dụng';
      onSettingsPatch?.({ geminiCooldownUntil: cooldownUntil, geminiCooldownReason: reason });
      onProviderEvent?.({
        provider: 'ollama',
        model: settings.selectedModel || 'Ollama',
        switchedFromGemini: true,
        reason,
        cooldownUntil,
      });
      onChunk('', '');
      const fallbackText = await streamOllamaChat({
        settings,
        messages,
        signal,
        timeoutMs,
        onChunk,
      });
      return {
        text: fallbackText,
        provider: 'ollama',
        model: settings.selectedModel || 'Ollama',
        switchedFromGemini: true,
      };
    }
  }

  onProviderEvent?.({
    provider: 'ollama',
    model: settings.selectedModel || 'Ollama',
    cooldownUntil: inCooldown ? prevCooldownUntil : undefined,
    reason: inCooldown ? settings.geminiCooldownReason : undefined,
  });
  const text = await streamOllamaChat({ settings, messages, signal, timeoutMs, onChunk });
  return { text, provider: 'ollama', model: settings.selectedModel || 'Ollama' };
}
