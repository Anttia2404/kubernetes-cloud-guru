import React, { useEffect, useState } from 'react';
import { StepVisualId } from '../../types';

interface K8sVisualProps {
  visualId: StepVisualId;
}

/**
 * Editorial white plate wrapper inspired by Refactoring.Guru — stays pure #ffffff even in Dark Mode
 * so every diagram looks like a sharp printed technical book figure.
 */
const RgPlate: React.FC<{
  title: string;
  caption: string;
  controls?: React.ReactNode;
  children: React.ReactNode;
}> = ({ title, caption, controls, children }) => (
  <figure className="my-5 rounded border border-[#e5e5e5] dark:border-[#34383f] bg-white dark:bg-[#25282c] overflow-hidden">
    <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-[#ecf0f1] dark:border-[#34383f] bg-[#f8f9fa] dark:bg-[#22252a]">
      <div className="flex items-center gap-2 min-w-0">
        <span className="font-mono text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-[#eef4ff] text-[#326ce5] border border-[#c6dafc] dark:bg-[#326ce5]/15 dark:text-[#7da9ff] dark:border-[#326ce5]/35 shrink-0">
          MINH HỌA TƯƠNG TÁC
        </span>
        <span className="text-[13px] font-bold text-[#212529] dark:text-white truncate">
          {title}
        </span>
      </div>
      {controls && <div className="flex flex-wrap items-center gap-1.5">{controls}</div>}
    </div>
    <div className="bg-white p-4 sm:p-5 flex justify-center overflow-x-auto">{children}</div>
    <figcaption className="px-4 py-2 border-t border-[#ecf0f1] dark:border-[#34383f] bg-[#fafafa] dark:bg-[#22252a] text-[12px] italic text-[#888888] dark:text-[#9aa3ad] text-center">
      {caption}
    </figcaption>
  </figure>
);

const btnCls = (active: boolean) =>
  `px-2.5 py-1 rounded text-xs font-bold transition-colors cursor-pointer ${
    active
      ? 'bg-[#326ce5] text-white'
      : 'bg-white dark:bg-[#2c3035] text-[#444444] dark:text-[#d8dce0] border border-[#dce1e6] dark:border-[#3a3f46] hover:border-[#326ce5]'
  }`;

/* 1. VM vs Container + Live Boot Race Animation */
const VmVsContainerVisual: React.FC = () => {
  const [mode, setMode] = useState<'compare' | 'boot'>('compare');
  const [raceTick, setRaceTick] = useState(100);
  const [racing, setRacing] = useState(false);

  useEffect(() => {
    if (!racing) return;
    const t = window.setInterval(() => {
      setRaceTick((prev) => {
        if (prev >= 100) {
          setRacing(false);
          return 100;
        }
        return prev + 4;
      });
    }, 90);
    return () => window.clearInterval(t);
  }, [racing]);

  const startRace = () => {
    setMode('boot');
    setRaceTick(0);
    setRacing(true);
  };

  const containerPct = Math.min(100, raceTick * 12);
  const vmPct = Math.min(100, raceTick);

  return (
    <RgPlate
      title="Kiến trúc Virtual Machine vs Container"
      caption="Container loại bỏ hoàn toàn Guest OS nên khởi động trong ~100ms và nhẹ hơn VM hàng chục lần."
      controls={
        <>
          <button type="button" onClick={() => setMode('compare')} className={btnCls(mode === 'compare')}>
            So sánh tầng lớp
          </button>
          <button type="button" onClick={() => setMode('boot')} className={btnCls(mode === 'boot')}>
            Tốc độ Boot &amp; RAM
          </button>
          <button
            type="button"
            onClick={startRace}
            className="px-2.5 py-1 rounded text-xs font-bold bg-[#45670d] hover:bg-[#3a570b] text-white cursor-pointer transition-colors"
          >
            {racing ? 'Đang đua...' : '▶ Đua tốc độ Boot'}
          </button>
        </>
      }
    >
      {mode === 'compare' ? (
        <svg viewBox="0 0 680 220" className="w-full max-w-[660px]">
          <text x="165" y="20" textAnchor="middle" fontSize="13" fontWeight="700" fill="#2c3e50">Virtual Machine (Hypervisor)</text>
          <rect x="30" y="32" width="270" height="170" rx="6" fill="#fafafa" stroke="#2c3e50" strokeWidth="2" />
          <rect x="44" y="166" width="242" height="24" rx="3" fill="#dfe7ef" stroke="#2c3e50" strokeWidth="1.5" />
          <text x="165" y="182" textAnchor="middle" fontSize="11" fontWeight="700" fill="#2c3e50">Host Hardware + Hypervisor</text>
          {[44, 170].map((x, i) => (
            <g key={x}>
              <rect x={x} y="114" width="116" height="44" rx="4" fill="#fef5f4" stroke="#e74c3c" strokeWidth="1.8" />
              <text x={x + 58} y="134" textAnchor="middle" fontSize="11" fontWeight="700" fill="#e74c3c">Guest OS {i + 1}</text>
              <text x={x + 58} y="149" textAnchor="middle" fontSize="9.5" fill="#7f8c8d">~2 GB RAM</text>
              <rect x={x} y="48" width="116" height="58" rx="4" fill="#ffffff" stroke="#2c3e50" strokeWidth="1.6" />
              <circle cx={x + 14} cy="60" r="3" fill="#f59e0b" className="rg-led-blink" />
              <text x={x + 58} y="74" textAnchor="middle" fontSize="11" fontWeight="700" fill="#2c3e50">App {i + 1} + Libs</text>
              <text x={x + 58} y="92" textAnchor="middle" fontSize="9.5" fill="#666">Boot: ~60 giây</text>
            </g>
          ))}

          <text x="515" y="20" textAnchor="middle" fontSize="13" fontWeight="700" fill="#326ce5">Containers (Shared Host Linux Kernel)</text>
          <rect x="380" y="32" width="270" height="170" rx="6" fill="#fafafa" stroke="#326ce5" strokeWidth="2.2" />
          <rect x="394" y="152" width="242" height="38" rx="4" fill="#eef4ff" stroke="#326ce5" strokeWidth="1.8" />
          <text x="515" y="170" textAnchor="middle" fontSize="11" fontWeight="700" fill="#326ce5">Host OS Kernel + containerd</text>
          <text x="515" y="184" textAnchor="middle" fontSize="9.5" fill="#444">Namespaces + cgroups</text>
          {[394, 478, 562].map((x, i) => (
            <g key={x}>
              <rect x={x} y="50" width="74" height="92" rx="4" fill="#eef7ee" stroke="#45670d" strokeWidth="1.8" />
              <circle cx={x + 12} cy="62" r="3" fill="#45670d" className={i % 2 === 0 ? 'rg-led-blink' : 'rg-led-blink-delay'} />
              <text x={x + 37} y="82" textAnchor="middle" fontSize="11" fontWeight="700" fill="#2c3e50">App {i + 1}</text>
              <text x={x + 37} y="102" textAnchor="middle" fontSize="9.5" fill="#45670d">~30 MB</text>
              <text x={x + 37} y="122" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#326ce5">~120ms</text>
            </g>
          ))}
        </svg>
      ) : (
        <svg viewBox="0 0 680 185" className="w-full max-w-[660px]">
          <text x="24" y="28" fontSize="12" fontWeight="700" fill="#2c3e50">
            Mô phỏng đường đua khởi động (bấm "▶ Đua tốc độ Boot" ở trên)
          </text>
          <text x="24" y="64" fontSize="11" fontWeight="700" fill="#e74c3c">VM ({((vmPct / 100) * 60).toFixed(1)}s)</text>
          <rect x="130" y="48" width="510" height="24" rx="5" fill="#f1f5f9" stroke="#e2e8f0" strokeWidth="1.2" />
          <rect x="130" y="48" width={(vmPct / 100) * 510} height="24" rx="5" fill="#fef5f4" stroke="#e74c3c" strokeWidth="1.8" style={{ transition: 'width 90ms linear' }} />
          <text x="142" y="64" fontSize="10.5" fontFamily="monospace" fill="#c0392b">
            {vmPct < 30 ? 'Boot BIOS...' : vmPct < 65 ? 'Nạp Guest Kernel...' : vmPct < 95 ? 'Khởi chạy systemd...' : '✓ Sẵn sàng (60.0s)'}
          </text>

          <text x="24" y="108" fontSize="11" fontWeight="700" fill="#326ce5">Container</text>
          <rect x="130" y="92" width="510" height="24" rx="5" fill="#f1f5f9" stroke="#e2e8f0" strokeWidth="1.2" />
          <rect x="130" y="92" width={(containerPct / 100) * 510} height="24" rx="5" fill="#326ce5" style={{ transition: 'width 90ms linear' }} />
          <text x="144" y="108" fontSize="11" fontFamily="monospace" fontWeight="700" fill={containerPct > 40 ? '#ffffff' : '#326ce5'}>
            {containerPct >= 100 ? '✓ READY trong 0.15s — clone() + exec() nhanh hơn ~400x!' : 'clone()...'}
          </text>

          <text x="24" y="154" fontSize="11" fill="#555">
            Đánh đổi: VM cách ly phần cứng mạnh hơn (Guest Kernel riêng); Container siêu nhẹ nhưng chia sẻ chung Host Kernel.
          </text>
        </svg>
      )}
    </RgPlate>
  );
};

/* 2. Linux Namespaces */
const NamespacesVisual: React.FC = () => {
  const [selected, setSelected] = useState<'pid' | 'mnt' | 'net' | 'user'>('pid');
  const details: Record<typeof selected, { host: string; inside: string; desc: string }> = {
    pid: {
      host: 'Host thấy: PID 1 (systemd), ..., PID 48219 (nginx)',
      inside: 'Container chỉ thấy: PID 1 (nginx) — không thấy tiến trình host!',
      desc: 'PID Namespace đánh số lại tiến trình từ 1. Nếu PID 1 không xử lý SIGTERM, `docker stop` sẽ phải đợi timeout rồi SIGKILL.',
    },
    mnt: {
      host: 'Host thấy: /etc, /home, /var/lib/containerd/...',
      inside: 'Container chỉ thấy: / (rootfs ảnh Alpine/Debian qua pivot_root)',
      desc: 'Mount Namespace cô lập cây thư mục. Container không thể truy cập file của máy chủ trừ khi được bind-mount chủ đích.',
    },
    net: {
      host: 'Host có: eth0 (192.168.1.10), cni0 (10.244.0.1)',
      inside: 'Container có: lo (127.0.0.1) + eth0 riêng (10.244.0.15)',
      desc: 'Network Namespace cấp bảng định tuyến, iptables và port 80/443 hoàn toàn độc lập — nhiều container cùng mở port 80 không đụng nhau.',
    },
    user: {
      host: 'Host map thành: UID 100000 (user thường, không có quyền root)',
      inside: 'Container tưởng mình là: UID 0 (root trong hộp cát)',
      desc: 'User Namespace giảm thiểu rủi ro Container Breakout: dù trong container là root, ra tới Host Kernel chỉ là user không đặc quyền.',
    },
  };
  const info = details[selected];
  return (
    <RgPlate
      title="Linux Namespaces — Góc nhìn Host vs Góc nhìn bên trong Container"
      caption={info.desc}
      controls={(['pid', 'mnt', 'net', 'user'] as const).map((ns) => (
        <button key={ns} type="button" onClick={() => setSelected(ns)} className={btnCls(selected === ns)}>
          {ns.toUpperCase()} NS
        </button>
      ))}
    >
      <svg viewBox="0 0 680 185" className="w-full max-w-[660px]">
        <rect x="20" y="24" width="290" height="136" rx="6" fill="#f8f9fa" stroke="#2c3e50" strokeWidth="2" />
        <text x="165" y="48" textAnchor="middle" fontSize="12" fontWeight="700" fill="#2c3e50">Góc nhìn Host (Root Namespace)</text>
        <rect x="36" y="66" width="258" height="72" rx="4" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
        <text x="165" y="106" textAnchor="middle" fontSize="10.5" fontFamily="monospace" fill="#2c3e50">{info.host}</text>

        <path d="M312 92 L368 92" stroke="#326ce5" strokeWidth="2.5" className="rg-flow-dash" />
        <polygon points="366,87 376,92 366,97" fill="#326ce5" />
        <rect x="318" y="64" width="52" height="18" rx="4" fill="#eef4ff" stroke="#326ce5" strokeWidth="1" />
        <text x="344" y="76" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#326ce5">unshare</text>

        <rect x="378" y="24" width="282" height="136" rx="6" fill="#eef4ff" stroke="#326ce5" strokeWidth="2.2" />
        <text x="519" y="48" textAnchor="middle" fontSize="12" fontWeight="700" fill="#326ce5">Bên trong Container ({selected.toUpperCase()})</text>
        <rect x="394" y="66" width="250" height="72" rx="4" fill="#ffffff" stroke="#326ce5" strokeWidth="1.5" />
        <text x="519" y="106" textAnchor="middle" fontSize="10.5" fontFamily="monospace" fill="#1e3a8a">{info.inside}</text>
      </svg>
    </RgPlate>
  );
};

/* 3. cgroups CPU Throttling vs RAM OOM */
const CgroupsOomVisual: React.FC = () => {
  const [cpuDemand, setCpuDemand] = useState(80);
  const [ramUsage, setRamUsage] = useState(320);
  const cpuLimit = 100;
  const ramLimit = 512;
  const cpuThrottled = cpuDemand > cpuLimit;
  const oomKilled = ramUsage > ramLimit;

  return (
    <RgPlate
      title="Linux cgroups v2: CPU Throttling vs Memory OOMKiller"
      caption="Kéo thanh CPU vượt 100% chỉ làm chậm tiến trình (Throttled); kéo RAM vượt 512 MiB sẽ kích hoạt OOMKilled (Exit 137) ngay lập tức!"
      controls={
        <div className="flex flex-wrap items-center gap-3 text-xs font-mono">
          <label className="flex items-center gap-1.5 text-[#212529] dark:text-[#d8dce0]">
            CPU: {cpuDemand}%
            <input type="range" min={20} max={180} value={cpuDemand} onChange={(e) => setCpuDemand(Number(e.target.value))} className="w-20" />
          </label>
          <label className="flex items-center gap-1.5 text-[#212529] dark:text-[#d8dce0]">
            RAM: {ramUsage}Mi
            <input type="range" min={128} max={640} step={32} value={ramUsage} onChange={(e) => setRamUsage(Number(e.target.value))} className="w-20" />
          </label>
        </div>
      }
    >
      <svg viewBox="0 0 680 175" className="w-full max-w-[660px]">
        {/* CPU */}
        <rect x="20" y="20" width="305" height="135" rx="6" fill="#fafafa" stroke={cpuThrottled ? '#d97706' : '#2c3e50'} strokeWidth="2" />
        <text x="36" y="44" fontSize="12" fontWeight="700" fill="#2c3e50">CPU Limit: 1000m (100%)</text>
        <rect x="36" y="62" width="270" height="28" rx="4" fill="#eeeeee" />
        <rect x="36" y="62" width={Math.min(270, (cpuDemand / 180) * 270)} height="28" rx="4" fill={cpuThrottled ? '#f59e0b' : '#326ce5'} />
        <line x1={36 + (100 / 180) * 270} y1="54" x2={36 + (100 / 180) * 270} y2="98" stroke="#e74c3c" strokeWidth="2.2" strokeDasharray="4 2" />
        <text x="36" y="122" fontSize="11" fontWeight="700" fill={cpuThrottled ? '#b45309' : '#45670d'}>
          {cpuThrottled ? 'CFS THROTTLED: Chờ chu kỳ 100ms tiếp theo' : 'OK: Đủ ngân sách CPU'}
        </text>
        <text x="36" y="140" fontSize="10" fill="#666">Compressible resource — KHÔNG làm chết Pod</text>

        {/* RAM */}
        <rect x="355" y="20" width="305" height="135" rx="6" fill={oomKilled ? '#fef5f4' : '#fafafa'} stroke={oomKilled ? '#e74c3c' : '#2c3e50'} strokeWidth="2" />
        <text x="371" y="44" fontSize="12" fontWeight="700" fill="#2c3e50">Memory Limit: 512 MiB</text>
        <rect x="371" y="62" width="270" height="28" rx="4" fill="#eeeeee" />
        <rect x="371" y="62" width={Math.min(270, (ramUsage / 640) * 270)} height="28" rx="4" fill={oomKilled ? '#e74c3c' : '#45670d'} />
        <line x1={371 + (512 / 640) * 270} y1="54" x2={371 + (512 / 640) * 270} y2="98" stroke="#e74c3c" strokeWidth="2.2" strokeDasharray="4 2" />
        <text x="371" y="122" fontSize="11" fontWeight="700" fill={oomKilled ? '#dc2626' : '#45670d'}>
          {oomKilled ? 'OOMKilled! Kernel gửi SIGKILL (Exit 137)' : `OK: Đang dùng ${ramUsage} / 512 MiB`}
        </text>
        <text x="371" y="140" fontSize="10" fill="#666">Incompressible resource — Vượt trần là bị giết</text>
      </svg>
    </RgPlate>
  );
};

/* 4. veth pair + Bridge + NAT */
const VethBridgeVisual: React.FC = () => {
  const [flow, setFlow] = useState<'local' | 'internet'>('local');
  return (
    <RgPlate
      title="Đường đi gói tin qua veth pair, Linux Bridge và NAT"
      caption={
        flow === 'local'
          ? 'Giao tiếp giữa 2 container trên cùng Host chỉ đi qua tầng L2 Linux Bridge (cni0) — độ trễ cực thấp.'
          : 'Gói tin ra Internet được iptables/nftables thực hiện MASQUERADE (SNAT) đổi thành IP của Host eth0.'
      }
      controls={
        <>
          <button type="button" onClick={() => setFlow('local')} className={btnCls(flow === 'local')}>
            Pod A → Pod B (cùng Host)
          </button>
          <button type="button" onClick={() => setFlow('internet')} className={btnCls(flow === 'internet')}>
            Pod A → Internet (NAT)
          </button>
        </>
      }
    >
      <svg viewBox="0 0 680 215" className="w-full max-w-[660px]">
        <rect x="28" y="20" width="156" height="68" rx="6" fill="#eef4ff" stroke="#326ce5" strokeWidth="2" />
        <text x="106" y="45" textAnchor="middle" fontSize="12" fontWeight="700" fill="#2c3e50">Container A</text>
        <text x="106" y="66" textAnchor="middle" fontSize="10.5" fontFamily="monospace" fill="#326ce5">eth0: 10.244.0.2</text>

        <rect x="262" y="20" width="156" height="68" rx="6" fill="#eef7ee" stroke="#45670d" strokeWidth="2" />
        <text x="340" y="45" textAnchor="middle" fontSize="12" fontWeight="700" fill="#2c3e50">Container B</text>
        <text x="340" y="66" textAnchor="middle" fontSize="10.5" fontFamily="monospace" fill="#45670d">eth0: 10.244.0.3</text>

        <rect x="504" y="132" width="148" height="60" rx="6" fill="#fef9e7" stroke="#d97706" strokeWidth="2" />
        <text x="578" y="158" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#2c3e50">Host eth0 + NAT</text>
        <text x="578" y="176" textAnchor="middle" fontSize="10" fontFamily="monospace" fill="#b45309">192.168.1.50 → Web</text>

        <rect x="118" y="132" width="234" height="60" rx="6" fill="#f8f9fa" stroke="#2c3e50" strokeWidth="2.2" />
        <text x="235" y="158" textAnchor="middle" fontSize="12" fontWeight="700" fill="#2c3e50">Linux Bridge (cni0 / docker0)</text>
        <text x="235" y="176" textAnchor="middle" fontSize="10" fontFamily="monospace" fill="#666">Gateway: 10.244.0.1</text>

        {/* Static cables */}
        <path d="M106 88 L106 162 L118 162" fill="none" stroke="#94a3b8" strokeWidth="2" />
        <path d="M340 88 L340 132" fill="none" stroke="#94a3b8" strokeWidth="2" />
        <path d="M352 162 L504 162" fill="none" stroke="#94a3b8" strokeWidth="2" />

        {/* Active animated flow + Real Moving Packet Orbs */}
        {flow === 'local' ? (
          <>
            <path d="M106 88 L106 162 L340 162 L340 88" fill="none" stroke="#326ce5" strokeWidth="3" className="rg-flow-dash" />
            {[0, 0.9].map((d) => (
              <circle key={`loc-${d}`} r="5" fill="#326ce5" stroke="#ffffff" strokeWidth="1.6">
                <animateMotion dur="1.8s" begin={`${d}s`} repeatCount="indefinite" path="M106 88 L106 162 L340 162 L340 88" />
              </circle>
            ))}
          </>
        ) : (
          <>
            <path d="M106 88 L106 162 L504 162" fill="none" stroke="#d97706" strokeWidth="3" className="rg-flow-dash" />
            {[0, 0.9].map((d) => (
              <circle key={`nat-${d}`} r="5" fill="#d97706" stroke="#ffffff" strokeWidth="1.6">
                <animateMotion dur="1.8s" begin={`${d}s`} repeatCount="indefinite" path="M106 88 L106 162 L504 162" />
              </circle>
            ))}
          </>
        )}
        <text x="72" y="116" fontSize="9.5" fontFamily="monospace" fill="#326ce5">vethA</text>
        <text x="350" y="116" fontSize="9.5" fontFamily="monospace" fill="#45670d">vethB</text>
      </svg>
    </RgPlate>
  );
};

/* 5. OverlayFS Copy-on-Write */
const OverlayFsVisual: React.FC = () => {
  const [edited, setEdited] = useState(false);
  return (
    <RgPlate
      title="OverlayFS Copy-on-Write (lowerdir vs upperdir)"
      caption={
        edited
          ? 'Khi ứng dụng sửa `/etc/nginx.conf`, OverlayFS copy bản sao lên upperdir (Writable) rồi mới sửa — image gốc ở lowerdir hoàn toàn nguyên vẹn!'
          : 'Mặc định mọi file đều được đọc trực tiếp từ các lớp Image chỉ đọc (lowerdir) dùng chung giữa nhiều container.'
      }
      controls={
        <button type="button" onClick={() => setEdited((v) => !v)} className={btnCls(edited)}>
          {edited ? 'Reset Container' : 'Ghi đè /etc/nginx.conf'}
        </button>
      }
    >
      <svg viewBox="0 0 680 205" className="w-full max-w-[660px]">
        <rect x="40" y="20" width="380" height="44" rx="5" fill="#fef9e7" stroke="#d97706" strokeWidth="2" />
        <text x="58" y="46" fontSize="11.5" fontWeight="700" fill="#2c3e50">Writable Container Layer (upperdir)</text>
        {edited && (
          <g>
            <rect x="275" y="29" width="132" height="26" rx="4" fill="#ffffff" stroke="#d97706" strokeWidth="1.6" />
            <text x="341" y="46" textAnchor="middle" fontSize="10" fontFamily="monospace" fontWeight="700" fill="#b45309">nginx.conf (v2)</text>
          </g>
        )}

        <rect x="40" y="82" width="380" height="44" rx="5" fill="#eef4ff" stroke="#326ce5" strokeWidth="2" />
        <text x="58" y="108" fontSize="11.5" fontWeight="700" fill="#2c3e50">Image Layer 2 — Nginx (lowerdir R/O)</text>
        <rect x="275" y="91" width="132" height="26" rx="4" fill="#ffffff" stroke="#326ce5" strokeWidth="1.5" />
        <text x="341" y="108" textAnchor="middle" fontSize="10" fontFamily="monospace" fill="#326ce5">nginx.conf (gốc)</text>

        <rect x="40" y="142" width="380" height="40" rx="5" fill="#dfe7ef" stroke="#2c3e50" strokeWidth="1.8" />
        <text x="58" y="166" fontSize="11.5" fontWeight="700" fill="#2c3e50">Image Layer 1 — Alpine Base (lowerdir R/O)</text>

        {edited && <path d="M341 91 L341 55" stroke="#d97706" strokeWidth="2.5" className="rg-flow-dash" />}

        {/* Merged View */}
        <rect x="466" y="42" width="186" height="120" rx="7" fill="#eef7ee" stroke="#45670d" strokeWidth="2.2" />
        <text x="559" y="68" textAnchor="middle" fontSize="12" fontWeight="700" fill="#45670d">Merged View (/)</text>
        <text x="559" y="96" textAnchor="middle" fontSize="10.5" fontFamily="monospace" fill="#2c3e50">
          /etc/nginx.conf
        </text>
        <text x="559" y="118" textAnchor="middle" fontSize="10.5" fontWeight="700" fill={edited ? '#b45309' : '#326ce5'}>
          {edited ? '→ Đọc từ upperdir (v2)' : '→ Đọc từ lowerdir (gốc)'}
        </text>
        <text x="559" y="142" textAnchor="middle" fontSize="9.5" fill="#555">Xóa container = mất upperdir</text>
        <path d="M422 102 L464 102" stroke="#2c3e50" strokeWidth="2" className="rg-flow-dash" />
      </svg>
    </RgPlate>
  );
};

/* 6. Control Plane Reconciliation Flow + Auto-Play Loop */
const ControlPlaneVisual: React.FC = () => {
  const [step, setStep] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const steps = [
    { label: '1. kubectl apply', text: 'Bạn gửi YAML Deployment (replicas: 3) tới kube-apiserver; API Server xác thực rồi ghi vào etcd.' },
    { label: '2. Controller', text: 'Deployment/ReplicaSet Controller thấy thực tế 0 < 3 nên tạo 3 đối tượng Pod (chưa có nodeName) qua API Server.' },
    { label: '3. Scheduler', text: 'kube-scheduler quét các Pod chưa có Node, chấm điểm CPU/RAM và gán `nodeName: worker-2`.' },
    { label: '4. kubelet', text: 'kubelet trên worker-2 thấy Pod được giao cho mình liền gọi containerd kéo Image và khởi chạy container!' },
  ];

  useEffect(() => {
    if (!autoPlay) return;
    const t = window.setInterval(() => setStep((s) => (s + 1) % 4), 2400);
    return () => window.clearInterval(t);
  }, [autoPlay]);

  return (
    <RgPlate
      title="Vòng lặp Control Plane khi bạn chạy `kubectl apply`"
      caption={steps[step].text}
      controls={
        <>
          <button
            type="button"
            onClick={() => setAutoPlay((v) => !v)}
            className="px-2.5 py-1 rounded text-xs font-bold bg-[#45670d] text-white cursor-pointer"
          >
            {autoPlay ? '⏸ Dừng' : '▶ Tự chạy'}
          </button>
          {steps.map((s, idx) => (
            <button
              key={s.label}
              type="button"
              onClick={() => {
                setAutoPlay(false);
                setStep(idx);
              }}
              className={btnCls(step === idx)}
            >
              {s.label}
            </button>
          ))}
        </>
      }
    >
      <svg viewBox="0 0 680 190" className="w-full max-w-[660px]">
        {/* API Server center */}
        <rect x="252" y="64" width="176" height="58" rx="7" fill={step === 0 ? '#326ce5' : '#eef4ff'} stroke="#326ce5" strokeWidth="2.4" />
        <text x="340" y="90" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={step === 0 ? '#ffffff' : '#1e3a8a'}>kube-apiserver</text>
        <text x="340" y="108" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill={step === 0 ? '#dbeafe' : '#326ce5'}>Cổng giao tiếp duy nhất</text>

        {/* kubectl */}
        <rect x="20" y="72" width="110" height="42" rx="6" fill="#dfe7ef" stroke="#2c3e50" strokeWidth="2" />
        <text x="75" y="97" textAnchor="middle" fontSize="11" fontWeight="700" fill="#2c3e50">kubectl</text>

        {/* etcd */}
        <rect x="285" y="146" width="110" height="34" rx="6" fill="#f1f3f5" stroke="#2c3e50" strokeWidth="2" />
        <text x="340" y="167" textAnchor="middle" fontSize="11" fontWeight="700" fill="#2c3e50">etcd (DB)</text>

        {/* Controller Manager */}
        <rect x="132" y="10" width="166" height="36" rx="6" fill={step === 1 ? '#fef9e7' : '#fafafa'} stroke={step === 1 ? '#d97706' : '#2c3e50'} strokeWidth="2" />
        <text x="215" y="32" textAnchor="middle" fontSize="11" fontWeight="700" fill="#2c3e50">Controller Manager</text>

        {/* Scheduler */}
        <rect x="382" y="10" width="156" height="36" rx="6" fill={step === 2 ? '#fef9e7' : '#fafafa'} stroke={step === 2 ? '#d97706' : '#2c3e50'} strokeWidth="2" />
        <text x="460" y="32" textAnchor="middle" fontSize="11" fontWeight="700" fill="#2c3e50">kube-scheduler</text>

        {/* Worker Node kubelet */}
        <rect x="520" y="64" width="140" height="58" rx="6" fill={step === 3 ? '#eef7ee' : '#fafafa'} stroke={step === 3 ? '#45670d' : '#2c3e50'} strokeWidth="2.2" />
        <circle cx="536" cy="80" r="3.2" fill="#45670d" className="rg-led-blink" />
        <text x="590" y="90" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#2c3e50">Worker kubelet</text>
        <text x="590" y="108" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#45670d">→ containerd</text>

        {/* Connections + Real Packet Orbs */}
        <line x1="130" y1="93" x2="252" y2="93" stroke={step === 0 ? '#326ce5' : '#94a3b8'} strokeWidth={step === 0 ? 3 : 1.8} className={step === 0 ? 'rg-flow-dash' : ''} />
        {step === 0 && (
          <circle r="4.8" fill="#326ce5" stroke="#ffffff" strokeWidth="1.5">
            <animateMotion dur="1.1s" repeatCount="indefinite" path="M130 93 L252 93" />
          </circle>
        )}
        <line x1="340" y1="122" x2="340" y2="146" stroke="#326ce5" strokeWidth="2.2" />
        <circle r="3.4" fill="#326ce5" stroke="#ffffff" strokeWidth="1.2">
          <animateMotion dur="1.2s" repeatCount="indefinite" path="M340 122 L340 146" />
        </circle>
        <line x1="250" y1="46" x2="300" y2="64" stroke={step === 1 ? '#d97706' : '#94a3b8'} strokeWidth={step === 1 ? 3 : 1.8} className={step === 1 ? 'rg-flow-dash' : ''} />
        {step === 1 && (
          <circle r="4.6" fill="#d97706" stroke="#ffffff" strokeWidth="1.5">
            <animateMotion dur="1.0s" repeatCount="indefinite" path="M250 46 L300 64" />
          </circle>
        )}
        <line x1="430" y1="46" x2="380" y2="64" stroke={step === 2 ? '#d97706' : '#94a3b8'} strokeWidth={step === 2 ? 3 : 1.8} className={step === 2 ? 'rg-flow-dash' : ''} />
        {step === 2 && (
          <circle r="4.6" fill="#d97706" stroke="#ffffff" strokeWidth="1.5">
            <animateMotion dur="1.0s" repeatCount="indefinite" path="M430 46 L380 64" />
          </circle>
        )}
        <line x1="428" y1="93" x2="520" y2="93" stroke={step === 3 ? '#45670d' : '#94a3b8'} strokeWidth={step === 3 ? 3 : 1.8} className={step === 3 ? 'rg-flow-dash' : ''} />
        {step === 3 && (
          <circle r="4.8" fill="#45670d" stroke="#ffffff" strokeWidth="1.5">
            <animateMotion dur="1.0s" repeatCount="indefinite" path="M428 93 L520 93" />
          </circle>
        )}
      </svg>
    </RgPlate>
  );
};

/* 7. Pod & Deployment Self-Healing */
const PodDeploymentVisual: React.FC = () => {
  const [crashed, setCrashed] = useState(false);
  return (
    <RgPlate
      title="Deployment Self-Healing & Chia sẻ mạng trong Pod"
      caption={
        crashed
          ? 'Pod-2 chết → ReplicaSet Controller phát hiện 2 ≠ 3 lập tức tạo Pod-4 thay thế trên Node khỏe mạnh!'
          : 'Mỗi Pod chạy 1 hoặc nhiều container dùng chung IP (`localhost`). Bấm nút để mô phỏng Pod-2 bị sập.'
      }
      controls={
        <button type="button" onClick={() => setCrashed((v) => !v)} className={btnCls(crashed)}>
          {crashed ? 'Khôi phục ban đầu' : 'Thử làm sập Pod #2'}
        </button>
      }
    >
      <svg viewBox="0 0 680 185" className="w-full max-w-[660px]">
        <rect x="210" y="14" width="260" height="36" rx="6" fill="#eef4ff" stroke="#326ce5" strokeWidth="2" />
        <text x="340" y="36" textAnchor="middle" fontSize="12" fontWeight="700" fill="#326ce5">Deployment → ReplicaSet (replicas: 3)</text>

        {[
          { x: 36, name: 'Pod #1', ip: '10.244.1.4', state: 'ok' },
          { x: 204, name: 'Pod #2', ip: '10.244.1.5', state: crashed ? 'dead' : 'ok' },
          { x: 372, name: 'Pod #3', ip: '10.244.2.7', state: 'ok' },
        ].map((p) => (
          <g key={p.name}>
            <line x1="340" y1="50" x2={p.x + 68} y2="86" stroke={p.state === 'dead' ? '#e74c3c' : '#2c3e50'} strokeWidth="1.8" strokeDasharray={p.state === 'dead' ? '4 4' : undefined} />
            <rect
              x={p.x}
              y="86"
              width="136"
              height="82"
              rx="6"
              fill={p.state === 'dead' ? '#fef5f4' : '#eef7ee'}
              stroke={p.state === 'dead' ? '#e74c3c' : '#45670d'}
              strokeWidth="2"
            />
            <text x={p.x + 68} y="108" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#2c3e50">{p.name}</text>
            <text x={p.x + 68} y="126" textAnchor="middle" fontSize="10" fontFamily="monospace" fill="#555">{p.ip}</text>
            <text x={p.x + 68} y="150" textAnchor="middle" fontSize="10" fontWeight="700" fill={p.state === 'dead' ? '#dc2626' : '#45670d'}>
              {p.state === 'dead' ? '✕ Terminated' : '● Running'}
            </text>
          </g>
        ))}

        {crashed && (
          <g>
            <line x1="420" y1="50" x2="594" y2="86" stroke="#326ce5" strokeWidth="2.4" className="rg-flow-dash" />
            <rect x="526" y="86" width="136" height="82" rx="6" fill="#eef4ff" stroke="#326ce5" strokeWidth="2.2" />
            <text x="594" y="108" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#326ce5">Pod #4 (Mới!)</text>
            <text x="594" y="126" textAnchor="middle" fontSize="10" fontFamily="monospace" fill="#326ce5">10.244.2.9</text>
            <text x="594" y="150" textAnchor="middle" fontSize="10" fontWeight="700" fill="#45670d">● Self-Healed</text>
          </g>
        )}
      </svg>
    </RgPlate>
  );
};

/* 8. Service & Ingress Routing */
const ServiceIngressVisual: React.FC = () => {
  const [path, setPath] = useState<'/api' | '/shop'>('/api');
  return (
    <RgPlate
      title="Định tuyến Layer 7 (Ingress) → Layer 4 (Service) → Pods"
      caption={`Request HTTPS tới https://app.io${path} được Ingress bóc TLS, chọn đúng Service nội bộ và chia tải tới các Pod đang Ready.`}
      controls={
        <>
          <button type="button" onClick={() => setPath('/api')} className={btnCls(path === '/api')}>
            GET /api/orders
          </button>
          <button type="button" onClick={() => setPath('/shop')} className={btnCls(path === '/shop')}>
            GET /shop/items
          </button>
        </>
      }
    >
      <svg viewBox="0 0 680 195" className="w-full max-w-[660px]">
        <rect x="16" y="72" width="110" height="50" rx="6" fill="#dfe7ef" stroke="#2c3e50" strokeWidth="2" />
        <text x="71" y="94" textAnchor="middle" fontSize="11" fontWeight="700" fill="#2c3e50">User HTTPS</text>
        <text x="71" y="111" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#326ce5">{path}</text>

        <rect x="166" y="64" width="136" height="66" rx="6" fill="#eef4ff" stroke="#326ce5" strokeWidth="2.2" />
        <text x="234" y="88" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#326ce5">Ingress Controller</text>
        <text x="234" y="106" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#2c3e50">TLS + Path Rules</text>

        <rect x="356" y="24" width="130" height="54" rx="6" fill={path === '/api' ? '#fef9e7' : '#fafafa'} stroke={path === '/api' ? '#d97706' : '#cbd5e1'} strokeWidth="2" />
        <text x="421" y="47" textAnchor="middle" fontSize="11" fontWeight="700" fill="#2c3e50">Svc: api-svc</text>
        <text x="421" y="64" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#666">ClusterIP :8080</text>

        <rect x="356" y="116" width="130" height="54" rx="6" fill={path === '/shop' ? '#fef9e7' : '#fafafa'} stroke={path === '/shop' ? '#d97706' : '#cbd5e1'} strokeWidth="2" />
        <text x="421" y="139" textAnchor="middle" fontSize="11" fontWeight="700" fill="#2c3e50">Svc: shop-svc</text>
        <text x="421" y="156" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#666">ClusterIP :3000</text>

        <rect x="536" y="24" width="124" height="54" rx="6" fill={path === '/api' ? '#eef7ee' : '#fafafa'} stroke={path === '/api' ? '#45670d' : '#cbd5e1'} strokeWidth="2" />
        <text x="598" y="47" textAnchor="middle" fontSize="11" fontWeight="700" fill="#2c3e50">API Pods (x3)</text>
        <text x="598" y="64" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#45670d">app=api</text>

        <rect x="536" y="116" width="124" height="54" rx="6" fill={path === '/shop' ? '#eef7ee' : '#fafafa'} stroke={path === '/shop' ? '#45670d' : '#cbd5e1'} strokeWidth="2" />
        <text x="598" y="139" textAnchor="middle" fontSize="11" fontWeight="700" fill="#2c3e50">Shop Pods (x2)</text>
        <text x="598" y="156" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#45670d">app=shop</text>

        <path d="M126 97 L166 97" stroke="#326ce5" strokeWidth="2.6" className="rg-flow-dash" />
        <path d="M302 84 L356 52" stroke={path === '/api' ? '#326ce5' : '#cbd5e1'} strokeWidth={path === '/api' ? 2.6 : 1.5} className={path === '/api' ? 'rg-flow-dash' : ''} />
        <path d="M302 110 L356 142" stroke={path === '/shop' ? '#326ce5' : '#cbd5e1'} strokeWidth={path === '/shop' ? 2.6 : 1.5} className={path === '/shop' ? 'rg-flow-dash' : ''} />
        <path d="M486 51 L536 51" stroke={path === '/api' ? '#45670d' : '#cbd5e1'} strokeWidth={path === '/api' ? 2.6 : 1.5} className={path === '/api' ? 'rg-flow-dash' : ''} />
        <path d="M486 143 L536 143" stroke={path === '/shop' ? '#45670d' : '#cbd5e1'} strokeWidth={path === '/shop' ? 2.6 : 1.5} className={path === '/shop' ? 'rg-flow-dash' : ''} />
        {[0, 0.9].map((delay) => (
          <circle key={`ing-${path}-${delay}`} r="4.6" fill="#326ce5" stroke="#ffffff" strokeWidth="1.5">
            <animateMotion
              dur="2.0s"
              begin={`${delay}s`}
              repeatCount="indefinite"
              path={
                path === '/api'
                  ? 'M126 97 L166 97 L302 84 L356 52 L486 51 L536 51'
                  : 'M126 97 L166 97 L302 110 L356 142 L486 143 L536 143'
              }
            />
          </circle>
        ))}
      </svg>
    </RgPlate>
  );
};

/* 9. Troubleshooting Decision Tree */
const TroubleshootingTreeVisual: React.FC = () => {
  const [issue, setIssue] = useState<'pending' | 'pull' | 'crash' | 'oom'>('pending');
  const map = {
    pending: { cmd: 'kubectl describe pod <name>', root: 'Scheduler không tìm được Node (thiếu CPU/RAM, dính Taint, PVC Pending)', fix: 'Giảm requests, thêm Node, hoặc sửa Toleration/PVC.' },
    pull: { cmd: 'kubectl describe pod <name>', root: 'Sai tên/tag image, registry private thiếu imagePullSecrets', fix: 'Sửa image tag hoặc gắn imagePullSecrets cho ServiceAccount.' },
    crash: { cmd: 'kubectl logs <name> --previous', root: 'App lỗi config/env, thiếu biến môi trường hoặc lỗi code ngay lúc boot', fix: 'Đọc stack trace từ `--previous`, kiểm tra ConfigMap/Secret.' },
    oom: { cmd: 'kubectl describe pod <name> (Exit 137)', root: 'Tiến trình ăn RAM vượt `resources.limits.memory` bị OOM Killer giết', fix: 'Tăng memory limit, chỉnh heap JVM/Node hoặc vá memory leak.' },
  };
  const active = map[issue];
  return (
    <RgPlate
      title="Sơ đồ chẩn đoán lỗi Pod trong 30 giây"
      caption={`Lệnh cần chạy ngay: ${active.cmd}`}
      controls={(
        [
          { id: 'pending', label: 'Pending' },
          { id: 'pull', label: 'ImagePullBackOff' },
          { id: 'crash', label: 'CrashLoopBackOff' },
          { id: 'oom', label: 'OOMKilled' },
        ] as const
      ).map((b) => (
        <button key={b.id} type="button" onClick={() => setIssue(b.id)} className={btnCls(issue === b.id)}>
          {b.label}
        </button>
      ))}
    >
      <svg viewBox="0 0 680 150" className="w-full max-w-[660px]">
        <rect x="18" y="34" width="168" height="82" rx="6" fill="#fef5f4" stroke="#e74c3c" strokeWidth="2" />
        <text x="102" y="64" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#dc2626">1. Triệu chứng</text>
        <text x="102" y="88" textAnchor="middle" fontSize="11" fontFamily="monospace" fontWeight="700" fill="#2c3e50">{issue.toUpperCase()}</text>

        <path d="M186 75 L224 75" stroke="#326ce5" strokeWidth="2.4" className="rg-flow-dash" />

        <rect x="226" y="20" width="218" height="110" rx="6" fill="#eef4ff" stroke="#326ce5" strokeWidth="2" />
        <text x="335" y="44" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#326ce5">2. Lệnh kiểm tra</text>
        <text x="335" y="66" textAnchor="middle" fontSize="10" fontFamily="monospace" fontWeight="700" fill="#1e3a8a">{active.cmd}</text>
        <foreignObject x="236" y="76" width="198" height="48">
          <div className="text-[11px] text-[#334155] text-center leading-snug">{active.root}</div>
        </foreignObject>

        <path d="M444 75 L482 75" stroke="#45670d" strokeWidth="2.4" className="rg-flow-dash" />

        <rect x="484" y="26" width="178" height="98" rx="6" fill="#eef7ee" stroke="#45670d" strokeWidth="2" />
        <text x="573" y="50" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#45670d">3. Cách xử lý</text>
        <foreignObject x="494" y="58" width="158" height="58">
          <div className="text-[11px] text-[#212529] text-center leading-snug">{active.fix}</div>
        </foreignObject>
      </svg>
    </RgPlate>
  );
};

/* 10. RBAC Request Pipeline */
const RbacFlowVisual: React.FC = () => {
  const [role, setRole] = useState<'viewer' | 'deployer'>('viewer');
  const allowed = role === 'deployer';
  return (
    <RgPlate
      title="Chuỗi 4 chốt chặn bảo mật của kube-apiserver"
      caption={
        allowed
          ? 'RoleBinding cho phép động từ `create/update` trên `deployments` → Request vượt qua RBAC & Admission để lưu vào etcd.'
          : 'User chỉ có Role `view` (verb: get/list) nên hành động `DELETE deployment` bị chặn ngay tại chốt RBAC với HTTP 403 Forbidden!'
      }
      controls={
        <>
          <button type="button" onClick={() => setRole('viewer')} className={btnCls(role === 'viewer')}>
            Role: Viewer (DELETE)
          </button>
          <button type="button" onClick={() => setRole('deployer')} className={btnCls(role === 'deployer')}>
            Role: Deployer (UPDATE)
          </button>
        </>
      }
    >
      <svg viewBox="0 0 680 155" className="w-full max-w-[660px]">
        {[
          { x: 18, title: '1. AuthN', sub: 'OIDC / Cert', ok: true },
          { x: 184, title: '2. AuthZ (RBAC)', sub: allowed ? 'Allow ✓' : '403 Deny ✕', ok: allowed },
          { x: 350, title: '3. Admission', sub: allowed ? 'PSA Valid ✓' : 'Skipped', ok: allowed },
          { x: 516, title: '4. etcd', sub: allowed ? 'Committed' : 'Unchanged', ok: allowed },
        ].map((g, i) => (
          <g key={g.title}>
            <rect
              x={g.x}
              y="34"
              width="142"
              height="84"
              rx="6"
              fill={i === 1 && !allowed ? '#fef5f4' : g.ok ? '#eef7ee' : '#f8f9fa'}
              stroke={i === 1 && !allowed ? '#e74c3c' : g.ok ? '#45670d' : '#cbd5e1'}
              strokeWidth="2"
            />
            <text x={g.x + 71} y="66" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#2c3e50">{g.title}</text>
            <text x={g.x + 71} y="92" textAnchor="middle" fontSize="10.5" fontFamily="monospace" fontWeight="700" fill={i === 1 && !allowed ? '#dc2626' : g.ok ? '#45670d' : '#94a3b8'}>
              {g.sub}
            </text>
            {i < 3 && (
              <path
                d={`M${g.x + 142} 76 L${g.x + 166} 76`}
                stroke={allowed || i === 0 ? '#326ce5' : '#cbd5e1'}
                strokeWidth="2.2"
                className={allowed || i === 0 ? 'rg-flow-dash' : ''}
              />
            )}
          </g>
        ))}
      </svg>
    </RgPlate>
  );
};

/* 11. Health Probes Timeline */
const ProbesTimelineVisual: React.FC = () => {
  const [failType, setFailType] = useState<'healthy' | 'readiness' | 'liveness'>('healthy');
  return (
    <RgPlate
      title="So sánh hành động khi Readiness Probe vs Liveness Probe thất bại"
      caption={
        failType === 'healthy'
          ? 'Startup Probe xong → Readiness mở cửa nhận traffic từ Service → Liveness định kỳ kiểm tra chống treo.'
          : failType === 'readiness'
            ? 'Readiness Fail: Pod KHÔNG bị restart; kubelet chỉ gỡ IP Pod ra khỏi Service Endpoints để đợi hồi phục!'
            : 'Liveness Fail: kubelet kết luận container bị deadlock → KILL & RESTART container ngay (Restart count tăng).'
      }
      controls={
        <>
          <button type="button" onClick={() => setFailType('healthy')} className={btnCls(failType === 'healthy')}>Khỏe mạnh</button>
          <button type="button" onClick={() => setFailType('readiness')} className={btnCls(failType === 'readiness')}>Readiness Fail</button>
          <button type="button" onClick={() => setFailType('liveness')} className={btnCls(failType === 'liveness')}>Liveness Fail</button>
        </>
      }
    >
      <svg viewBox="0 0 680 165" className="w-full max-w-[660px]">
        <rect x="24" y="42" width="160" height="78" rx="6" fill="#fef9e7" stroke="#d97706" strokeWidth="2" />
        <text x="104" y="70" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#2c3e50">1. Startup Probe</text>
        <text x="104" y="92" textAnchor="middle" fontSize="10" fontFamily="monospace" fill="#b45309">Bảo vệ lúc Boot</text>

        <path d="M184 81 L226 81" stroke="#2c3e50" strokeWidth="2" className="rg-flow-dash" />

        <rect
          x="228"
          y="42"
          width="204"
          height="78"
          rx="6"
          fill={failType === 'readiness' ? '#fef5f4' : '#eef4ff'}
          stroke={failType === 'readiness' ? '#e74c3c' : '#326ce5'}
          strokeWidth="2.2"
        />
        <text x="330" y="70" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#2c3e50">2. Readiness Probe</text>
        <text x="330" y="94" textAnchor="middle" fontSize="10" fontFamily="monospace" fontWeight="700" fill={failType === 'readiness' ? '#dc2626' : '#326ce5'}>
          {failType === 'readiness' ? 'Gỡ khỏi Service Endpoints!' : 'Traffic: ON (Ready)'}
        </text>

        <path d="M432 81 L474 81" stroke="#2c3e50" strokeWidth="2" className="rg-flow-dash" />

        <rect
          x="476"
          y="42"
          width="180"
          height="78"
          rx="6"
          fill={failType === 'liveness' ? '#fef5f4' : '#eef7ee'}
          stroke={failType === 'liveness' ? '#e74c3c' : '#45670d'}
          strokeWidth="2.2"
        />
        <text x="566" y="70" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#2c3e50">3. Liveness Probe</text>
        <text x="566" y="94" textAnchor="middle" fontSize="10" fontFamily="monospace" fontWeight="700" fill={failType === 'liveness' ? '#dc2626' : '#45670d'}>
          {failType === 'liveness' ? 'KILL & RESTART Pod!' : 'Process Alive ✓'}
        </text>
      </svg>
    </RgPlate>
  );
};

/* 12. PV / PVC / StorageClass */
const PvPvcScVisual: React.FC = () => {
  const [policy, setPolicy] = useState<'Retain' | 'Delete'>('Retain');
  return (
    <RgPlate
      title="Dynamic Provisioning: StatefulSet → PVC → StorageClass → Cloud Disk"
      caption={
        policy === 'Retain'
          ? 'ReclaimPolicy: Retain — Dù xóa nhầm PVC, ổ đĩa thật trên Cloud vẫn được giữ lại nguyên vẹn để DBA khôi phục!'
          : 'ReclaimPolicy: Delete — Xóa PVC sẽ tự động xóa luôn ổ đĩa Cloud (tiện cho môi trường Dev/Test, nguy hiểm với DB Production).'
      }
      controls={
        <>
          <button type="button" onClick={() => setPolicy('Retain')} className={btnCls(policy === 'Retain')}>Reclaim: Retain</button>
          <button type="button" onClick={() => setPolicy('Delete')} className={btnCls(policy === 'Delete')}>Reclaim: Delete</button>
        </>
      }
    >
      <svg viewBox="0 0 680 165" className="w-full max-w-[660px]">
        <rect x="20" y="42" width="136" height="74" rx="6" fill="#eef7ee" stroke="#45670d" strokeWidth="2" />
        <text x="88" y="72" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#2c3e50">Pod db-0</text>
        <text x="88" y="94" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#45670d">/var/lib/pgdata</text>

        <rect x="194" y="42" width="136" height="74" rx="6" fill="#eef4ff" stroke="#326ce5" strokeWidth="2" />
        <text x="262" y="72" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#326ce5">PVC (Đơn xin)</text>
        <text x="262" y="94" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#2c3e50">50Gi · RWO</text>

        <rect x="368" y="42" width="136" height="74" rx="6" fill="#fef9e7" stroke="#d97706" strokeWidth="2" />
        <text x="436" y="72" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#2c3e50">StorageClass</text>
        <text x="436" y="94" textAnchor="middle" fontSize="9" fontFamily="monospace" fill="#b45309">WaitForFirstConsumer</text>

        <rect x="542" y="42" width="120" height="74" rx="6" fill={policy === 'Retain' ? '#eef7ee' : '#fef5f4'} stroke={policy === 'Retain' ? '#45670d' : '#e74c3c'} strokeWidth="2" />
        <text x="602" y="72" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#2c3e50">PV / EBS</text>
        <text x="602" y="94" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fontWeight="700" fill={policy === 'Retain' ? '#45670d' : '#dc2626'}>
          {policy}
        </text>

        <path d="M156 79 L194 79" stroke="#2c3e50" strokeWidth="2" className="rg-flow-dash" />
        <path d="M330 79 L368 79" stroke="#326ce5" strokeWidth="2" className="rg-flow-dash" />
        <path d="M504 79 L542 79" stroke="#d97706" strokeWidth="2" className="rg-flow-dash" />
      </svg>
    </RgPlate>
  );
};

/* 13. QoS Eviction Order */
const QosEvictionVisual: React.FC = () => {
  const [pressure, setPressure] = useState(0);
  return (
    <RgPlate
      title="Thứ tự kubelet Evict Pod khi Worker Node cạn RAM"
      caption="Đặt requests == limits cho Database & Payment API để đạt QoS Guaranteed và trụ lại cuối cùng khi Node bị áp lực bộ nhớ."
      controls={
        <>
          <button type="button" onClick={() => setPressure(0)} className={btnCls(pressure === 0)}>Bình thường</button>
          <button type="button" onClick={() => setPressure(1)} className={btnCls(pressure === 1)}>Thiếu RAM nhẹ</button>
          <button type="button" onClick={() => setPressure(2)} className={btnCls(pressure === 2)}>Cạn RAM nặng</button>
        </>
      }
    >
      <svg viewBox="0 0 680 155" className="w-full max-w-[660px]">
        {[
          { x: 24, name: 'BestEffort Pod', spec: 'Không đặt req/limit', evicted: pressure >= 1, color: '#e74c3c', bg: '#fef5f4' },
          { x: 246, name: 'Burstable Pod', spec: 'req: 256Mi / lim: 1Gi', evicted: pressure >= 2, color: '#d97706', bg: '#fef9e7' },
          { x: 468, name: 'Guaranteed Pod', spec: 'req == lim (1Gi)', evicted: false, color: '#45670d', bg: '#eef7ee' },
        ].map((p) => (
          <g key={p.name}>
            <rect
              x={p.x}
              y="26"
              width="188"
              height="102"
              rx="6"
              fill={p.evicted ? '#f8f9fa' : p.bg}
              stroke={p.evicted ? '#cbd5e1' : p.color}
              strokeWidth="2.2"
              strokeDasharray={p.evicted ? '5 4' : undefined}
            />
            <text x={p.x + 94} y="56" textAnchor="middle" fontSize="12" fontWeight="700" fill={p.evicted ? '#94a3b8' : '#2c3e50'}>{p.name}</text>
            <text x={p.x + 94} y="78" textAnchor="middle" fontSize="10" fontFamily="monospace" fill="#666">{p.spec}</text>
            <text x={p.x + 94} y="106" textAnchor="middle" fontSize="10.5" fontWeight="700" fill={p.evicted ? '#dc2626' : p.color}>
              {p.evicted ? '✕ EVICTED (Bị đuổi!)' : '● Đang chạy an toàn'}
            </text>
          </g>
        ))}
      </svg>
    </RgPlate>
  );
};

/* 14. HPA + PDB Multi-AZ */
const HpaPdbVisual: React.FC = () => {
  const [cpu, setCpu] = useState(50);
  const desired = Math.min(8, Math.max(2, Math.ceil((2 * cpu) / 50)));
  return (
    <RgPlate
      title="HorizontalPodAutoscaler (HPA) + PodDisruptionBudget (PDB)"
      caption={`Công thức HPA: ceil(currentReplicas × currentCPU / target50%) = ${desired} Pods (rải đều đa Availability Zone).`}
      controls={
        <label className="flex items-center gap-2 text-xs font-mono text-[#212529] dark:text-[#d8dce0]">
          CPU tải: {cpu}%
          <input type="range" min={25} max={200} step={25} value={cpu} onChange={(e) => setCpu(Number(e.target.value))} className="w-28" />
        </label>
      }
    >
      <svg viewBox="0 0 680 155" className="w-full max-w-[660px]">
        <rect x="20" y="24" width="176" height="106" rx="6" fill="#eef4ff" stroke="#326ce5" strokeWidth="2" />
        <text x="108" y="54" textAnchor="middle" fontSize="12" fontWeight="700" fill="#326ce5">HPA Controller</text>
        <text x="108" y="78" textAnchor="middle" fontSize="10.5" fontFamily="monospace" fill="#2c3e50">Target CPU: 50%</text>
        <text x="108" y="102" textAnchor="middle" fontSize="11" fontWeight="700" fill="#45670d">Desired: {desired} Pods</text>

        <path d="M196 77 L236 77" stroke="#326ce5" strokeWidth="2.4" className="rg-flow-dash" />

        <rect x="238" y="18" width="422" height="118" rx="6" fill="#fafafa" stroke="#2c3e50" strokeWidth="2" />
        <text x="449" y="38" textAnchor="middle" fontSize="11" fontWeight="700" fill="#2c3e50">Active Replicas (PDB: minAvailable 2 · Multi-AZ)</text>
        {Array.from({ length: 8 }).map((_, idx) => {
          const active = idx < desired;
          const x = 256 + (idx % 4) * 98;
          const y = idx < 4 ? 50 : 92;
          return (
            <g key={idx}>
              <rect
                x={x}
                y={y}
                width="86"
                height="32"
                rx="4"
                fill={active ? '#eef7ee' : '#f1f3f5'}
                stroke={active ? '#45670d' : '#cbd5e1'}
                strokeWidth="1.8"
                strokeDasharray={active ? undefined : '3 3'}
              />
              <text x={x + 43} y={y + 20} textAnchor="middle" fontSize="10" fontWeight="700" fill={active ? '#2c3e50' : '#94a3b8'}>
                {active ? `Pod #${idx + 1}` : 'Idle'}
              </text>
            </g>
          );
        })}
      </svg>
    </RgPlate>
  );
};

export const K8sVisual: React.FC<K8sVisualProps> = ({ visualId }) => {
  switch (visualId) {
    case 'k8s-vm-vs-container':
      return <VmVsContainerVisual />;
    case 'k8s-linux-namespaces':
      return <NamespacesVisual />;
    case 'k8s-cgroups-oom':
      return <CgroupsOomVisual />;
    case 'k8s-veth-bridge':
      return <VethBridgeVisual />;
    case 'k8s-overlayfs-layers':
      return <OverlayFsVisual />;
    case 'k8s-control-plane':
      return <ControlPlaneVisual />;
    case 'k8s-pod-deployment':
      return <PodDeploymentVisual />;
    case 'k8s-service-ingress':
      return <ServiceIngressVisual />;
    case 'k8s-troubleshooting-tree':
      return <TroubleshootingTreeVisual />;
    case 'k8s-rbac-flow':
      return <RbacFlowVisual />;
    case 'k8s-probes-timeline':
      return <ProbesTimelineVisual />;
    case 'k8s-pv-pvc-sc':
      return <PvPvcScVisual />;
    case 'k8s-qos-eviction':
      return <QosEvictionVisual />;
    case 'k8s-hpa-pdb':
      return <HpaPdbVisual />;
    default:
      return null;
  }
};
