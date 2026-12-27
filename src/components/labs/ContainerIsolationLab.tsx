import React, { useState } from 'react';
import { RotateCcw, Shield, Cpu, Layers, AlertTriangle, CheckCircle2 } from 'lucide-react';

export const ContainerIsolationLab: React.FC = () => {
  const [namespaces, setNamespaces] = useState({
    pid: true,
    mnt: true,
    net: true,
    user: true,
  });
  const [cpuLimit, setCpuLimit] = useState(1000); // millicores
  const [cpuDemand, setCpuDemand] = useState(750);
  const [ramLimit, setRamLimit] = useState(512); // MiB
  const [ramUsed, setRamUsed] = useState(256);
  const [overlayFiles, setOverlayFiles] = useState<string[]>([]);

  const isThrottled = cpuDemand > cpuLimit;
  const isOom = ramUsed > ramLimit;

  const handleWriteFile = () => {
    const candidates = [
      '/etc/nginx/nginx.conf (CoW từ lowerdir)',
      '/var/log/access.log (tạo mới ở upperdir)',
      '/tmp/session-cache.bin (tạo mới ở upperdir)',
      '/app/config.json (CoW từ lowerdir)',
    ];
    const next = candidates[overlayFiles.length % candidates.length];
    if (!overlayFiles.includes(next)) {
      setOverlayFiles((prev) => [next, ...prev]);
    }
  };

  const handleReset = () => {
    setNamespaces({ pid: true, mnt: true, net: true, user: true });
    setCpuLimit(1000);
    setCpuDemand(750);
    setRamLimit(512);
    setRamUsed(256);
    setOverlayFiles([]);
  };

  return (
    <div className="rounded border border-[#e5e5e5] dark:border-[#34383f] bg-white dark:bg-[#25282c] overflow-hidden">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-[#eeeeee] dark:border-[#34383f] bg-[#f8f9fa] dark:bg-[#1e2125]">
        <div className="flex items-center gap-2">
          <span className="font-mono text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-[#eef4ff] text-[#326ce5] border border-[#c6dafc] dark:bg-[#326ce5]/15 dark:text-[#7da9ff]">
            LAB 01 · CH 2–5
          </span>
          <h3 className="text-[15px] font-bold text-[#212529] dark:text-white">
            Container Isolation &amp; cgroups Playground
          </h3>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-semibold border border-[#dce1e6] dark:border-[#3a3f46] text-[#444444] dark:text-[#d8dce0] hover:border-[#326ce5] cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Reset
        </button>
      </div>

      <div className="p-5 grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Left: Linux Namespaces + OverlayFS */}
        <div className="space-y-4">
          <div className="rounded border border-[#eeeeee] dark:border-[#34383f] p-4 bg-[#fafafa] dark:bg-[#1e2125]">
            <div className="flex items-center gap-2 mb-3">
              <Shield className="w-4 h-4 text-[#326ce5]" />
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#212529] dark:text-white">
                1. Bật / Tắt Linux Namespaces
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  { id: 'pid', label: 'PID Namespace', off: 'Thấy hết process Host!' },
                  { id: 'mnt', label: 'Mount Namespace', off: 'Đọc được /etc trên Host!' },
                  { id: 'net', label: 'Network Namespace', off: 'Dùng chung port Host (hostNetwork)' },
                  { id: 'user', label: 'User Namespace', off: 'UID 0 = Root thật trên Host' },
                ] as const
              ).map((ns) => {
                const on = namespaces[ns.id];
                return (
                  <button
                    key={ns.id}
                    type="button"
                    onClick={() => setNamespaces((prev) => ({ ...prev, [ns.id]: !prev[ns.id] }))}
                    className={`text-left p-2.5 rounded border transition-colors cursor-pointer ${
                      on
                        ? 'bg-[#eef4ff] dark:bg-[#1e2d4d]/40 border-[#326ce5] text-[#1e3a8a] dark:text-[#dbeafe]'
                        : 'bg-[#fef5f4] dark:bg-[#3a2424]/40 border-[#e74c3c] text-[#991b1b] dark:text-rose-200'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span>{ns.label}</span>
                      <span className="font-mono text-[10px]">{on ? 'ON' : 'OFF'}</span>
                    </div>
                    <p className="text-[11px] mt-1 opacity-85">
                      {on ? 'Đã cô lập an toàn' : ns.off}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Simulated shell output inside container */}
            <div className="mt-3 rounded bg-[#1c1e21] text-[#d8dce0] p-3 font-mono text-[11.5px] leading-relaxed">
              <div className="text-[#7da9ff]">$ inside-container# ps aux &amp;&amp; id &amp;&amp; ip addr</div>
              <div>
                PIDs:{' '}
                {namespaces.pid
                  ? 'PID 1 (app-server) — chỉ thấy chính mình'
                  : 'PID 1 (systemd), PID 412 (sshd), PID 9821 (app-server) [RÒ RỈ HOST!]'}
              </div>
              <div>
                User:{' '}
                {namespaces.user
                  ? 'uid=0(root) → Host map uid=100000 (an toàn)'
                  : 'uid=0(root) → Host UID 0 (NGUY HIỂM!)'}
              </div>
              <div>
                Network:{' '}
                {namespaces.net
                  ? 'eth0: 10.244.0.12/24 (veth pair riêng)'
                  : 'eth0: 192.168.1.10 (dùng chung NIC máy chủ!)'}
              </div>
            </div>
          </div>

          {/* OverlayFS */}
          <div className="rounded border border-[#eeeeee] dark:border-[#34383f] p-4 bg-[#fafafa] dark:bg-[#1e2125]">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-[#d97706]" />
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#212529] dark:text-white">
                  2. OverlayFS Copy-on-Write
                </span>
              </div>
              <button
                type="button"
                onClick={handleWriteFile}
                className="px-2.5 py-1 rounded text-xs font-bold bg-[#326ce5] text-white hover:bg-[#1e4db7] cursor-pointer"
              >
                + Ghi file lúc runtime
              </button>
            </div>
            <div className="space-y-1.5 text-xs font-mono">
              <div className="p-2 rounded bg-[#fef9e7] dark:bg-[#352e21] border border-[#d97706] text-[#212529] dark:text-amber-100">
                <div className="font-bold">upperdir (Writable Layer — mất khi xóa container):</div>
                {overlayFiles.length === 0 ? (
                  <div className="text-[11px] opacity-75 mt-0.5">Chưa có file sửa đổi (0 KB)</div>
                ) : (
                  <ul className="mt-1 space-y-0.5 text-[11px]">
                    {overlayFiles.map((f) => (
                      <li key={f}>• {f}</li>
                    ))}
                  </ul>
                )}
              </div>
              <div className="p-2 rounded bg-[#eef4ff] dark:bg-[#1e2d4d]/40 border border-[#326ce5]/50 text-[#212529] dark:text-blue-100">
                lowerdir 2: App Layer (Read-Only · 28 MB · Shared)
              </div>
              <div className="p-2 rounded bg-[#dfe7ef] dark:bg-[#2c3035] border border-[#94a3b8] text-[#212529] dark:text-slate-200">
                lowerdir 1: Alpine Base Image (Read-Only · 7 MB · Shared)
              </div>
            </div>
          </div>
        </div>

        {/* Right: cgroups CPU & Memory */}
        <div className="rounded border border-[#eeeeee] dark:border-[#34383f] p-4 bg-[#fafafa] dark:bg-[#1e2125] flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Cpu className="w-4 h-4 text-[#326ce5]" />
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#212529] dark:text-white">
                3. Bộ điều khiển cgroups v2 (CPU vs Memory)
              </span>
            </div>

            {/* CPU Controls */}
            <div className="space-y-3 pb-4 border-b border-[#eeeeee] dark:border-[#34383f]">
              <div className="flex justify-between text-xs font-mono">
                <span className="font-bold text-[#212529] dark:text-white">CPU Limit: {cpuLimit}m</span>
                <span className="text-[#326ce5] font-bold">App Demand: {cpuDemand}m</span>
              </div>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <label className="space-y-1">
                  <span className="text-[#7f8c8d] font-mono">Đặt limits.cpu</span>
                  <input
                    type="range"
                    min={250}
                    max={2000}
                    step={250}
                    value={cpuLimit}
                    onChange={(e) => setCpuLimit(Number(e.target.value))}
                    className="w-full"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-[#7f8c8d] font-mono">Tải CPU thực tế</span>
                  <input
                    type="range"
                    min={250}
                    max={2000}
                    step={125}
                    value={cpuDemand}
                    onChange={(e) => setCpuDemand(Number(e.target.value))}
                    className="w-full"
                  />
                </label>
              </div>
              <div className="h-3 rounded bg-[#e5e7eb] dark:bg-[#2c3035] overflow-hidden">
                <div
                  className={`h-full transition-all ${isThrottled ? 'bg-[#d97706]' : 'bg-[#326ce5]'}`}
                  style={{ width: `${Math.min(100, (cpuDemand / cpuLimit) * 100)}%` }}
                />
              </div>
              <p className={`text-xs font-medium ${isThrottled ? 'text-[#b45309] dark:text-amber-300' : 'text-[#45670d] dark:text-emerald-400'}`}>
                {isThrottled
                  ? `CFS Throttled! Ứng dụng đòi ${cpuDemand}m nhưng bị cắt còn ${cpuLimit}m (latency p99 tăng, Pod vẫn sống).`
                  : `CPU ổn định (${Math.round((cpuDemand / cpuLimit) * 100)}% quota).`}
              </p>
            </div>

            {/* RAM Controls */}
            <div className="space-y-3 pt-4">
              <div className="flex justify-between text-xs font-mono">
                <span className="font-bold text-[#212529] dark:text-white">Memory Limit: {ramLimit} MiB</span>
                <span className={isOom ? 'text-[#e74c3c] font-bold' : 'text-[#45670d] font-bold'}>
                  RAM đang dùng: {ramUsed} MiB
                </span>
              </div>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <label className="space-y-1">
                  <span className="text-[#7f8c8d] font-mono">Đặt limits.memory</span>
                  <input
                    type="range"
                    min={256}
                    max={1024}
                    step={64}
                    value={ramLimit}
                    onChange={(e) => setRamLimit(Number(e.target.value))}
                    className="w-full"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-[#7f8c8d] font-mono">Bơm thêm RAM</span>
                  <input
                    type="range"
                    min={128}
                    max={1024}
                    step={64}
                    value={ramUsed}
                    onChange={(e) => setRamUsed(Number(e.target.value))}
                    className="w-full"
                  />
                </label>
              </div>
              <div className="h-3 rounded bg-[#e5e7eb] dark:bg-[#2c3035] overflow-hidden">
                <div
                  className={`h-full transition-all ${isOom ? 'bg-[#e74c3c]' : 'bg-[#45670d]'}`}
                  style={{ width: `${Math.min(100, (ramUsed / ramLimit) * 100)}%` }}
                />
              </div>
            </div>
          </div>

          {/* Live Status Banner */}
          <div
            className={`mt-5 p-3.5 rounded border flex items-start gap-2.5 text-xs ${
              isOom
                ? 'bg-[#fef5f4] dark:bg-[#3a2424]/50 border-[#e74c3c] text-[#991b1b] dark:text-rose-200'
                : 'bg-[#eef7ee] dark:bg-[#233126]/60 border-[#45670d] text-[#212529] dark:text-emerald-100'
            }`}
          >
            {isOom ? (
              <AlertTriangle className="w-4 h-4 text-[#e74c3c] shrink-0 mt-0.5" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-[#45670d] shrink-0 mt-0.5" />
            )}
            <div>
              <div className="font-bold">
                {isOom
                  ? 'CONTAINER BỊ GIẾT: OOMKilled (Exit Code 137)'
                  : 'Container State: Running (Healthy)'}
              </div>
              <p className="mt-1 opacity-90 leading-relaxed">
                {isOom
                  ? `Tiến trình cấp phát ${ramUsed} MiB vượt trần cgroups memory.max (${ramLimit} MiB). Linux OOM Killer gửi SIGKILL ngay lập tức!`
                  : 'Tài nguyên nằm trong ngưỡng cgroups cho phép. Thử kéo "Bơm thêm RAM" vượt Memory Limit để quan sát OOM Killer.'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
