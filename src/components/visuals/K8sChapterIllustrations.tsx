import React from 'react';

export const CHAPTER_ILLUSTRATION_CAPTIONS: Record<number, string> = {
  1: 'So sánh tàu chở container chuẩn hóa (dùng chung nhân Linux) với những ngôi nhà VM nặng nề.',
  2: 'Linux Namespaces tạo từng "căn phòng kính một chiều" riêng cho PID, Mount, Network và User.',
  3: 'Bộ điều phối cgroups v2 giữ nhịp CPU (throttling) và khóa trần RAM chống OOM Killer.',
  4: 'Cặp dây mạng ảo veth pair nối Container vào Bridge ảo và NAT ra Internet bên ngoài.',
  5: 'Các lớp Image chỉ đọc (lowerdir) xếp chồng dưới lớp ghi mỏng Copy-on-Write (upperdir).',
  6: 'Thuyền trưởng Control Plane điều phối cả hạm đội Worker Node qua API Server và etcd.',
  7: 'Deployment duy trì số lượng Pod mong muốn và tự động tạo lại Pod mới khi Node gặp sự cố.',
  8: 'Mạng Overlay CNI kết nối trực tiếp mọi Pod IP xuyên suốt các Worker Node mà không cần NAT.',
  9: 'Ingress định tuyến Layer 7 (Host/Path + TLS) vào các Service Layer 4 và dàn Pod khỏe mạnh.',
  10: 'Bảng chẩn đoán nhanh trạng thái Pod: Pending, ImagePullBackOff, CrashLoopBackOff và OOMKilled.',
  11: 'Chuỗi 4 chốt chặn bảo mật của API Server: AuthN → RBAC AuthZ → Admission Control → etcd.',
  12: 'Nâng cấp và bảo trì Node êm đẹp với Cordon, Drain và tầng thực thi CRI (containerd / runc).',
  13: 'Ba cảm biến sức khỏe: Startup Probe khởi động, Readiness gác cổng traffic, Liveness cứu treo.',
  14: 'Requests đặt chỗ trên Scheduler, Limits dựng rào chắn cgroups, ResourceQuota giữ kỷ luật Namespace.',
  15: 'StatefulSet gắn danh tính mạng cố định và ổ đĩa PVC riêng biệt qua StorageClass động.',
  16: 'Tách rời cấu hình (ConfigMap) và thông tin nhạy cảm (Secrets / External Vault) khỏi Image.',
  17: 'Operator kết hợp Custom Resource Definition (CRD) với vòng lặp tự động hóa Reconciliation Loop.',
  18: 'Node Affinity, Pod Anti-Affinity và Taints/Tolerations dẫn lối Workload vào đúng phần cứng GPU/AZ.',
  19: 'Thứ tự bảo vệ QoS Class khi Node thiếu RAM: Guaranteed ở lại cuối cùng, BestEffort rời trước.',
  20: 'HPA co giãn theo tải, PDB bảo vệ lúc nâng cấp và trải đều đa Availability Zone đạt SLA 99.99%.',
};

interface K8sChapterIllustrationProps {
  chapterId: number;
  className?: string;
}

const INK = '#2c3e50';
const BLUE = '#326ce5';
const BLUE_PALE = '#eef4ff';
const GREEN = '#45670d';
const GREEN_PALE = '#eef7ee';
const AMBER = '#d97706';
const AMBER_PALE = '#fef9e7';
const RED = '#e74c3c';
const RED_PALE = '#fef5f4';
const SLATE = '#dfe7ef';

export const K8sChapterIllustration: React.FC<K8sChapterIllustrationProps> = ({
  chapterId,
  className = 'w-full h-full',
}) => {
  const renderScene = () => {
    switch (chapterId) {
      case 1:
        // Containers vs VM — shipping container stack on shared kernel hull
        return (
          <g>
            {/* Left heavy VM box */}
            <rect x="26" y="42" width="110" height="106" rx="6" fill="#f8f9fa" stroke={INK} strokeWidth="2.2" />
            <rect x="36" y="114" width="90" height="24" rx="3" fill={SLATE} stroke={INK} strokeWidth="1.6" />
            <text x="81" y="130" textAnchor="middle" fontSize="10" fontWeight="700" fill={INK}>Hypervisor</text>
            <rect x="36" y="84" width="90" height="24" rx="3" fill={RED_PALE} stroke={RED} strokeWidth="1.6" />
            <text x="81" y="100" textAnchor="middle" fontSize="10" fontWeight="700" fill={RED}>Guest OS (GB)</text>
            <rect x="36" y="54" width="90" height="24" rx="3" fill="#ffffff" stroke={INK} strokeWidth="1.6" />
            <text x="81" y="70" textAnchor="middle" fontSize="10" fontWeight="700" fill={INK}>App A</text>
            <text x="81" y="34" textAnchor="middle" fontSize="11" fontWeight="700" fill="#7f8c8d">VM (Nặng)</text>

            {/* Arrow */}
            <path d="M148 95 L178 95" stroke={BLUE} strokeWidth="2.5" strokeDasharray="4 3" />
            <polygon points="178,90 188,95 178,100" fill={BLUE} />

            {/* Right lightweight containers on Shared Linux Kernel */}
            <rect x="196" y="112" width="138" height="36" rx="6" fill={BLUE_PALE} stroke={BLUE} strokeWidth="2.2" />
            <text x="265" y="134" textAnchor="middle" fontSize="11" fontWeight="700" fill={BLUE}>Shared Host Kernel</text>
            {[0, 1, 2].map((i) => (
              <g key={i} transform={`translate(${200 + i * 45}, 56)`}>
                <rect width="40" height="48" rx="4" fill={i === 1 ? GREEN_PALE : '#ffffff'} stroke={INK} strokeWidth="2" />
                <line x1="8" y1="14" x2="32" y2="14" stroke={BLUE} strokeWidth="2" />
                <line x1="8" y1="22" x2="26" y2="22" stroke="#95a5a6" strokeWidth="2" />
                <text x="20" y="39" textAnchor="middle" fontSize="9.5" fontWeight="700" fill={INK}>C{i + 1}</text>
              </g>
            ))}
            <text x="265" y="42" textAnchor="middle" fontSize="11" fontWeight="700" fill={BLUE}>Containers (ms)</text>
          </g>
        );

      case 2:
        // Process Isolation — glass rooms for Namespaces
        return (
          <g>
            <rect x="28" y="30" width="304" height="122" rx="8" fill="#f8f9fa" stroke={INK} strokeWidth="2.2" />
            <text x="180" y="50" textAnchor="middle" fontSize="11" fontWeight="700" fill={INK}>Host Linux Kernel (Root Namespace)</text>
            {[
              { x: 44, label: 'PID NS', sub: 'PID 1', bg: BLUE_PALE, stroke: BLUE },
              { x: 118, label: 'MNT NS', sub: '/rootfs', bg: GREEN_PALE, stroke: GREEN },
              { x: 192, label: 'NET NS', sub: 'eth0', bg: AMBER_PALE, stroke: AMBER },
              { x: 266, label: 'USER NS', sub: 'uid 0→1k', bg: RED_PALE, stroke: RED },
            ].map((b) => (
              <g key={b.label}>
                <rect x={b.x} y="64" width="60" height="72" rx="6" fill={b.bg} stroke={b.stroke} strokeWidth="2" />
                <text x={b.x + 30} y="92" textAnchor="middle" fontSize="10.5" fontWeight="700" fill={INK}>{b.label}</text>
                <rect x={b.x + 8} y="104" width="44" height="20" rx="3" fill="#ffffff" stroke={b.stroke} strokeWidth="1.2" />
                <text x={b.x + 30} y="118" textAnchor="middle" fontSize="9" fontFamily="monospace" fill={INK}>{b.sub}</text>
              </g>
            ))}
          </g>
        );

      case 3:
        // Resource Limiting — CPU gauge + RAM OOM wall
        return (
          <g>
            {/* CPU gauge */}
            <rect x="28" y="34" width="142" height="114" rx="7" fill="#ffffff" stroke={INK} strokeWidth="2" />
            <text x="99" y="54" textAnchor="middle" fontSize="11" fontWeight="700" fill={BLUE}>CPU Quota (CFS)</text>
            <path d="M56 116 A43 43 0 0 1 142 116" fill="none" stroke={SLATE} strokeWidth="10" strokeLinecap="round" />
            <path d="M56 116 A43 43 0 0 1 124 80" fill="none" stroke={BLUE} strokeWidth="10" strokeLinecap="round" />
            <line x1="99" y1="116" x2="122" y2="85" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="99" cy="116" r="5" fill={INK} />
            <text x="99" y="138" textAnchor="middle" fontSize="10" fontFamily="monospace" fill="#555">Throttled (chậm lại)</text>

            {/* RAM wall */}
            <rect x="190" y="34" width="142" height="114" rx="7" fill="#ffffff" stroke={INK} strokeWidth="2" />
            <text x="261" y="54" textAnchor="middle" fontSize="11" fontWeight="700" fill={RED}>RAM Limit (OOM)</text>
            <rect x="218" y="68" width="86" height="52" rx="4" fill="#f8f9fa" stroke={INK} strokeWidth="1.6" />
            <rect x="220" y="84" width="82" height="34" rx="2" fill={RED_PALE} />
            <line x1="210" y1="78" x2="312" y2="78" stroke={RED} strokeWidth="2.2" strokeDasharray="4 3" />
            <text x="261" y="106" textAnchor="middle" fontSize="10.5" fontWeight="700" fill={RED}>EXIT 137</text>
            <text x="261" y="138" textAnchor="middle" fontSize="10" fontFamily="monospace" fill={RED}>OOMKilled!</text>
          </g>
        );

      case 4:
        // Network Namespaces — veth pair to bridge
        return (
          <g>
            <rect x="24" y="36" width="86" height="56" rx="6" fill={BLUE_PALE} stroke={BLUE} strokeWidth="2" />
            <text x="67" y="58" textAnchor="middle" fontSize="10.5" fontWeight="700" fill={INK}>Pod / App A</text>
            <text x="67" y="76" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill={BLUE}>eth0 .0.2</text>

            <rect x="250" y="36" width="86" height="56" rx="6" fill={GREEN_PALE} stroke={GREEN} strokeWidth="2" />
            <text x="293" y="58" textAnchor="middle" fontSize="10.5" fontWeight="700" fill={INK}>Pod / App B</text>
            <text x="293" y="76" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill={GREEN}>eth0 .0.3</text>

            {/* veth cables */}
            <path d="M67 92 L67 128 L126 128" fill="none" stroke={INK} strokeWidth="2.2" />
            <path d="M293 92 L293 128 L234 128" fill="none" stroke={INK} strokeWidth="2.2" />
            <rect x="126" y="108" width="108" height="40" rx="6" fill={AMBER_PALE} stroke={AMBER} strokeWidth="2.2" />
            <text x="180" y="126" textAnchor="middle" fontSize="10.5" fontWeight="700" fill={INK}>Linux Bridge</text>
            <text x="180" y="140" textAnchor="middle" fontSize="9" fontFamily="monospace" fill="#666">cni0 / docker0</text>
            <text x="98" y="119" textAnchor="middle" fontSize="9" fontFamily="monospace" fill={BLUE}>veth0</text>
            <text x="262" y="119" textAnchor="middle" fontSize="9" fontFamily="monospace" fill={GREEN}>veth1</text>
          </g>
        );

      case 5:
        // OverlayFS stacked layers
        return (
          <g>
            {[
              { y: 34, label: 'Writable Container Layer (upperdir)', fill: AMBER_PALE, stroke: AMBER, tag: 'R/W' },
              { y: 70, label: 'App Binary / Distroless Layer', fill: BLUE_PALE, stroke: BLUE, tag: 'R/O' },
              { y: 102, label: 'Runtime Dependencies Layer', fill: GREEN_PALE, stroke: GREEN, tag: 'R/O' },
              { y: 134, label: 'Base OS RootFS Layer (lowerdir)', fill: SLATE, stroke: INK, tag: 'R/O' },
            ].map((l) => (
              <g key={l.label}>
                <rect x="44" y={l.y} width="272" height="26" rx="5" fill={l.fill} stroke={l.stroke} strokeWidth="2" />
                <text x="58" y={l.y + 17} fontSize="10.5" fontWeight="700" fill={INK}>{l.label}</text>
                <rect x="272" y={l.y + 5} width="34" height="16" rx="3" fill="#ffffff" stroke={l.stroke} strokeWidth="1.2" />
                <text x="289" y={l.y + 16} textAnchor="middle" fontSize="9" fontFamily="monospace" fontWeight="700" fill={l.stroke}>{l.tag}</text>
              </g>
            ))}
          </g>
        );

      case 6:
        // Control Plane helm orchestrating Worker Nodes
        return (
          <g>
            <rect x="96" y="24" width="168" height="52" rx="7" fill={BLUE_PALE} stroke={BLUE} strokeWidth="2.4" />
            <text x="180" y="45" textAnchor="middle" fontSize="11.5" fontWeight="700" fill={BLUE}>Control Plane</text>
            <text x="180" y="63" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill={INK}>API · etcd · Sched · Ctrl</text>

            {[42, 146, 250].map((x, idx) => (
              <g key={x}>
                <line x1="180" y1="76" x2={x + 34} y2="106" stroke={INK} strokeWidth="2" strokeDasharray="4 3" />
                <rect x={x} y="106" width="68" height="52" rx="6" fill={GREEN_PALE} stroke={GREEN} strokeWidth="2" />
                <text x={x + 34} y="126" textAnchor="middle" fontSize="10" fontWeight="700" fill={INK}>Node {idx + 1}</text>
                <rect x={x + 8} y="134" width="22" height="16" rx="3" fill="#ffffff" stroke={BLUE} strokeWidth="1.4" />
                <rect x={x + 38} y="134" width="22" height="16" rx="3" fill="#ffffff" stroke={BLUE} strokeWidth="1.4" />
              </g>
            ))}
          </g>
        );

      case 7:
        // Deployment -> ReplicaSet -> 3 Pods (self-healing)
        return (
          <g>
            <rect x="115" y="22" width="130" height="32" rx="5" fill={BLUE_PALE} stroke={BLUE} strokeWidth="2" />
            <text x="180" y="42" textAnchor="middle" fontSize="11" fontWeight="700" fill={BLUE}>Deployment (v2)</text>

            <line x1="180" y1="54" x2="180" y2="72" stroke={INK} strokeWidth="2" />
            <rect x="108" y="72" width="144" height="28" rx="5" fill={SLATE} stroke={INK} strokeWidth="1.8" />
            <text x="180" y="90" textAnchor="middle" fontSize="10" fontWeight="700" fill={INK}>ReplicaSet (desired: 3)</text>

            {[52, 150, 248].map((x, i) => (
              <g key={x}>
                <line x1="180" y1="100" x2={x + 30} y2="118" stroke={INK} strokeWidth="1.8" />
                <rect
                  x={x}
                  y="118"
                  width="60"
                  height="42"
                  rx="6"
                  fill={i === 2 ? AMBER_PALE : GREEN_PALE}
                  stroke={i === 2 ? AMBER : GREEN}
                  strokeWidth="2"
                />
                <text x={x + 30} y="137" textAnchor="middle" fontSize="10" fontWeight="700" fill={INK}>Pod {i + 1}</text>
                <text x={x + 30} y="151" textAnchor="middle" fontSize="8.5" fontFamily="monospace" fill="#555">
                  {i === 2 ? 'Rebuilt' : 'Ready'}
                </text>
              </g>
            ))}
          </g>
        );

      case 8:
        // Overlay Networks — VXLAN tunnel across 2 Nodes
        return (
          <g>
            <rect x="22" y="34" width="112" height="114" rx="7" fill="#f8f9fa" stroke={INK} strokeWidth="2" />
            <text x="78" y="52" textAnchor="middle" fontSize="10" fontWeight="700" fill={INK}>Node 1 (10.244.1.0/24)</text>
            <rect x="38" y="64" width="80" height="36" rx="5" fill={BLUE_PALE} stroke={BLUE} strokeWidth="2" />
            <text x="78" y="86" textAnchor="middle" fontSize="10" fontFamily="monospace" fontWeight="700" fill={BLUE}>10.244.1.5</text>

            <rect x="226" y="34" width="112" height="114" rx="7" fill="#f8f9fa" stroke={INK} strokeWidth="2" />
            <text x="282" y="52" textAnchor="middle" fontSize="10" fontWeight="700" fill={INK}>Node 2 (10.244.2.0/24)</text>
            <rect x="242" y="64" width="80" height="36" rx="5" fill={GREEN_PALE} stroke={GREEN} strokeWidth="2" />
            <text x="282" y="86" textAnchor="middle" fontSize="10" fontFamily="monospace" fontWeight="700" fill={GREEN}>10.244.2.9</text>

            {/* Tunnel */}
            <rect x="142" y="70" width="76" height="26" rx="13" fill={AMBER_PALE} stroke={AMBER} strokeWidth="2" />
            <text x="180" y="87" textAnchor="middle" fontSize="9.5" fontWeight="700" fill={INK}>CNI Tunnel</text>
            <line x1="118" y1="83" x2="142" y2="83" stroke={BLUE} strokeWidth="2.4" />
            <line x1="218" y1="83" x2="242" y2="83" stroke={GREEN} strokeWidth="2.4" />
            <text x="180" y="130" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#666">No NAT · Flat IP</text>
          </g>
        );

      case 9:
        // Service & Ingress L7 -> L4 -> Pods
        return (
          <g>
            <rect x="20" y="68" width="72" height="44" rx="6" fill={BLUE_PALE} stroke={BLUE} strokeWidth="2.2" />
            <text x="56" y="88" textAnchor="middle" fontSize="10.5" fontWeight="700" fill={BLUE}>Ingress</text>
            <text x="56" y="102" textAnchor="middle" fontSize="8.5" fontFamily="monospace" fill={INK}>TLS + L7</text>

            <path d="M92 82 L134 56" stroke={INK} strokeWidth="2" />
            <path d="M92 98 L134 124" stroke={INK} strokeWidth="2" />

            <rect x="134" y="36" width="84" height="38" rx="5" fill={AMBER_PALE} stroke={AMBER} strokeWidth="2" />
            <text x="176" y="54" textAnchor="middle" fontSize="10" fontWeight="700" fill={INK}>Svc /api</text>
            <text x="176" y="67" textAnchor="middle" fontSize="8.5" fontFamily="monospace" fill="#666">ClusterIP</text>

            <rect x="134" y="106" width="84" height="38" rx="5" fill={SLATE} stroke={INK} strokeWidth="2" />
            <text x="176" y="124" textAnchor="middle" fontSize="10" fontWeight="700" fill={INK}>Svc /web</text>
            <text x="176" y="137" textAnchor="middle" fontSize="8.5" fontFamily="monospace" fill="#666">ClusterIP</text>

            {[34, 70, 108, 142].map((y, idx) => (
              <g key={y}>
                <line x1="218" y1={idx < 2 ? 55 : 125} x2="262" y2={y + 12} stroke={INK} strokeWidth="1.6" />
                <rect x="262" y={y} width="76" height="24" rx="4" fill={GREEN_PALE} stroke={GREEN} strokeWidth="1.8" />
                <text x="300" y={y + 16} textAnchor="middle" fontSize="9.5" fontWeight="700" fill={INK}>Pod #{idx + 1}</text>
              </g>
            ))}
          </g>
        );

      case 10:
        // Troubleshooting states board
        return (
          <g>
            {[
              { x: 26, y: 28, title: 'Pending', cmd: 'describe pod', bg: AMBER_PALE, stroke: AMBER },
              { x: 186, y: 28, title: 'ImagePull', cmd: 'registry/secret', bg: BLUE_PALE, stroke: BLUE },
              { x: 26, y: 98, title: 'CrashLoop', cmd: 'logs --previous', bg: RED_PALE, stroke: RED },
              { x: 186, y: 98, title: 'OOMKilled', cmd: 'Exit Code 137', bg: RED_PALE, stroke: RED },
            ].map((c) => (
              <g key={c.title}>
                <rect x={c.x} y={c.y} width="148" height="54" rx="6" fill={c.bg} stroke={c.stroke} strokeWidth="2" />
                <text x={c.x + 74} y={c.y + 23} textAnchor="middle" fontSize="11.5" fontWeight="700" fill={INK}>{c.title}</text>
                <text x={c.x + 74} y={c.y + 42} textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill={c.stroke}>{c.cmd}</text>
              </g>
            ))}
          </g>
        );

      case 11:
        // RBAC 4 gates
        return (
          <g>
            {[
              { x: 20, label: 'AuthN', sub: 'Who?', bg: SLATE, stroke: INK },
              { x: 106, label: 'RBAC', sub: 'Allowed?', bg: BLUE_PALE, stroke: BLUE },
              { x: 192, label: 'Admit', sub: 'Policy', bg: AMBER_PALE, stroke: AMBER },
              { x: 278, label: 'etcd', sub: 'Saved', bg: GREEN_PALE, stroke: GREEN },
            ].map((s, idx) => (
              <g key={s.label}>
                <rect x={s.x} y="56" width="66" height="68" rx="7" fill={s.bg} stroke={s.stroke} strokeWidth="2" />
                <text x={s.x + 33} y="84" textAnchor="middle" fontSize="11" fontWeight="700" fill={INK}>{s.label}</text>
                <text x={s.x + 33} y="104" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#555">{s.sub}</text>
                {idx < 3 && <path d={`M${s.x + 66} 90 L${s.x + 86} 90`} stroke={INK} strokeWidth="2" />}
              </g>
            ))}
          </g>
        );

      case 12:
        // Container Runtime stack + Drain
        return (
          <g>
            <rect x="44" y="26" width="272" height="32" rx="5" fill={BLUE_PALE} stroke={BLUE} strokeWidth="2" />
            <text x="180" y="46" textAnchor="middle" fontSize="11" fontWeight="700" fill={BLUE}>kubelet (CRI gRPC)</text>
            <line x1="180" y1="58" x2="180" y2="74" stroke={INK} strokeWidth="2" />
            <rect x="44" y="74" width="272" height="32" rx="5" fill={AMBER_PALE} stroke={AMBER} strokeWidth="2" />
            <text x="180" y="94" textAnchor="middle" fontSize="11" fontWeight="700" fill={INK}>containerd / CRI-O</text>
            <line x1="180" y1="106" x2="180" y2="122" stroke={INK} strokeWidth="2" />
            <rect x="44" y="122" width="272" height="32" rx="5" fill={GREEN_PALE} stroke={GREEN} strokeWidth="2" />
            <text x="180" y="142" textAnchor="middle" fontSize="11" fontWeight="700" fill={GREEN}>runc (OCI) → Linux Kernel</text>
          </g>
        );

      case 13:
        // Health Probes heartbeat
        return (
          <g>
            <rect x="26" y="34" width="308" height="114" rx="8" fill="#ffffff" stroke={INK} strokeWidth="2" />
            <polyline
              points="40,96 86,96 102,64 118,120 134,86 150,96 212,96 226,70 240,116 254,96 316,96"
              fill="none"
              stroke={GREEN}
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            <rect x="42" y="42" width="82" height="20" rx="4" fill={AMBER_PALE} stroke={AMBER} strokeWidth="1.4" />
            <text x="83" y="56" textAnchor="middle" fontSize="9.5" fontWeight="700" fill={INK}>Startup</text>

            <rect x="138" y="42" width="84" height="20" rx="4" fill={BLUE_PALE} stroke={BLUE} strokeWidth="1.4" />
            <text x="180" y="56" textAnchor="middle" fontSize="9.5" fontWeight="700" fill={BLUE}>Readiness</text>

            <rect x="236" y="42" width="82" height="20" rx="4" fill={RED_PALE} stroke={RED} strokeWidth="1.4" />
            <text x="277" y="56" textAnchor="middle" fontSize="9.5" fontWeight="700" fill={RED}>Liveness</text>

            <text x="180" y="136" textAnchor="middle" fontSize="10" fontFamily="monospace" fill="#666">HTTP /healthz · TCP · exec</text>
          </g>
        );

      case 14:
        // Requests, Limits & ResourceQuota
        return (
          <g>
            <rect x="34" y="32" width="292" height="118" rx="8" fill="#f8f9fa" stroke={INK} strokeWidth="2" />
            <text x="180" y="52" textAnchor="middle" fontSize="11" fontWeight="700" fill={INK}>Namespace ResourceQuota (8 CPU / 16Gi)</text>
            <rect x="54" y="68" width="252" height="30" rx="4" fill="#ffffff" stroke={INK} strokeWidth="1.6" />
            <rect x="56" y="70" width="132" height="26" rx="3" fill={BLUE_PALE} />
            <rect x="188" y="70" width="76" height="26" rx="3" fill={AMBER_PALE} />
            <text x="122" y="87" textAnchor="middle" fontSize="10" fontWeight="700" fill={BLUE}>Requests (Đặt chỗ)</text>
            <text x="226" y="87" textAnchor="middle" fontSize="10" fontWeight="700" fill={AMBER}>Burst</text>
            <line x1="264" y1="62" x2="264" y2="106" stroke={RED} strokeWidth="2.4" strokeDasharray="3 2" />
            <text x="264" y="124" textAnchor="middle" fontSize="10" fontWeight="700" fill={RED}>Limits (Trần)</text>
          </g>
        );

      case 15:
        // Persistent Storage: Pod -> PVC -> PV -> Cloud Disk
        return (
          <g>
            {[
              { x: 22, title: 'Stateful Pod', sub: 'db-0', bg: GREEN_PALE, stroke: GREEN },
              { x: 136, title: 'PVC', sub: '50Gi RWO', bg: BLUE_PALE, stroke: BLUE },
              { x: 250, title: 'PV / EBS', sub: 'Retain', bg: AMBER_PALE, stroke: AMBER },
            ].map((b, i) => (
              <g key={b.title}>
                <rect x={b.x} y="54" width="88" height="72" rx="7" fill={b.bg} stroke={b.stroke} strokeWidth="2.2" />
                <text x={b.x + 44} y="84" textAnchor="middle" fontSize="11" fontWeight="700" fill={INK}>{b.title}</text>
                <text x={b.x + 44} y="104" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#555">{b.sub}</text>
                {i < 2 && <path d={`M${b.x + 88} 90 L${b.x + 114} 90`} stroke={INK} strokeWidth="2.2" />}
              </g>
            ))}
          </g>
        );

      case 16:
        // ConfigMap & Secrets injected into Pod
        return (
          <g>
            <rect x="30" y="34" width="114" height="48" rx="6" fill={BLUE_PALE} stroke={BLUE} strokeWidth="2" />
            <text x="87" y="55" textAnchor="middle" fontSize="10.5" fontWeight="700" fill={BLUE}>ConfigMap</text>
            <text x="87" y="70" textAnchor="middle" fontSize="9" fontFamily="monospace" fill="#555">APP_ENV=prod</text>

            <rect x="30" y="98" width="114" height="48" rx="6" fill={RED_PALE} stroke={RED} strokeWidth="2" />
            <text x="87" y="119" textAnchor="middle" fontSize="10.5" fontWeight="700" fill={RED}>Secret / Vault</text>
            <text x="87" y="134" textAnchor="middle" fontSize="9" fontFamily="monospace" fill="#555">DB_PASS=***</text>

            <path d="M144 58 L206 84" stroke={BLUE} strokeWidth="2" />
            <path d="M144 122 L206 96" stroke={RED} strokeWidth="2" />

            <rect x="206" y="48" width="124" height="84" rx="8" fill={GREEN_PALE} stroke={GREEN} strokeWidth="2.2" />
            <text x="268" y="80" textAnchor="middle" fontSize="11.5" fontWeight="700" fill={INK}>Stateless Pod</text>
            <text x="268" y="100" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#555">Env + tmpfs Vol</text>
          </g>
        );

      case 17:
        // CRD + Operator Reconciliation Loop
        return (
          <g>
            <rect x="26" y="60" width="104" height="60" rx="6" fill={BLUE_PALE} stroke={BLUE} strokeWidth="2.2" />
            <text x="78" y="84" textAnchor="middle" fontSize="11" fontWeight="700" fill={BLUE}>CRD YAML</text>
            <text x="78" y="102" textAnchor="middle" fontSize="9" fontFamily="monospace" fill={INK}>kind: Postgres</text>

            <path d="M130 90 L172 90" stroke={INK} strokeWidth="2.2" />

            <circle cx="246" cy="90" r="52" fill={AMBER_PALE} stroke={AMBER} strokeWidth="2.4" strokeDasharray="8 5" />
            <text x="246" y="82" textAnchor="middle" fontSize="11" fontWeight="700" fill={INK}>Operator</text>
            <text x="246" y="98" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill={AMBER}>Observe → Diff</text>
            <text x="246" y="112" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill={GREEN}>→ Act Loop</text>
          </g>
        );

      case 18:
        // Affinity, Taints & GPU scheduling
        return (
          <g>
            <rect x="24" y="64" width="90" height="52" rx="6" fill={BLUE_PALE} stroke={BLUE} strokeWidth="2" />
            <text x="69" y="86" textAnchor="middle" fontSize="10.5" fontWeight="700" fill={BLUE}>AI Pod</text>
            <text x="69" y="102" textAnchor="middle" fontSize="8.5" fontFamily="monospace" fill={INK}>toleration:gpu</text>

            <path d="M114 90 L166 56" stroke={GREEN} strokeWidth="2.4" />
            <path d="M114 90 L166 126" stroke={RED} strokeWidth="1.8" strokeDasharray="4 3" />

            <rect x="166" y="28" width="166" height="52" rx="6" fill={GREEN_PALE} stroke={GREEN} strokeWidth="2.2" />
            <text x="249" y="50" textAnchor="middle" fontSize="10.5" fontWeight="700" fill={GREEN}>GPU Node (Taint=gpu)</text>
            <text x="249" y="67" textAnchor="middle" fontSize="9" fontFamily="monospace" fill={INK}>MATCHED ✓</text>

            <rect x="166" y="100" width="166" height="52" rx="6" fill="#f8f9fa" stroke={INK} strokeWidth="1.8" />
            <text x="249" y="122" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#7f8c8d">CPU-only Node</text>
            <text x="249" y="139" textAnchor="middle" fontSize="9" fontFamily="monospace" fill={RED}>Skipped</text>
          </g>
        );

      case 19:
        // QoS Eviction Ladder
        return (
          <g>
            {[
              { y: 26, label: '1. Guaranteed (req == limit)', note: 'An toàn nhất', bg: GREEN_PALE, stroke: GREEN },
              { y: 74, label: '2. Burstable (req < limit)', note: 'Đuổi thứ 2', bg: AMBER_PALE, stroke: AMBER },
              { y: 122, label: '3. BestEffort (no req/limit)', note: 'Đuổi ĐẦU TIÊN', bg: RED_PALE, stroke: RED },
            ].map((q) => (
              <g key={q.label}>
                <rect x="34" y={q.y} width="292" height="36" rx="6" fill={q.bg} stroke={q.stroke} strokeWidth="2" />
                <text x="48" y={q.y + 22} fontSize="10.5" fontWeight="700" fill={INK}>{q.label}</text>
                <text x="314" y={q.y + 22} textAnchor="end" fontSize="9.5" fontFamily="monospace" fontWeight="700" fill={q.stroke}>{q.note}</text>
              </g>
            ))}
          </g>
        );

      case 20:
      default:
        // HPA + PDB + Multi-AZ Resiliency
        return (
          <g>
            <rect x="26" y="24" width="308" height="34" rx="6" fill={BLUE_PALE} stroke={BLUE} strokeWidth="2" />
            <text x="180" y="45" textAnchor="middle" fontSize="11" fontWeight="700" fill={BLUE}>HPA Auto-Scale (2 → 12 Pods) + PDB minAvailable: 80%</text>
            {[
              { x: 26, az: 'Zone A' },
              { x: 134, az: 'Zone B' },
              { x: 242, az: 'Zone C' },
            ].map((z) => (
              <g key={z.az}>
                <rect x={z.x} y="74" width="92" height="78" rx="6" fill="#f8f9fa" stroke={INK} strokeWidth="2" />
                <text x={z.x + 46} y="94" textAnchor="middle" fontSize="10" fontWeight="700" fill={INK}>{z.az}</text>
                <rect x={z.x + 12} y="104" width="30" height="34" rx="4" fill={GREEN_PALE} stroke={GREEN} strokeWidth="1.6" />
                <rect x={z.x + 50} y="104" width="30" height="34" rx="4" fill={GREEN_PALE} stroke={GREEN} strokeWidth="1.6" />
              </g>
            ))}
          </g>
        );
    }
  };

  return (
    <svg
      viewBox="0 0 360 180"
      className={className}
      role="img"
      aria-label={`Minh họa Chương ${chapterId}`}
    >
      <rect width="360" height="180" fill="#ffffff" />
      {renderScene()}
    </svg>
  );
};
