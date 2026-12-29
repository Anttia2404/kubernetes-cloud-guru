import React, { useEffect, useState } from 'react';
import { RefreshCw, RotateCcw, TrendingUp, Zap, Square } from 'lucide-react';
import { LiveTelemetryChart } from '../common/LiveTelemetryChart';

export const HpaRollingUpdateLab: React.FC = () => {
  const [rolloutStep, setRolloutStep] = useState(0); // 0..4
  const [trafficRps, setTrafficRps] = useState(400);
  const [autoSpike, setAutoSpike] = useState(false);
  const [rpsHistory, setRpsHistory] = useState<number[]>(() => Array(20).fill(4));
  const [cpuHistory, setCpuHistory] = useState<number[]>(() => Array(20).fill(50));
  const [podsHistory, setPodsHistory] = useState<number[]>(() => Array(20).fill(2));
  const targetCpuPct = 50;
  const maxPods = 10;
  const minPods = 2;

  const baseReplicas = 4;
  // Rolling update v1 -> v2 with maxSurge=1, maxUnavailable=0
  const rolloutStates = [
    { label: 'Trạng thái gốc (100% v1)', v1: 4, v2: 0, note: '4 Pod v1 đang phục vụ traffic ổn định.' },
    { label: 'Bước 1: Tạo +1 Pod v2 (maxSurge=1)', v1: 4, v2: 1, note: 'Pod v2 #1 lên Readiness PASS → tổng tạm thời 5 Pod (0 downtime).' },
    { label: 'Bước 2: Tắt 1 Pod v1, tạo Pod v2 #2', v1: 3, v2: 2, note: 'Gửi preStop + SIGTERM cho Pod v1 cũ, tiếp tục cuốn chiếu.' },
    { label: 'Bước 3: Chuyển dần 75% sang v2', v1: 1, v2: 3, note: 'Luôn đảm bảo tối thiểu 4 Pod sẵn sàng (maxUnavailable=0).' },
    { label: 'Hoàn tất: 100% v2 (Zero-Downtime!)', v1: 0, v2: 4, note: 'ReplicaSet v1 giữ ở replicas: 0 để sẵn sàng `kubectl rollout undo`.' },
  ];

  const currentRollout = rolloutStates[rolloutStep];

  // HPA calculation
  const cpuPerPodAtMin = Math.round((trafficRps / minPods) * 0.25);
  const desiredHpaPods = Math.min(
    maxPods,
    Math.max(minPods, Math.ceil((minPods * cpuPerPodAtMin) / targetCpuPct))
  );
  const actualCpuPerPod = Math.round((trafficRps / desiredHpaPods) * 0.25);
  const pdbMinAvailable = Math.ceil(desiredHpaPods * 0.8);

  // Auto flash-sale traffic wave
  useEffect(() => {
    if (!autoSpike) return;
    let phase = 0;
    const wave = [400, 700, 1100, 1600, 2100, 2400, 2000, 1500, 1000, 600, 400];
    const t = window.setInterval(() => {
      phase = (phase + 1) % wave.length;
      setTrafficRps(wave[phase]);
    }, 1100);
    return () => window.clearInterval(t);
  }, [autoSpike]);

  // Live telemetry sampling
  useEffect(() => {
    const t = window.setInterval(() => {
      setRpsHistory((p) => [...p.slice(1), Math.round(trafficRps / 100)]);
      setCpuHistory((p) => [...p.slice(1), actualCpuPerPod]);
      setPodsHistory((p) => [...p.slice(1), desiredHpaPods * 10]);
    }, 900);
    return () => window.clearInterval(t);
  }, [trafficRps, actualCpuPerPod, desiredHpaPods]);

  return (
    <div className="rounded border border-[#e5e5e5] dark:border-[#34383f] bg-white dark:bg-[#25282c] overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-[#eeeeee] dark:border-[#34383f] bg-[#f8f9fa] dark:bg-[#1e2125]">
        <div className="flex items-center gap-2">
          <span className="font-mono text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-[#eef4ff] text-[#326ce5] border border-[#c6dafc] dark:bg-[#326ce5]/15 dark:text-[#7da9ff]">
            LAB 05 · CH 7 &amp; 20
          </span>
          <h3 className="text-[15px] font-bold text-[#212529] dark:text-white">
            Zero-Downtime Rolling Update &amp; HPA Auto-Scaler
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setAutoSpike((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-bold cursor-pointer transition-colors ${
              autoSpike
                ? 'bg-[#212529] text-white'
                : 'bg-[#326ce5] hover:bg-[#2557c4] text-white'
            }`}
          >
            {autoSpike ? <Square className="w-3 h-3" /> : <Zap className="w-3 h-3" />}
            {autoSpike ? 'Dừng Flash Sale' : 'Giả lập Flash Sale'}
          </button>
          <button
            type="button"
            onClick={() => {
              setAutoSpike(false);
              setRolloutStep(0);
              setTrafficRps(400);
            }}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-semibold border border-[#dce1e6] dark:border-[#3a3f46] text-[#444444] dark:text-[#d8dce0] hover:border-[#326ce5] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
        </div>
      </div>

      <div className="p-5 grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Rolling Update Simulator */}
        <div className="rounded border border-[#eeeeee] dark:border-[#34383f] p-4 bg-[#fafafa] dark:bg-[#1e2125] space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <RefreshCw className="w-4 h-4 text-[#326ce5]" />
              <span className="text-xs font-mono font-bold uppercase text-[#212529] dark:text-white">
                1. Rolling Update (maxSurge=1, maxUnavailable=0)
              </span>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {rolloutStates.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setRolloutStep(idx)}
                className={`px-2.5 py-1 rounded text-xs font-mono font-bold cursor-pointer ${
                  rolloutStep === idx
                    ? 'bg-[#326ce5] text-white'
                    : 'bg-white dark:bg-[#25282c] border border-[#dce1e6] dark:border-[#3a3f46] text-[#444444] dark:text-[#d8dce0]'
                }`}
              >
                Step {idx}
              </button>
            ))}
            {rolloutStep > 0 && (
              <button
                type="button"
                onClick={() => setRolloutStep(0)}
                className="px-2.5 py-1 rounded text-xs font-mono font-bold bg-[#fef5f4] text-[#dc2626] border border-[#f5c6c1] cursor-pointer"
              >
                kubectl rollout undo
              </button>
            )}
          </div>

          <div className="text-xs font-bold text-[#212529] dark:text-white">{currentRollout.label}</div>
          <div className="grid grid-cols-5 gap-2 py-2">
            {Array.from({ length: currentRollout.v1 }).map((_, i) => (
              <div
                key={`v1-${i}`}
                className="p-2.5 rounded border border-[#94a3b8] bg-[#dfe7ef] text-center font-mono text-xs font-bold text-[#2c3e50]"
              >
                v1 #{i + 1}
              </div>
            ))}
            {Array.from({ length: currentRollout.v2 }).map((_, i) => (
              <div
                key={`v2-${i}`}
                className="p-2.5 rounded border border-[#45670d] bg-[#eef7ee] text-center font-mono text-xs font-bold text-[#45670d]"
              >
                v2 #{i + 1}
              </div>
            ))}
          </div>
          <p className="text-xs text-[#555555] dark:text-[#ced4da]">{currentRollout.note}</p>
          <div className="text-[11px] font-mono text-[#7f8c8d]">
            Tổng Pod sẵn sàng phục vụ: <strong className="text-[#45670d]">{currentRollout.v1 + currentRollout.v2}</strong> / {baseReplicas} tối thiểu
          </div>
        </div>

        {/* HPA & PDB Simulator */}
        <div className="rounded border border-[#eeeeee] dark:border-[#34383f] p-4 bg-[#fafafa] dark:bg-[#1e2125] space-y-3">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-[#326ce5]" />
            <span className="text-xs font-mono font-bold uppercase text-[#212529] dark:text-white">
              2. HPA Auto-Scaling (Target CPU 50% · min 2 / max 10)
            </span>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-mono">
              <span className="text-[#7f8c8d]">Lưu lượng Flash Sale (RPS):</span>
              <span className="font-bold text-[#326ce5] tabular-nums">{trafficRps} req/s</span>
            </div>
            <input
              type="range"
              min={100}
              max={2400}
              step={100}
              value={trafficRps}
              onChange={(e) => setTrafficRps(Number(e.target.value))}
              className="w-full"
            />
          </div>

          <div className="grid grid-cols-3 gap-2 text-center font-mono">
            <div className="p-2.5 rounded bg-white dark:bg-[#25282c] border border-[#eeeeee] dark:border-[#34383f]">
              <div className="text-[10px] text-[#7f8c8d] uppercase">Desired Pods</div>
              <div className="text-lg font-bold text-[#326ce5] tabular-nums">{desiredHpaPods}</div>
            </div>
            <div className="p-2.5 rounded bg-white dark:bg-[#25282c] border border-[#eeeeee] dark:border-[#34383f]">
              <div className="text-[10px] text-[#7f8c8d] uppercase">CPU / Pod</div>
              <div className={`text-lg font-bold tabular-nums ${actualCpuPerPod > 70 ? 'text-[#e74c3c]' : 'text-[#45670d]'}`}>
                {actualCpuPerPod}%
              </div>
            </div>
            <div className="p-2.5 rounded bg-white dark:bg-[#25282c] border border-[#eeeeee] dark:border-[#34383f]">
              <div className="text-[10px] text-[#7f8c8d] uppercase">PDB minAvail</div>
              <div className="text-lg font-bold text-[#212529] dark:text-white tabular-nums">{pdbMinAvailable}</div>
            </div>
          </div>

          <div className="grid grid-cols-5 gap-1.5 pt-1">
            {Array.from({ length: maxPods }).map((_, i) => {
              const active = i < desiredHpaPods;
              return (
                <div
                  key={i}
                  className={`py-1.5 rounded text-center font-mono text-[11px] font-bold border ${
                    active
                      ? 'bg-[#eef4ff] dark:bg-[#1e2d4d]/50 border-[#326ce5] text-[#326ce5] dark:text-[#7da9ff]'
                      : 'bg-transparent border-dashed border-[#dce1e6] dark:border-[#3a3f46] text-[#999999]'
                  }`}
                >
                  {active ? `AZ-${(i % 3) + 1}` : '—'}
                </div>
              );
            })}
          </div>
          <p className="text-xs text-[#555555] dark:text-[#ced4da]">
            Khi drain nâng cấp cluster, PDB (`minAvailable: 80%`) bắt buộc giữ ít nhất <strong>{pdbMinAvailable} Pod</strong> luôn chạy trên 3 Availability Zones.
          </p>
        </div>
      </div>

      <div className="px-5 pb-5">
        <LiveTelemetryChart
          title="HPA Live Telemetry (CPU % · Pods ×10 · Traffic ×100 RPS)"
          subtitle="Bấm 'Giả lập Flash Sale' để quan sát HPA tự scale Pod theo sóng tải"
          maxY={100}
          series={[
            { id: 'cpu', label: 'CPU/Pod', color: '#d97706', values: cpuHistory, unit: '%' },
            { id: 'pods', label: 'Pods (×10)', color: '#326ce5', values: podsHistory },
            { id: 'rps', label: 'RPS (×100)', color: '#45670d', values: rpsHistory },
          ]}
        />
      </div>
    </div>
  );
};
