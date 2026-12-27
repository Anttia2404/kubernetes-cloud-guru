import React, { useState } from 'react';
import { Terminal, CheckCircle2, XCircle } from 'lucide-react';
import { InlineText } from '../common/InlineText';

interface IncidentCase {
  id: string;
  podName: string;
  status: string;
  restarts: number;
  describeOutput: string;
  logsOutput: string;
  fixes: { label: string; correct: boolean; explanation: string }[];
}

const INCIDENTS: IncidentCase[] = [
  {
    id: 'pending',
    podName: 'ml-worker-7c9f',
    status: 'Pending',
    restarts: 0,
    describeOutput: `Events:\n  Warning  FailedScheduling  12s  default-scheduler\n  0/3 nodes are available: 3 Insufficient nvidia.com/gpu, 2 node(s) had untolerated taint {gpu: true}.`,
    logsOutput: `(Trống — container chưa bao giờ được khởi chạy vì Pod chưa được gán vào Node nào!)`,
    fixes: [
      {
        label: 'Chạy `kubectl logs --previous` để xem stack trace',
        correct: false,
        explanation: 'Pod ở trạng thái Pending chưa chạy trên Node nên không có container log.',
      },
      {
        label: 'Thêm `tolerations` khớp taint `gpu=true` hoặc bỏ yêu cầu GPU nếu Node không có GPU',
        correct: true,
        explanation: 'Chính xác! Events từ `kubectl describe pod` chỉ rõ thiếu GPU & thiếu Toleration.',
      },
      {
        label: 'Tăng `terminationGracePeriodSeconds` lên 60s',
        correct: false,
        explanation: 'Tham số này chỉ dùng lúc tắt Pod, không giúp Scheduler xếp chỗ.',
      },
    ],
  },
  {
    id: 'imagepull',
    podName: 'billing-api-4f2a',
    status: 'ImagePullBackOff',
    restarts: 0,
    describeOutput: `Events:\n  Warning  Failed  18s  kubelet\n  Failed to pull image "registry.corp.io/billing:v2.9": rpc error: code = Unknown desc = Error response from daemon: pull access denied, repository does not exist or may require 'docker login'`,
    logsOutput: `Error from server (BadRequest): container "billing" in pod "billing-api-4f2a" is waiting to start: image can't be pulled`,
    fixes: [
      {
        label: 'Tạo Secret `docker-registry` và gắn vào `spec.imagePullSecrets` (hoặc ServiceAccount)',
        correct: true,
        explanation: 'Chính xác! Private registry từ chối xác thực khi kubelet thiếu `imagePullSecrets`.',
      },
      {
        label: 'Đổi `imagePullPolicy: Always` thành `Never`',
        correct: false,
        explanation: 'Nếu image chưa từng có sẵn trên Worker Node, `Never` vẫn sẽ thất bại.',
      },
      {
        label: 'Thêm Readiness Probe vào container',
        correct: false,
        explanation: 'Image chưa pull xong nên container chưa start, Probe chưa chạy.',
      },
    ],
  },
  {
    id: 'crashloop',
    podName: 'auth-svc-9d1b',
    status: 'CrashLoopBackOff',
    restarts: 6,
    describeOutput: `State: Waiting (CrashLoopBackOff)\nLast State: Terminated\n  Reason: Error\n  Exit Code: 1`,
    logsOutput: `[kubectl logs auth-svc-9d1b --previous]\nFATAL: Missing required environment variable JWT_SECRET_KEY\nProcess exited with code 1`,
    fixes: [
      {
        label: 'Tăng `limits.memory` từ 512Mi lên 2Gi',
        correct: false,
        explanation: 'Exit Code 1 là lỗi ứng dụng, không phải OOMKilled (Exit Code 137).',
      },
      {
        label: 'Bổ sung Secret `auth-secrets` chứa `JWT_SECRET_KEY` và mount qua `envFrom`',
        correct: true,
        explanation: 'Chính xác! Đọc `kubectl logs --previous` phát hiện ngay lỗi thiếu biến môi trường.',
      },
      {
        label: 'Cordon và Drain Worker Node hiện tại',
        correct: false,
        explanation: 'Lỗi nằm ở cấu hình Secret của ứng dụng, chuyển sang Node khác vẫn sẽ crash.',
      },
    ],
  },
  {
    id: 'oom',
    podName: 'report-gen-2e8c',
    status: 'OOMKilled',
    restarts: 4,
    describeOutput: `Last State: Terminated\n  Reason: OOMKilled\n  Exit Code: 137\nLimits:\n  memory: 256Mi`,
    logsOutput: `Processing 500,000 rows into in-memory Excel workbook...\n(Log bị cắt ngang đột ngột không có exception — dấu hiệu kinh điển của SIGKILL)`,
    fixes: [
      {
        label: 'Đổi sang xử lý streaming theo chunk + nâng `limits.memory` hợp lý (ví dụ 1Gi)',
        correct: true,
        explanation: 'Chính xác! Exit Code 137 = 128 + 9 (SIGKILL từ cgroups OOM Killer) do vượt trần 256Mi.',
      },
      {
        label: 'Gỡ bỏ `Readiness Probe` để Pod không bị kill',
        correct: false,
        explanation: 'Readiness Probe không bao giờ kill container; OOM Killer của Linux Kernel mới giết nó.',
      },
      {
        label: 'Tăng `limits.cpu` lên 4 cores',
        correct: false,
        explanation: 'Tăng CPU không giải quyết việc tràn bộ nhớ RAM.',
      },
    ],
  },
];

export const KubectlDebuggerLab: React.FC = () => {
  const [activeId, setActiveId] = useState(INCIDENTS[0].id);
  const [cmdView, setCmdView] = useState<'get' | 'describe' | 'logs'>('describe');
  const [solved, setSolved] = useState<Record<string, boolean>>({});
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const incident = INCIDENTS.find((i) => i.id === activeId)!;

  const selectIncident = (id: string) => {
    setActiveId(id);
    setCmdView('describe');
    setFeedback(null);
  };

  const handleChooseFix = (fix: IncidentCase['fixes'][number]) => {
    setFeedback({ ok: fix.correct, text: fix.explanation });
    if (fix.correct) {
      setSolved((prev) => ({ ...prev, [incident.id]: true }));
    }
  };

  return (
    <div className="rounded border border-[#e5e5e5] dark:border-[#34383f] bg-white dark:bg-[#25282c] overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-[#eeeeee] dark:border-[#34383f] bg-[#f8f9fa] dark:bg-[#1e2125]">
        <div className="flex items-center gap-2">
          <span className="font-mono text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-[#eef4ff] text-[#326ce5] border border-[#c6dafc] dark:bg-[#326ce5]/15 dark:text-[#7da9ff]">
            LAB 04 · CH 10
          </span>
          <h3 className="text-[15px] font-bold text-[#212529] dark:text-white">
            Kubectl Production Incident Debugger
          </h3>
        </div>
        <span className="font-mono text-xs text-[#45670d] dark:text-emerald-400 font-bold">
          Đã xử lý: {Object.keys(solved).length}/{INCIDENTS.length} sự cố
        </span>
      </div>

      {/* Incident Tabs */}
      <div className="flex flex-wrap gap-2 px-4 py-3 border-b border-[#eeeeee] dark:border-[#34383f] bg-[#fafafa] dark:bg-[#1e2125]">
        {INCIDENTS.map((inc) => {
          const isSolved = Boolean(solved[inc.id]);
          const isSelected = inc.id === activeId;
          return (
            <button
              key={inc.id}
              type="button"
              onClick={() => selectIncident(inc.id)}
              className={`px-3 py-1.5 rounded text-xs font-mono font-bold border transition-colors cursor-pointer flex items-center gap-1.5 ${
                isSelected
                  ? 'bg-[#326ce5] text-white border-[#326ce5]'
                  : 'bg-white dark:bg-[#25282c] text-[#444444] dark:text-[#d8dce0] border-[#dce1e6] dark:border-[#3a3f46] hover:border-[#326ce5]'
              }`}
            >
              {isSolved && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
              {inc.status}
            </button>
          );
        })}
      </div>

      <div className="p-5 grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Left: kubectl terminal */}
        <div>
          <div className="flex items-center gap-1.5 mb-2">
            <Terminal className="w-4 h-4 text-[#326ce5]" />
            <span className="text-xs font-mono font-bold uppercase text-[#212529] dark:text-white">
              Bước 1: Chạy lệnh chẩn đoán kubectl
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5 mb-2.5">
            {(
              [
                { id: 'get', label: 'kubectl get pod' },
                { id: 'describe', label: 'kubectl describe pod' },
                { id: 'logs', label: 'kubectl logs --previous' },
              ] as const
            ).map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setCmdView(c.id)}
                className={`px-2.5 py-1 rounded text-[11.5px] font-mono font-bold cursor-pointer ${
                  cmdView === c.id
                    ? 'bg-[#212529] text-white dark:bg-[#326ce5]'
                    : 'bg-[#f1f3f5] dark:bg-[#2c3035] text-[#444444] dark:text-[#d8dce0]'
                }`}
              >
                $ {c.label}
              </button>
            ))}
          </div>
          <pre className="rounded bg-[#1c1e21] text-[#d8dce0] p-4 font-mono text-[12px] leading-relaxed whitespace-pre-wrap min-h-[190px]">
            {cmdView === 'get' &&
              `NAME                READY   STATUS             RESTARTS   AGE\n${incident.podName.padEnd(20)}0/1     ${(solved[incident.id] ? 'Running (Fixed!)' : incident.status).padEnd(19)}${String(incident.restarts).padEnd(11)}4m`}
            {cmdView === 'describe' && incident.describeOutput}
            {cmdView === 'logs' && incident.logsOutput}
          </pre>
        </div>

        {/* Right: Choose Remediation */}
        <div className="space-y-3">
          <div className="text-xs font-mono font-bold uppercase text-[#212529] dark:text-white">
            Bước 2: Chọn phương án khắc phục đúng nhất
          </div>
          {incident.fixes.map((fix, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleChooseFix(fix)}
              className="w-full text-left p-3 rounded border border-[#dce1e6] dark:border-[#3a3f46] bg-[#fafafa] dark:bg-[#1e2125] hover:border-[#326ce5] text-[13.5px] text-[#212529] dark:text-white transition-colors cursor-pointer"
            >
              <span className="font-mono font-bold text-[#326ce5] mr-2">{String.fromCharCode(65 + idx)}.</span>
              <InlineText text={fix.label} />
            </button>
          ))}

          {feedback && (
            <div
              className={`p-3.5 rounded border text-xs flex items-start gap-2 ${
                feedback.ok
                  ? 'bg-[#eef7ee] dark:bg-[#233126] border-[#45670d] text-[#212529] dark:text-emerald-100'
                  : 'bg-[#fef5f4] dark:bg-[#3a2424] border-[#e74c3c] text-[#991b1b] dark:text-rose-200'
              }`}
            >
              {feedback.ok ? (
                <CheckCircle2 className="w-4 h-4 text-[#45670d] shrink-0 mt-0.5" />
              ) : (
                <XCircle className="w-4 h-4 text-[#e74c3c] shrink-0 mt-0.5" />
              )}
              <span>
                <InlineText text={feedback.text} />
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
