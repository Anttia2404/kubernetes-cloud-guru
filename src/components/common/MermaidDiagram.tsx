import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import mermaid from 'mermaid';
import {
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Copy,
  Check,
  Maximize2,
  Minimize2,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Sparkles,
  X,
  ArrowRight,
} from 'lucide-react';

interface MermaidDiagramProps {
  chart: string;
  title?: string;
  caption?: string;
  theme?: 'light' | 'dark';
  minHeight?: number;
}

type NodeRole = 'client' | 'control' | 'workload' | 'storage' | 'runtime';

interface ParsedNodeInfo {
  id: string;
  label: string;
  role: NodeRole;
  incoming: string[];
  outgoing: string[];
}

const ROLE_META: Record<
  NodeRole,
  { label: string; dot: string; badgeBg: string; badgeText: string; badgeBorder: string }
> = {
  client: {
    label: 'Client / kubectl',
    dot: '#2c3e50',
    badgeBg: '#eef2f6',
    badgeText: '#2c3e50',
    badgeBorder: '#cbd5e1',
  },
  control: {
    label: 'Control Plane / Net',
    dot: '#326ce5',
    badgeBg: '#eef4ff',
    badgeText: '#1e3a8a',
    badgeBorder: '#c6dafc',
  },
  workload: {
    label: 'Pods / Worker',
    dot: '#45670d',
    badgeBg: '#eef7ee',
    badgeText: '#3b590b',
    badgeBorder: '#c5e1a5',
  },
  storage: {
    label: 'etcd / Storage',
    dot: '#475569',
    badgeBg: '#f1f5f9',
    badgeText: '#334155',
    badgeBorder: '#cbd5e1',
  },
  runtime: {
    label: 'Probes / HPA / cgroups',
    dot: '#d97706',
    badgeBg: '#fef9e7',
    badgeText: '#b45309',
    badgeBorder: '#fde68a',
  },
};

function classifyK8sNode(label: string): NodeRole {
  const s = label.toLowerCase();

  if (
    /cgroup|oom|limit|quota|probe|liveness|readiness|startup|hpa|pdb|alert|pending|crash|throttl|taint|qos|metrics|prometheus|keda|event/.test(
      s
    )
  ) {
    return 'runtime';
  }

  if (
    /etcd|\bpv\b|\bpvc\b|storage|volume|disk|ebs|csi|overlay|lowerdir|upperdir|registry|secret|configmap|vault|snapshot|database|\bdb\b/.test(
      s
    )
  ) {
    return 'storage';
  }

  if (
    /apiserver|api server|scheduler|controller|control plane|ingress|gateway|service|loadbalancer|\blb\b|kube-proxy|cni|vxlan|bgp|dns|coredns|rbac|auth|admission|operator|crd|karpenter|autoscaler/.test(
      s
    )
  ) {
    return 'control';
  }

  if (/\buser\b|client|kubectl|dev|browser|ci\/cd|git|source|request|traffic|admin/.test(s)) {
    return 'client';
  }

  return 'workload';
}

function explainK8sNode(label: string, role: NodeRole): string {
  const s = label.toLowerCase();
  if (/apiserver|api server/.test(s)) {
    return 'Cổng giao tiếp trung tâm duy nhất của cả cụm Kubernetes: xác thực (AuthN), kiểm tra quyền (RBAC), kiểm duyệt YAML (Admission) rồi ghi xuống etcd.';
  }
  if (/etcd/.test(s)) {
    return 'Cơ sở dữ liệu Key-Value phân tán dùng Raft Consensus, lưu toàn bộ trạng thái mong muốn (Desired State) và cấu hình của cụm Kubernetes.';
  }
  if (/scheduler/.test(s)) {
    return 'Bộ lập lịch quét các Pod mới tạo chưa có Node, lọc theo tài nguyên CPU/RAM/Taint/Affinity rồi chọn Worker Node phù hợp nhất.';
  }
  if (/controller|replicaset|deployment/.test(s)) {
    return 'Vòng lặp đối chiếu liên tục (Reconciliation Loop): thấy số Pod thực tế khác Desired State là tự động tạo thêm hoặc xóa bớt để tự phục hồi.';
  }
  if (/kubelet/.test(s)) {
    return 'Agent chạy trực tiếp trên mỗi Worker Node, nhận chỉ thị từ API Server rồi gọi containerd khởi chạy container và chạy các Health Probes.';
  }
  if (/containerd|cri|runtime/.test(s)) {
    return 'Container Runtime chịu trách nhiệm kéo OCI Image từ Registry, thiết lập Linux Namespaces/cgroups và bật tiến trình container.';
  }
  if (/ingress|gateway/.test(s)) {
    return 'Bộ định tuyến Layer 7 (HTTP/HTTPS) bóc chứng chỉ TLS và chia đường dẫn URL (/api, /web) tới đúng Service nội bộ.';
  }
  if (/service|kube-proxy|clusterip|nodeport/.test(s)) {
    return 'Lớp IP ảo ổn định đại diện cho một nhóm Pod đang thay đổi IP liên tục; kube-proxy cập nhật iptables/IPVS để cân bằng tải lưu lượng.';
  }
  if (/coredns|\bdns\b/.test(s)) {
    return 'Hệ thống DNS nội bộ giúp các Pod gọi nhau bằng tên thân thiện như `payment-svc.prod.svc.cluster.local` thay vì nhớ IP động.';
  }
  if (/cni|vxlan|bgp|veth|bridge/.test(s)) {
    return 'Plugin mạng CNI cấp IP riêng cho từng Pod và xây dựng mạng phẳng để mọi Pod giao tiếp trực tiếp không cần NAT qua nhiều Worker Node.';
  }
  if (/hpa|autoscaler|keda|karpenter/.test(s)) {
    return 'Bộ tự động co giãn theo dõi CPU/RAM/Queue để nhân bản thêm Pod hoặc gọi Cloud tạo thêm Node khi traffic tăng đột biến.';
  }
  if (/probe|liveness|readiness|startup/.test(s)) {
    return 'Cơ chế khám sức khỏe: Readiness quyết định Pod có được nhận traffic hay không, còn Liveness tự động restart container khi bị treo.';
  }
  if (/cgroup|oom|qos|limit/.test(s)) {
    return 'Linux cgroups giới hạn trần CPU (vượt trần bị throttle chậm lại) và trần RAM (vượt trần bị OOMKiller giết ngay bằng Exit 137).';
  }
  if (/overlay|lowerdir|upperdir|layer/.test(s)) {
    return 'Hệ thống tệp nhiều lớp Copy-on-Write: mọi container dùng chung các lớp Image chỉ đọc (lowerdir) và chỉ ghi thay đổi lên tầng trên (upperdir).';
  }
  if (/\bpv\b|\bpvc\b|csi|storage|volume|ebs/.test(s)) {
    return 'Cơ chế tách biệt lưu trữ bền vững (PersistentVolume) khỏi vòng đời ngắn ngủi của Pod để dữ liệu Database không mất khi Pod restart.';
  }
  if (/rbac|auth|admission/.test(s)) {
    return 'Chuỗi chốt chặn bảo mật kiểm soát ai được phép làm gì trên namespace nào và ngăn chặn cấu hình container đặc quyền nguy hiểm.';
  }
  if (/kubectl/.test(s)) {
    return 'Công cụ dòng lệnh chính gửi các yêu cầu REST API (YAML/JSON) từ máy kỹ sư hoặc CI/CD tới kube-apiserver.';
  }
  if (role === 'client') {
    return 'Nguồn gửi yêu cầu từ người dùng cuối, lập trình viên (kubectl) hoặc hệ thống CI/CD đi vào cụm Kubernetes.';
  }
  if (role === 'control') {
    return 'Thành phần điều phối/định tuyến giúp duy trì trạng thái chuẩn và dẫn lưu lượng tới đúng workload.';
  }
  if (role === 'storage') {
    return 'Tầng lưu trữ bền vững (etcd, PV/PVC, Image Registry hoặc ConfigMap/Secret) bảo toàn dữ liệu qua các lần khởi động lại.';
  }
  if (role === 'runtime') {
    return 'Cơ chế giám sát, giới hạn tài nguyên hoặc tự động phản ứng sự cố giúp cụm vận hành ổn định trên production.';
  }
  return 'Đơn vị thực thi ứng dụng (Pod / Container / Worker Node) nơi mã nguồn dịch vụ thực sự chạy và phục vụ người dùng.';
}

function parseMermaidGraph(rawChart: string): {
  nodes: ParsedNodeInfo[];
  edges: Array<{ from: string; to: string }>;
} {
  const trimmed = rawChart.trim();
  const nodeMap = new Map<string, ParsedNodeInfo>();
  const nodeRegex =
    /\b([A-Za-z][A-Za-z0-9_]*)\s*(?:\["([^"]+)"\]|\{"([^"]+)"\}|\("([^"]+)"\)|\[([^\]]+)\])/g;
  let match: RegExpExecArray | null;

  while ((match = nodeRegex.exec(trimmed)) !== null) {
    const id = match[1];
    if (/^(subgraph|end|flowchart|graph|direction|classDef|class|style)$/i.test(id)) continue;
    const rawLabel = (match[2] ?? match[3] ?? match[4] ?? match[5] ?? id)
      .replace(/<br\s*\/?>/gi, ' ')
      .replace(/\\n/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (!nodeMap.has(id)) {
      nodeMap.set(id, {
        id,
        label: rawLabel,
        role: classifyK8sNode(rawLabel),
        incoming: [],
        outgoing: [],
      });
    }
  }

  const edges: Array<{ from: string; to: string }> = [];
  const edgeRegex =
    /\b([A-Za-z][A-Za-z0-9_]*)\s*(?:-->|-.->|==>|--[^>]*-->|-\.[^>]*\.->)\s*(?:\|[^|]*\|\s*)?([A-Za-z][A-Za-z0-9_]*)/g;
  let eMatch: RegExpExecArray | null;
  while ((eMatch = edgeRegex.exec(trimmed)) !== null) {
    const from = eMatch[1];
    const to = eMatch[2];
    if (nodeMap.has(from) && nodeMap.has(to)) {
      edges.push({ from, to });
      const fromNode = nodeMap.get(from)!;
      const toNode = nodeMap.get(to)!;
      if (!fromNode.outgoing.includes(to)) fromNode.outgoing.push(to);
      if (!toNode.incoming.includes(from)) toNode.incoming.push(from);
    }
  }

  return { nodes: Array.from(nodeMap.values()), edges };
}

function applyEditorialK8sStyling(rawChart: string): string {
  const trimmed = rawChart.trim();
  if (!/^(flowchart|graph)\s+/i.test(trimmed) || /classDef\s+/i.test(trimmed)) {
    return trimmed;
  }

  const { nodes } = parseMermaidGraph(trimmed);
  if (nodes.length === 0) return trimmed;

  const defs = [
    'classDef k8sClient fill:#dfe7ef,stroke:#2c3e50,stroke-width:2px,color:#212529',
    'classDef k8sControl fill:#eef4ff,stroke:#326ce5,stroke-width:2.2px,color:#1e3a8a',
    'classDef k8sWorkload fill:#eef7ee,stroke:#45670d,stroke-width:2px,color:#212529',
    'classDef k8sStorage fill:#f1f3f5,stroke:#2c3e50,stroke-width:2px,color:#212529',
    'classDef k8sRuntime fill:#fef9e7,stroke:#d97706,stroke-width:2px,color:#212529',
  ];

  const grouped: Record<NodeRole, string[]> = {
    client: [],
    control: [],
    workload: [],
    storage: [],
    runtime: [],
  };
  nodes.forEach((n) => grouped[n.role].push(n.id));

  const classAssignments: string[] = [];
  if (grouped.client.length) classAssignments.push(`class ${grouped.client.join(',')} k8sClient`);
  if (grouped.control.length) classAssignments.push(`class ${grouped.control.join(',')} k8sControl`);
  if (grouped.workload.length) classAssignments.push(`class ${grouped.workload.join(',')} k8sWorkload`);
  if (grouped.storage.length) classAssignments.push(`class ${grouped.storage.join(',')} k8sStorage`);
  if (grouped.runtime.length) classAssignments.push(`class ${grouped.runtime.join(',')} k8sRuntime`);

  return `${trimmed}\n    ${defs.join('\n    ')}\n    ${classAssignments.join('\n    ')}`;
}

export const MermaidDiagram: React.FC<MermaidDiagramProps> = ({
  chart,
  title,
  caption,
  theme = 'light',
  minHeight = 250,
}) => {
  const reactId = useId().replace(/:/g, '');
  const [svg, setSvg] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [scale, setScale] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0 });
  const didDrag = useRef(false);
  const svgContainerRef = useRef<HTMLDivElement>(null);

  const [copied, setCopied] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [flowAnimated, setFlowAnimated] = useState(true);
  const [activeNodeId, setActiveNodeId] = useState<string | null>(null);
  const [roleFilter, setRoleFilter] = useState<NodeRole | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const parsed = useMemo(() => parseMermaidGraph(chart), [chart]);
  const nodeById = useMemo(() => {
    const m = new Map<string, ParsedNodeInfo>();
    parsed.nodes.forEach((n) => m.set(n.id, n));
    return m;
  }, [parsed.nodes]);

  useEffect(() => {
    setActiveNodeId(null);
    setRoleFilter(null);
    setIsPlaying(false);
  }, [chart]);

  useEffect(() => {
    if (!isPlaying || parsed.nodes.length === 0) return;
    if (!activeNodeId) {
      setActiveNodeId(parsed.nodes[0].id);
    }
    const timer = window.setInterval(() => {
      setActiveNodeId((curr) => {
        const idx = parsed.nodes.findIndex((n) => n.id === curr);
        const nextIdx = idx < 0 || idx + 1 >= parsed.nodes.length ? 0 : idx + 1;
        return parsed.nodes[nextIdx].id;
      });
    }, 2400);
    return () => window.clearInterval(timer);
  }, [isPlaying, parsed.nodes, activeNodeId]);

  useEffect(() => {
    let cancelled = false;
    async function renderChart() {
      if (!chart.trim()) {
        setSvg('');
        setError(null);
        return;
      }
      try {
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: 'loose',
          theme: 'base',
          flowchart: {
            useMaxWidth: false,
            htmlLabels: true,
            curve: 'basis',
          },
          themeVariables: {
            background: '#ffffff',
            primaryColor: '#dfe7ef',
            primaryBorderColor: '#2c3e50',
            primaryTextColor: '#212529',
            lineColor: '#2c3e50',
            secondaryColor: '#fafafa',
            tertiaryColor: '#ffffff',
            clusterBkg: '#fafafa',
            clusterBorder: '#cbd5e1',
            edgeLabelBackground: '#ffffff',
            fontFamily: 'PT Sans, Helvetica Neue, Arial, sans-serif',
            fontSize: '14px',
          },
        });
        const uniqueId = `k8s_mmd_${reactId}_${Date.now()}`;
        const styledChart = applyEditorialK8sStyling(chart);
        const { svg: renderedSvg } = await mermaid.render(uniqueId, styledChart);
        if (!cancelled) {
          setSvg(renderedSvg);
          setError(null);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Mermaid syntax error');
        }
      }
    }
    renderChart();
    return () => {
      cancelled = true;
    };
  }, [chart, theme, reactId]);

  useEffect(() => {
    const container = svgContainerRef.current;
    if (!container || !svg) return;
    const svgEl = container.querySelector('svg');
    if (!svgEl) return;

    const svgNs = 'http://www.w3.org/2000/svg';
    svgEl.querySelectorAll('.mmd-packet-layer').forEach((el) => el.remove());

    const nodeElements = Array.from(svgEl.querySelectorAll<SVGGElement>('g.node'));
    const cleanups: Array<() => void> = [];

    nodeElements.forEach((nodeEl) => {
      const domId = nodeEl.getAttribute('id') || '';
      const matchedNode = parsed.nodes.find((n) => {
        const pattern = new RegExp(`(^|[-_])${n.id}([-_]|$)`);
        return pattern.test(domId);
      });
      if (!matchedNode) return;

      const isActive = activeNodeId === matchedNode.id;
      const isRoleMatch = roleFilter ? matchedNode.role === roleFilter : false;
      const isNeighbor = activeNodeId
        ? matchedNode.incoming.includes(activeNodeId) || matchedNode.outgoing.includes(activeNodeId)
        : false;

      nodeEl.classList.remove('mmd-node-active', 'mmd-node-dimmed');
      if (activeNodeId) {
        if (isActive) {
          nodeEl.classList.add('mmd-node-active');
        } else if (!isNeighbor) {
          nodeEl.classList.add('mmd-node-dimmed');
        }
      } else if (roleFilter) {
        if (isRoleMatch) {
          nodeEl.classList.add('mmd-node-active');
        } else {
          nodeEl.classList.add('mmd-node-dimmed');
        }
      }

      const onClick = (ev: MouseEvent) => {
        if (didDrag.current) return;
        ev.stopPropagation();
        setIsPlaying(false);
        setRoleFilter(null);
        setActiveNodeId((prev) => (prev === matchedNode.id ? null : matchedNode.id));
      };
      nodeEl.addEventListener('click', onClick);
      cleanups.push(() => nodeEl.removeEventListener('click', onClick));
    });

    const edgePaths = Array.from(
      svgEl.querySelectorAll<SVGElement>(
        'path.flowchart-link, .edgePaths path.path, line.messageLine0, line.messageLine1, path.messageLine0, path.messageLine1'
      )
    );

    const packetLayer = document.createElementNS(svgNs, 'g');
    packetLayer.setAttribute('class', 'mmd-packet-layer');
    packetLayer.setAttribute('pointer-events', 'none');

    edgePaths.forEach((edgeEl, idx) => {
      edgeEl.classList.remove('mmd-edge-flowing', 'mmd-edge-dimmed');
      const edgeId = edgeEl.getAttribute('id') || '';
      const connectedToActive = activeNodeId
        ? new RegExp(`(^|[-_])${activeNodeId}([-_]|$)`).test(edgeId)
        : true;

      if (activeNodeId && !connectedToActive) {
        edgeEl.classList.add('mmd-edge-dimmed');
      }

      if (!flowAnimated) return;
      if (activeNodeId && !connectedToActive) return;

      edgeEl.classList.add('mmd-edge-flowing');

      let dAttr = '';
      if (edgeEl.tagName.toLowerCase() === 'path') {
        dAttr = edgeEl.getAttribute('d') || '';
        try {
          const len = (edgeEl as SVGPathElement).getTotalLength();
          if (!Number.isFinite(len) || len < 22) return;
        } catch {
          return;
        }
      } else if (edgeEl.tagName.toLowerCase() === 'line') {
        const x1 = edgeEl.getAttribute('x1');
        const y1 = edgeEl.getAttribute('y1');
        const x2 = edgeEl.getAttribute('x2');
        const y2 = edgeEl.getAttribute('y2');
        if (x1 && y1 && x2 && y2) {
          dAttr = `M ${x1} ${y1} L ${x2} ${y2}`;
        }
      }
      if (!dAttr) return;

      const dur = activeNodeId ? '1.35s' : '2.3s';
      const begin = `${((idx % 6) * 0.34).toFixed(2)}s`;

      const dot = document.createElementNS(svgNs, 'circle');
      dot.setAttribute('r', activeNodeId ? '4.8' : '3.8');
      dot.setAttribute('fill', '#326ce5');
      dot.setAttribute('stroke', '#ffffff');
      dot.setAttribute('stroke-width', '1.6');

      const motion = document.createElementNS(svgNs, 'animateMotion');
      motion.setAttribute('dur', dur);
      motion.setAttribute('begin', begin);
      motion.setAttribute('repeatCount', 'indefinite');
      motion.setAttribute('path', dAttr);
      dot.appendChild(motion);
      packetLayer.appendChild(dot);
    });

    if (flowAnimated && packetLayer.childNodes.length > 0) {
      svgEl.appendChild(packetLayer);
    }

    return () => {
      cleanups.forEach((fn) => fn());
    };
  }, [svg, flowAnimated, activeNodeId, roleFilter, parsed.nodes]);

  const handleReset = () => {
    setScale(1);
    setPan({ x: 0, y: 0 });
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    didDrag.current = false;
    setIsDragging(true);
    dragStart.current = { x: e.clientX - pan.x, y: e.clientY - pan.y };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    const nx = e.clientX - dragStart.current.x;
    const ny = e.clientY - dragStart.current.y;
    if (Math.abs(nx - pan.x) > 4 || Math.abs(ny - pan.y) > 4) {
      didDrag.current = true;
    }
    setPan({ x: nx, y: ny });
  };

  const handleMouseUp = () => setIsDragging(false);

  const handleWheel = (e: React.WheelEvent) => {
    if (!e.ctrlKey && !e.metaKey) return;
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.12 : -0.12;
    setScale((prev) => Math.min(2.6, Math.max(0.45, Number((prev + delta).toFixed(2)))));
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(chart);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // ignore
    }
  };

  const stepNode = (delta: number) => {
    if (parsed.nodes.length === 0) return;
    setIsPlaying(false);
    setRoleFilter(null);
    const currIdx = parsed.nodes.findIndex((n) => n.id === activeNodeId);
    const nextIdx =
      currIdx < 0
        ? delta > 0
          ? 0
          : parsed.nodes.length - 1
        : (currIdx + delta + parsed.nodes.length) % parsed.nodes.length;
    setActiveNodeId(parsed.nodes[nextIdx].id);
  };

  const activeNode = activeNodeId ? nodeById.get(activeNodeId) ?? null : null;
  const activeStepNumber = activeNode
    ? parsed.nodes.findIndex((n) => n.id === activeNode.id) + 1
    : 0;

  return (
    <figure
      className={`rounded border border-[#e5e5e5] dark:border-[#34383f] bg-white dark:bg-[#25282c] overflow-hidden ${
        expanded ? 'fixed inset-4 z-50 flex flex-col shadow-xl' : ''
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 min-h-[42px] py-1.5 border-b border-[#ecf0f1] dark:border-[#34383f] bg-[#f8f9fa] dark:bg-[#22252a]">
        <div className="flex items-center gap-2 min-w-0">
          <span className="font-mono text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-[#eef4ff] text-[#326ce5] border border-[#c6dafc] dark:bg-[#326ce5]/15 dark:text-[#7da9ff] dark:border-[#326ce5]/35 shrink-0">
            SƠ ĐỒ ĐỘNG
          </span>
          {title && (
            <span className="text-[13px] font-bold text-[#212529] dark:text-white truncate">
              {title}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1">
          {parsed.nodes.length > 1 && (
            <div className="inline-flex items-center gap-0.5 mr-1 pr-1.5 border-r border-[#dce1e6] dark:border-[#34383f]">
              <button
                type="button"
                onClick={() => {
                  setRoleFilter(null);
                  setIsPlaying((p) => !p);
                }}
                className={`inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-bold transition-colors cursor-pointer ${
                  isPlaying
                    ? 'bg-[#326ce5] text-white'
                    : 'bg-white dark:bg-[#2c3035] text-[#2c3e50] dark:text-[#e2e8f0] border border-[#dce1e6] dark:border-[#3a3f46] hover:border-[#326ce5]'
                }`}
                title="Tự động đi từng bước qua sơ đồ kiến trúc"
              >
                {isPlaying ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                <span>{isPlaying ? 'Tạm dừng' : 'Đi từng bước'}</span>
              </button>
              <button
                type="button"
                onClick={() => stepNode(-1)}
                className="p-1 rounded text-[#7f8c8d] hover:text-[#212529] dark:hover:text-white hover:bg-[#eeeeee] dark:hover:bg-[#32363c] cursor-pointer"
                title="Bước trước"
              >
                <SkipBack className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => stepNode(1)}
                className="p-1 rounded text-[#7f8c8d] hover:text-[#212529] dark:hover:text-white hover:bg-[#eeeeee] dark:hover:bg-[#32363c] cursor-pointer"
                title="Bước tiếp"
              >
                <SkipForward className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => setFlowAnimated((v) => !v)}
            className={`inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-mono font-bold transition-colors cursor-pointer mr-1 ${
              flowAnimated
                ? 'bg-[#eef4ff] text-[#326ce5] border border-[#c6dafc] dark:bg-[#326ce5]/15 dark:text-[#7da9ff]'
                : 'text-[#7f8c8d] border border-transparent hover:bg-[#eeeeee] dark:hover:bg-[#32363c]'
            }`}
            title="Bật/tắt gói tin chuyển động dọc mũi tên"
          >
            <Sparkles className="w-3 h-3" />
            <span className="hidden sm:inline">{flowAnimated ? 'Dòng chảy: Bật' : 'Dòng chảy: Tắt'}</span>
          </button>

          <button
            type="button"
            onClick={() => setScale((s) => Math.max(0.45, Number((s - 0.15).toFixed(2))))}
            className="p-1.5 rounded text-[#7f8c8d] hover:text-[#212529] dark:hover:text-white hover:bg-[#eeeeee] dark:hover:bg-[#32363c] transition-colors"
            title="Thu nhỏ"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <span className="font-mono text-[11px] text-[#7f8c8d] w-10 text-center tabular-nums">
            {Math.round(scale * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setScale((s) => Math.min(2.6, Number((s + 0.15).toFixed(2))))}
            className="p-1.5 rounded text-[#7f8c8d] hover:text-[#212529] dark:hover:text-white hover:bg-[#eeeeee] dark:hover:bg-[#32363c] transition-colors"
            title="Phóng to"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="p-1.5 rounded text-[#7f8c8d] hover:text-[#212529] dark:hover:text-white hover:bg-[#eeeeee] dark:hover:bg-[#32363c] transition-colors"
            title="Đặt lại góc nhìn"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="p-1.5 rounded text-[#7f8c8d] hover:text-[#212529] dark:hover:text-white hover:bg-[#eeeeee] dark:hover:bg-[#32363c] transition-colors"
            title="Sao chép mã Mermaid"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-[#45670d]" /> : <Copy className="w-3.5 h-3.5" />}
          </button>
          <button
            type="button"
            onClick={() => setExpanded((e) => !e)}
            className="p-1.5 rounded text-[#7f8c8d] hover:text-[#212529] dark:hover:text-white hover:bg-[#eeeeee] dark:hover:bg-[#32363c] transition-colors"
            title={expanded ? 'Thoát toàn màn hình' : 'Xem toàn màn hình'}
          >
            {expanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      <div
        className={`relative overflow-hidden select-none bg-white ${
          isDragging ? 'cursor-grabbing' : 'cursor-grab'
        } ${expanded ? 'flex-1' : ''}`}
        style={{
          minHeight: expanded ? undefined : minHeight,
          backgroundImage: 'radial-gradient(#e5e7eb 1px, transparent 1px)',
          backgroundSize: '18px 18px',
        }}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onWheel={handleWheel}
        onClick={() => {
          if (!didDrag.current && activeNodeId) {
            setIsPlaying(false);
            setActiveNodeId(null);
          }
        }}
      >
        {error ? (
          <div className="p-5 text-sm text-[#c0392b] font-mono">
            Không thể hiển thị sơ đồ Mermaid: {error}
          </div>
        ) : (
          <div
            className="w-full h-full flex items-center justify-center p-6 transition-transform duration-75 ease-out"
            style={{
              transform: `translate(${pan.x}px, ${pan.y}px) scale(${scale})`,
              transformOrigin: 'center center',
            }}
          >
            <div
              ref={svgContainerRef}
              className="mmd-interactive-svg [&_svg]:max-w-none [&_svg]:h-auto"
              dangerouslySetInnerHTML={{ __html: svg }}
            />
          </div>
        )}

        {parsed.nodes.length > 0 && !activeNode && (
          <div className="pointer-events-none absolute bottom-2 right-2.5 text-[11px] font-mono text-[#7f8c8d] bg-white/90 px-2 py-0.5 rounded border border-[#e5e7eb]">
            Bấm vào bất kỳ khối nào để xem giải thích · Kéo để di chuyển
          </div>
        )}
      </div>

      {activeNode && (
        <div className="px-4 py-3 border-t border-[#c6dafc] dark:border-[#326ce5]/35 bg-[#f4f8ff] dark:bg-[#1f2633] space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[10.5px] font-bold px-2 py-0.5 rounded bg-[#326ce5] text-white tabular-nums">
                BƯỚC {activeStepNumber}/{parsed.nodes.length}
              </span>
              <span
                className="font-mono text-[10.5px] font-bold px-2 py-0.5 rounded border"
                style={{
                  backgroundColor: ROLE_META[activeNode.role].badgeBg,
                  color: ROLE_META[activeNode.role].badgeText,
                  borderColor: ROLE_META[activeNode.role].badgeBorder,
                }}
              >
                {ROLE_META[activeNode.role].label}
              </span>
              <strong className="text-[14px] text-[#212529] dark:text-white">
                {activeNode.label}
              </strong>
            </div>
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setActiveNodeId(null);
              }}
              className="p-1 rounded text-[#7f8c8d] hover:text-[#212529] dark:hover:text-white cursor-pointer"
              title="Đóng giải thích"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <p className="text-[13.5px] text-[#334155] dark:text-[#d8dce0] leading-relaxed">
            {explainK8sNode(activeNode.label, activeNode.role)}
          </p>

          {(activeNode.incoming.length > 0 || activeNode.outgoing.length > 0) && (
            <div className="flex flex-wrap items-center gap-2 pt-1 text-[11.5px]">
              {activeNode.incoming.length > 0 && (
                <div className="flex flex-wrap items-center gap-1">
                  <span className="font-mono text-[#7f8c8d]">Nhận từ:</span>
                  {activeNode.incoming.map((id) => {
                    const n = nodeById.get(id);
                    if (!n) return null;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => {
                          setIsPlaying(false);
                          setActiveNodeId(id);
                        }}
                        className="px-2 py-0.5 rounded bg-white dark:bg-[#25282c] border border-[#dce1e6] dark:border-[#3a3f46] text-[#2c3e50] dark:text-[#e2e8f0] hover:border-[#326ce5] font-semibold cursor-pointer"
                      >
                        {n.label}
                      </button>
                    );
                  })}
                </div>
              )}
              {activeNode.incoming.length > 0 && activeNode.outgoing.length > 0 && (
                <ArrowRight className="w-3.5 h-3.5 text-[#94a3b8]" />
              )}
              {activeNode.outgoing.length > 0 && (
                <div className="flex flex-wrap items-center gap-1">
                  <span className="font-mono text-[#7f8c8d]">Gửi tới:</span>
                  {activeNode.outgoing.map((id) => {
                    const n = nodeById.get(id);
                    if (!n) return null;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => {
                          setIsPlaying(false);
                          setActiveNodeId(id);
                        }}
                        className="px-2 py-0.5 rounded bg-[#eef4ff] dark:bg-[#326ce5]/15 border border-[#c6dafc] dark:border-[#326ce5]/35 text-[#1e3a8a] dark:text-[#7da9ff] hover:bg-[#326ce5] hover:text-white font-semibold transition-colors cursor-pointer"
                      >
                        {n.label}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      <div className="px-3.5 py-2 border-t border-[#ecf0f1] dark:border-[#34383f] bg-[#fafafa] dark:bg-[#22252a] flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-[#7f8c8d]">
        <div className="flex flex-wrap items-center gap-1.5">
          {(Object.keys(ROLE_META) as NodeRole[]).map((role) => {
            const meta = ROLE_META[role];
            const active = roleFilter === role;
            return (
              <button
                key={role}
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setActiveNodeId(null);
                  setRoleFilter((prev) => (prev === role ? null : role));
                }}
                className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#212529] text-white border-[#212529] dark:bg-white dark:text-[#212529]'
                    : 'bg-white dark:bg-[#25282c] text-[#555555] dark:text-[#cbd5e1] border-[#e5e7eb] dark:border-[#3a3f46] hover:border-[#326ce5]'
                }`}
                title={`Lọc làm nổi bật nhóm ${meta.label}`}
              >
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: meta.dot }}
                />
                {meta.label}
              </button>
            );
          })}
        </div>
        {caption && (
          <figcaption className="font-sans italic text-[12px] text-[#7f8c8d]">
            {caption}
          </figcaption>
        )}
      </div>
    </figure>
  );
};
