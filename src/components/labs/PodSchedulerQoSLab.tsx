import React, { useState } from 'react';
import { Plus, Flame, RotateCcw, Server } from 'lucide-react';

type QoSClass = 'Guaranteed' | 'Burstable' | 'BestEffort';

interface SimPod {
  id: string;
  name: string;
  reqRam: number;
  limRam: number;
  qos: QoSClass;
  nodeId: number | null;
  evicted?: boolean;
}

const NODE_CAPACITY_RAM = 4096; // MiB per node

function computeQoS(req: number, lim: number): QoSClass {
  if (req === 0 && lim === 0) return 'BestEffort';
  if (req > 0 && req === lim) return 'Guaranteed';
  return 'Burstable';
}

const INITIAL_PODS: SimPod[] = [
  { id: 'p1', name: 'postgres-0', reqRam: 1024, limRam: 1024, qos: 'Guaranteed', nodeId: 1 },
  { id: 'p2', name: 'checkout-api', reqRam: 512, limRam: 1024, qos: 'Burstable', nodeId: 1 },
  { id: 'p3', name: 'log-batch-job', reqRam: 0, limRam: 0, qos: 'BestEffort', nodeId: 1 },
  { id: 'p4', name: 'redis-cache', reqRam: 1024, limRam: 1024, qos: 'Guaranteed', nodeId: 2 },
  { id: 'p5', name: 'analytics-worker', reqRam: 256, limRam: 1024, qos: 'Burstable', nodeId: 2 },
];

export const PodSchedulerQoSLab: React.FC = () => {
  const [pods, setPods] = useState<SimPod[]>(INITIAL_PODS);
  const [podName, setPodName] = useState('order-svc');
  const [reqRam, setReqRam] = useState(512);
  const [limRam, setLimRam] = useState(1024);
  const [log, setLog] = useState<string[]>([
    'Cluster gồm 3 Worker Nodes (mỗi node 4096 MiB RAM). Thử thêm Pod mới hoặc bấm "Gây áp lực RAM Node 1".',
  ]);

  const previewQoS = computeQoS(reqRam, limRam);

  const getNodeUsedReq = (nodeId: number) =>
    pods
      .filter((p) => p.nodeId === nodeId && !p.evicted)
      .reduce((acc, p) => acc + (p.reqRam || 256), 0);

  const handleSchedulePod = () => {
    const cleanLim = reqRam > 0 && limRam > 0 && limRam < reqRam ? reqRam : limRam;
    const qos = computeQoS(reqRam, cleanLim);

    // kube-scheduler LeastAllocated strategy
    const candidates = [1, 2, 3]
      .map((nodeId) => ({ nodeId, free: NODE_CAPACITY_RAM - getNodeUsedReq(nodeId) }))
      .filter((n) => n.free >= Math.max(reqRam, 128))
      .sort((a, b) => b.free - a.free);

    const chosen = candidates[0]?.nodeId ?? null;
    const newPod: SimPod = {
      id: `p_${Date.now()}`,
      name: `${podName || 'app'}-${pods.length + 1}`,
      reqRam,
      limRam: cleanLim,
      qos,
      nodeId: chosen,
    };

    setPods((prev) => [...prev, newPod]);
    setLog((prev) => [
      chosen
        ? `kube-scheduler gán ${newPod.name} (${qos}, req=${reqRam}Mi/lim=${cleanLim}Mi) → Worker Node ${chosen}.`
        : `0/3 nodes available: Insufficient memory! Pod ${newPod.name} kẹt ở trạng thái PENDING.`,
      ...prev.slice(0, 6),
    ]);
  };

  const handleMemoryPressure = (nodeId: number) => {
    const activeOnNode = pods.filter((p) => p.nodeId === nodeId && !p.evicted);
    if (activeOnNode.length === 0) return;

    // Eviction priority: BestEffort -> Burstable -> Guaranteed
    const priorityOrder: QoSClass[] = ['BestEffort', 'Burstable', 'Guaranteed'];
    let victim: SimPod | undefined;
    for (const q of priorityOrder) {
      victim = activeOnNode.find((p) => p.qos === q);
      if (victim) break;
    }
    if (!victim) return;

    setPods((prev) => prev.map((p) => (p.id === victim!.id ? { ...p, evicted: true } : p)));
    setLog((prev) => [
      `Node ${nodeId} MemoryPressure! kubelet EVICT "${victim!.name}" (QoS: ${victim!.qos}) đầu tiên để cứu Node.`,
      ...prev.slice(0, 6),
    ]);
  };

  const handleReset = () => {
    setPods(INITIAL_PODS);
    setLog(['Đã reset cluster về 5 Pod mẫu trên 3 Worker Nodes.']);
  };

  const qosBadge = (qos: QoSClass) => {
    if (qos === 'Guaranteed') return 'bg-[#eef7ee] text-[#45670d] border-[#45670d]/40';
    if (qos === 'Burstable') return 'bg-[#fef9e7] text-[#b45309] border-[#d97706]/40';
    return 'bg-[#fef5f4] text-[#dc2626] border-[#e74c3c]/40';
  };

  const pendingPods = pods.filter((p) => p.nodeId === null);

  return (
    <div className="rounded border border-[#e5e5e5] dark:border-[#34383f] bg-white dark:bg-[#25282c] overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-[#eeeeee] dark:border-[#34383f] bg-[#f8f9fa] dark:bg-[#1e2125]">
        <div className="flex items-center gap-2">
          <span className="font-mono text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-[#eef4ff] text-[#326ce5] border border-[#c6dafc] dark:bg-[#326ce5]/15 dark:text-[#7da9ff]">
            LAB 02 · CH 14 &amp; 19
          </span>
          <h3 className="text-[15px] font-bold text-[#212529] dark:text-white">
            Pod Scheduler &amp; QoS Eviction Simulator
          </h3>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-semibold border border-[#dce1e6] dark:border-[#3a3f46] text-[#444444] dark:text-[#d8dce0] hover:border-[#326ce5] cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Reset Cluster
        </button>
      </div>

      {/* Create Pod Controls */}
      <div className="p-4 border-b border-[#eeeeee] dark:border-[#34383f] bg-[#fafafa] dark:bg-[#1e2125] flex flex-wrap items-end gap-3">
        <div>
          <label className="block text-[11px] font-mono text-[#7f8c8d] mb-1">Tên Pod</label>
          <input
            value={podName}
            onChange={(e) => setPodName(e.target.value)}
            className="px-2.5 py-1.5 rounded border border-[#dce1e6] dark:border-[#3a3f46] bg-white dark:bg-[#25282c] text-xs font-mono text-[#212529] dark:text-white w-36"
          />
        </div>
        <div>
          <label className="block text-[11px] font-mono text-[#7f8c8d] mb-1">requests.memory (Mi)</label>
          <select
            value={reqRam}
            onChange={(e) => setReqRam(Number(e.target.value))}
            className="px-2.5 py-1.5 rounded border border-[#dce1e6] dark:border-[#3a3f46] bg-white dark:bg-[#25282c] text-xs font-mono text-[#212529] dark:text-white"
          >
            <option value={0}>0 (Không đặt)</option>
            <option value={512}>512 Mi</option>
            <option value={1024}>1024 Mi</option>
            <option value={2048}>2048 Mi</option>
            <option value={4096}>4096 Mi (Quá cỡ)</option>
          </select>
        </div>
        <div>
          <label className="block text-[11px] font-mono text-[#7f8c8d] mb-1">limits.memory (Mi)</label>
          <select
            value={limRam}
            onChange={(e) => setLimRam(Number(e.target.value))}
            className="px-2.5 py-1.5 rounded border border-[#dce1e6] dark:border-[#3a3f46] bg-white dark:bg-[#25282c] text-xs font-mono text-[#212529] dark:text-white"
          >
            <option value={0}>0 (Không đặt)</option>
            <option value={512}>512 Mi</option>
            <option value={1024}>1024 Mi</option>
            <option value={2048}>2048 Mi</option>
          </select>
        </div>
        <div className="flex items-center gap-2">
          <span className={`px-2 py-1 rounded border font-mono text-[11px] font-bold ${qosBadge(previewQoS)}`}>
            QoS: {previewQoS}
          </span>
          <button
            type="button"
            onClick={handleSchedulePod}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#326ce5] text-white text-xs font-bold hover:bg-[#1e4db7] cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Schedule Pod
          </button>
        </div>
      </div>

      {/* 3 Worker Nodes */}
      <div className="p-5 grid grid-cols-1 md:grid-cols-3 gap-4">
        {[1, 2, 3].map((nodeId) => {
          const nodePods = pods.filter((p) => p.nodeId === nodeId);
          const used = getNodeUsedReq(nodeId);
          const pct = Math.min(100, Math.round((used / NODE_CAPACITY_RAM) * 100));
          return (
            <div key={nodeId} className="rounded border border-[#e5e5e5] dark:border-[#34383f] bg-[#fafafa] dark:bg-[#1e2125] p-3.5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-1.5 font-bold text-sm text-[#212529] dark:text-white">
                    <Server className="w-4 h-4 text-[#326ce5]" /> Worker Node {nodeId}
                  </div>
                  <span className="font-mono text-[11px] text-[#7f8c8d] tabular-nums">
                    {used}/{NODE_CAPACITY_RAM}Mi
                  </span>
                </div>
                <div className="h-2 rounded bg-[#e5e7eb] dark:bg-[#2c3035] overflow-hidden mb-3">
                  <div
                    className={`h-full transition-all ${pct > 80 ? 'bg-[#e74c3c]' : 'bg-[#326ce5]'}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <div className="space-y-2 min-h-[120px]">
                  {nodePods.length === 0 ? (
                    <div className="text-xs text-[#999999] italic py-4 text-center">Node trống</div>
                  ) : (
                    nodePods.map((p) => (
                      <div
                        key={p.id}
                        className={`p-2 rounded border text-xs flex items-center justify-between gap-2 ${
                          p.evicted
                            ? 'bg-slate-100 dark:bg-[#25282c] border-dashed border-slate-300 dark:border-slate-700 opacity-55 line-through'
                            : 'bg-white dark:bg-[#25282c] border-[#e5e5e5] dark:border-[#34383f]'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="font-mono font-bold text-[#212529] dark:text-white truncate">{p.name}</div>
                          <div className="text-[10.5px] font-mono text-[#7f8c8d]">
                            req {p.reqRam}Mi / lim {p.limRam}Mi
                          </div>
                        </div>
                        <span className={`px-1.5 py-0.5 rounded border font-mono text-[10px] font-bold shrink-0 ${qosBadge(p.qos)}`}>
                          {p.evicted ? 'Evicted' : p.qos}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleMemoryPressure(nodeId)}
                disabled={nodePods.filter((p) => !p.evicted).length === 0}
                className="mt-3 w-full inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded text-xs font-bold bg-[#fef5f4] dark:bg-[#3a2424] text-[#dc2626] dark:text-rose-300 border border-[#f5c6c1] dark:border-rose-900 hover:bg-[#fee2e2] disabled:opacity-40 cursor-pointer"
              >
                <Flame className="w-3.5 h-3.5" /> Gây áp lực RAM (Evict)
              </button>
            </div>
          );
        })}
      </div>

      {/* Pending queue + Event Log */}
      <div className="px-5 pb-5 space-y-3">
        {pendingPods.length > 0 && (
          <div className="p-3 rounded border border-[#d97706] bg-[#fef9e7] dark:bg-[#352e21] text-xs">
            <span className="font-bold text-[#b45309] dark:text-amber-300">Pending Queue ({pendingPods.length}): </span>
            {pendingPods.map((p) => `${p.name} (${p.reqRam}Mi)`).join(', ')}
          </div>
        )}
        <div className="rounded bg-[#1c1e21] text-[#d8dce0] p-3 font-mono text-[11.5px] space-y-1">
          <div className="text-[#7da9ff] font-bold">kube-scheduler &amp; kubelet Events:</div>
          {log.map((line, i) => (
            <div key={i} className="opacity-90">&gt; {line}</div>
          ))}
        </div>
      </div>
    </div>
  );
};
