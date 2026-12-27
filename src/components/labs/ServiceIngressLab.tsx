import React, { useState } from 'react';
import { Send, Activity } from 'lucide-react';

interface PodNode {
  id: string;
  service: 'api' | 'shop';
  ip: string;
  ready: boolean;
  hits: number;
}

export const ServiceIngressLab: React.FC = () => {
  const [pods, setPods] = useState<PodNode[]>([
    { id: 'api-pod-1', service: 'api', ip: '10.244.1.11', ready: true, hits: 0 },
    { id: 'api-pod-2', service: 'api', ip: '10.244.2.12', ready: true, hits: 0 },
    { id: 'shop-pod-1', service: 'shop', ip: '10.244.1.21', ready: true, hits: 0 },
    { id: 'shop-pod-2', service: 'shop', ip: '10.244.2.22', ready: true, hits: 0 },
  ]);
  const [route, setRoute] = useState<'/api/orders' | '/shop/cart'>('/api/orders');
  const [rrIndex, setRrIndex] = useState(0);
  const [history, setHistory] = useState<string[]>([
    'Mẹo: Thử tắt Readiness Probe của api-pod-2 rồi bấm "Gửi HTTP Request" — Service sẽ tự gỡ nó khỏi EndpointSlice để giữ 0% lỗi!',
  ]);

  const toggleReady = (id: string) => {
    setPods((prev) => prev.map((p) => (p.id === id ? { ...p, ready: !p.ready } : p)));
  };

  const sendRequest = () => {
    const svc = route.startsWith('/api') ? 'api' : 'shop';
    const healthy = pods.filter((p) => p.service === svc && p.ready);
    if (healthy.length === 0) {
      setHistory((prev) => [
        `503 Service Unavailable — GET ${route} → Service ${svc}-svc có 0 Endpoints khỏe mạnh!`,
        ...prev.slice(0, 7),
      ]);
      return;
    }
    const target = healthy[rrIndex % healthy.length];
    setRrIndex((i) => i + 1);
    setPods((prev) => prev.map((p) => (p.id === target.id ? { ...p, hits: p.hits + 1 } : p)));
    setHistory((prev) => [
      `200 OK — GET ${route} → Ingress(TLS) → ${svc}-svc(ClusterIP) → ${target.id} (${target.ip})`,
      ...prev.slice(0, 7),
    ]);
  };

  return (
    <div className="rounded border border-[#e5e5e5] dark:border-[#34383f] bg-white dark:bg-[#25282c] overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-[#eeeeee] dark:border-[#34383f] bg-[#f8f9fa] dark:bg-[#1e2125]">
        <div className="flex items-center gap-2">
          <span className="font-mono text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-[#eef4ff] text-[#326ce5] border border-[#c6dafc] dark:bg-[#326ce5]/15 dark:text-[#7da9ff]">
            LAB 03 · CH 8, 9 &amp; 13
          </span>
          <h3 className="text-[15px] font-bold text-[#212529] dark:text-white">
            Ingress, Service Endpoints &amp; Readiness Probe Router
          </h3>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={route}
            onChange={(e) => setRoute(e.target.value as '/api/orders' | '/shop/cart')}
            className="px-2.5 py-1 rounded border border-[#dce1e6] dark:border-[#3a3f46] bg-white dark:bg-[#25282c] text-xs font-mono text-[#212529] dark:text-white"
          >
            <option value="/api/orders">GET https://shop.io/api/orders</option>
            <option value="/shop/cart">GET https://shop.io/shop/cart</option>
          </select>
          <button
            type="button"
            onClick={sendRequest}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#326ce5] text-white text-xs font-bold hover:bg-[#1e4db7] cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" /> Gửi HTTP Request
          </button>
        </div>
      </div>

      <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
        {(['api', 'shop'] as const).map((svc) => {
          const group = pods.filter((p) => p.service === svc);
          const readyCount = group.filter((p) => p.ready).length;
          return (
            <div key={svc} className="rounded border border-[#e5e5e5] dark:border-[#34383f] p-4 bg-[#fafafa] dark:bg-[#1e2125]">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <div className="text-xs font-mono font-bold text-[#326ce5] uppercase">
                    Service: {svc}-svc (ClusterIP)
                  </div>
                  <div className="text-[11px] font-mono text-[#7f8c8d]">
                    Route: /{svc}/* · EndpointSlice: {readyCount}/{group.length} Ready
                  </div>
                </div>
                <span
                  className={`px-2 py-0.5 rounded text-[11px] font-mono font-bold ${
                    readyCount > 0 ? 'bg-[#eef7ee] text-[#45670d]' : 'bg-[#fef5f4] text-[#dc2626]'
                  }`}
                >
                  {readyCount > 0 ? 'HEALTHY' : '503 DOWN'}
                </span>
              </div>
              <div className="space-y-2">
                {group.map((p) => (
                  <div
                    key={p.id}
                    className={`p-3 rounded border flex items-center justify-between gap-2 ${
                      p.ready
                        ? 'bg-white dark:bg-[#25282c] border-[#45670d]/50'
                        : 'bg-[#fef5f4] dark:bg-[#3a2424]/40 border-[#e74c3c]'
                    }`}
                  >
                    <div>
                      <div className="font-mono text-xs font-bold text-[#212529] dark:text-white">{p.id}</div>
                      <div className="font-mono text-[11px] text-[#7f8c8d]">
                        {p.ip} · Hits: <strong className="text-[#326ce5] tabular-nums">{p.hits}</strong>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleReady(p.id)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-bold cursor-pointer ${
                        p.ready
                          ? 'bg-[#eef7ee] text-[#45670d] border border-[#45670d]/40'
                          : 'bg-[#e74c3c] text-white'
                      }`}
                    >
                      <Activity className="w-3 h-3" />
                      {p.ready ? 'Readiness: PASS' : 'Readiness: FAIL'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <div className="px-5 pb-5">
        <div className="rounded bg-[#1c1e21] text-[#d8dce0] p-3 font-mono text-[11.5px] space-y-1">
          <div className="text-[#7da9ff] font-bold">Ingress &amp; kube-proxy Access Log:</div>
          {history.map((h, i) => (
            <div key={i} className={h.startsWith('503') ? 'text-rose-400' : 'text-emerald-300'}>
              {h}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
