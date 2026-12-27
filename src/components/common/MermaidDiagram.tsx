import React, { useEffect, useId, useRef, useState } from 'react';
import mermaid from 'mermaid';
import {
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Copy,
  Check,
  Maximize2,
  Minimize2,
} from 'lucide-react';

interface MermaidDiagramProps {
  chart: string;
  title?: string;
  caption?: string;
  theme?: 'light' | 'dark';
  minHeight?: number;
}

type NodeRole = 'client' | 'control' | 'workload' | 'storage' | 'runtime';

function classifyK8sNode(label: string): NodeRole {
  const s = label.toLowerCase();

  // Probes / cgroups / Quota / OOM / Evict / Taint / HPA / Alert / Trigger
  if (
    /cgroup|oom|limit|quota|probe|liveness|readiness|startup|hpa|pdb|alert|pending|crash|throttl|taint|qos|metrics|prometheus|keda|event/.test(
      s
    )
  ) {
    return 'runtime';
  }

  // Storage / etcd / PV / PVC / StorageClass / Registry / Layer / Disk / Secret / ConfigMap
  if (
    /etcd|\bpv\b|\bpvc\b|storage|volume|disk|ebs|csi|overlay|lowerdir|upperdir|registry|secret|configmap|vault|snapshot|database|\bdb\b/.test(
      s
    )
  ) {
    return 'storage';
  }

  // Control Plane / API Server / Scheduler / Controller / Ingress / Service / LB / CNI / Gateway / RBAC / Operator
  if (
    /apiserver|api server|scheduler|controller|control plane|ingress|gateway|service|loadbalancer|\blb\b|kube-proxy|cni|vxlan|bgp|dns|coredns|rbac|auth|admission|operator|crd|karpenter|autoscaler/.test(
      s
    )
  ) {
    return 'control';
  }

  // Client / User / kubectl / CI / Dev / Browser / Request
  if (
    /\buser\b|client|kubectl|dev|browser|ci\/cd|git|source|request|traffic|admin/.test(s)
  ) {
    return 'client';
  }

  // Default: Pods / Containers / Worker Nodes / kubelet / containerd
  return 'workload';
}

function applyEditorialK8sStyling(rawChart: string): string {
  const trimmed = rawChart.trim();
  if (!/^(flowchart|graph)\s+/i.test(trimmed) || /classDef\s+/i.test(trimmed)) {
    return trimmed;
  }

  const nodeRegex =
    /\b([A-Za-z][A-Za-z0-9_]*)\s*(?:\["([^"]+)"\]|\{"([^"]+)"\}|\("([^"]+)"\)|\[([^\]]+)\])/g;
  const roles = new Map<string, NodeRole>();
  let match: RegExpExecArray | null;

  while ((match = nodeRegex.exec(trimmed)) !== null) {
    const id = match[1];
    if (/^(subgraph|end|flowchart|graph|direction)$/i.test(id)) continue;
    const label = match[2] ?? match[3] ?? match[4] ?? match[5] ?? '';
    if (!roles.has(id)) {
      roles.set(id, classifyK8sNode(label));
    }
  }

  if (roles.size === 0) return trimmed;

  // Crisp Refactoring.Guru ink-on-white editorial palette accented in Kubernetes Cobalt Blue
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

  roles.forEach((role, id) => {
    grouped[role].push(id);
  });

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
  const [copied, setCopied] = useState(false);
  const [expanded, setExpanded] = useState(false);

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

  const handleReset = () => {
    setScale(1);
    setPan({ x: 0, y: 0 });
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    dragStart.current = { x: e.clientX - pan.x, y: e.clientY - pan.y };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    setPan({
      x: e.clientX - dragStart.current.x,
      y: e.clientY - dragStart.current.y,
    });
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

  return (
    <figure
      className={`rounded border border-[#e5e5e5] dark:border-[#34383f] bg-white dark:bg-[#25282c] overflow-hidden ${
        expanded ? 'fixed inset-4 z-50 flex flex-col shadow-lg' : ''
      }`}
    >
      {/* Header Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 min-h-[38px] py-1.5 border-b border-[#ecf0f1] dark:border-[#34383f] bg-[#f8f9fa] dark:bg-[#22252a]">
        <div className="flex items-center gap-2 min-w-0">
          <span className="font-mono text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-[#eef4ff] text-[#326ce5] border border-[#c6dafc] dark:bg-[#326ce5]/15 dark:text-[#7da9ff] dark:border-[#326ce5]/35 shrink-0">
            SƠ ĐỒ
          </span>
          {title && (
            <span className="text-[13px] font-bold text-[#212529] dark:text-white truncate">
              {title}
            </span>
          )}
        </div>
        <div className="flex items-center gap-0.5 text-[#7f8c8d] dark:text-[#9aa3ad]">
          <span className="hidden sm:inline text-[11px] font-mono text-[#999999] mr-2">
            drag to pan
          </span>
          <button
            type="button"
            onClick={() => setScale((s) => Math.max(0.45, Number((s - 0.15).toFixed(2))))}
            title="Thu nhỏ"
            className="p-1 rounded hover:bg-[#eeeeee] dark:hover:bg-[#34383f] hover:text-[#212529] dark:hover:text-white transition-colors duration-150"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <span className="font-mono text-[11px] w-10 text-center tabular-nums">
            {Math.round(scale * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setScale((s) => Math.min(2.6, Number((s + 0.15).toFixed(2))))}
            title="Phóng to"
            className="p-1 rounded hover:bg-[#eeeeee] dark:hover:bg-[#34383f] hover:text-[#212529] dark:hover:text-white transition-colors duration-150"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={handleReset}
            title="Reset zoom"
            className="p-1 rounded hover:bg-[#eeeeee] dark:hover:bg-[#34383f] hover:text-[#212529] dark:hover:text-white transition-colors duration-150"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={handleCopy}
            title="Copy Mermaid source"
            className="p-1 rounded hover:bg-[#eeeeee] dark:hover:bg-[#34383f] hover:text-[#212529] dark:hover:text-white transition-colors duration-150"
          >
            {copied ? (
              <Check className="w-3.5 h-3.5 text-[#45670d] dark:text-emerald-400" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setExpanded((e) => !e)}
            title={expanded ? 'Thu gọn' : 'Toàn màn hình'}
            className="p-1 rounded hover:bg-[#eeeeee] dark:hover:bg-[#34383f] hover:text-[#212529] dark:hover:text-white transition-colors duration-150"
          >
            {expanded ? (
              <Minimize2 className="w-3.5 h-3.5" />
            ) : (
              <Maximize2 className="w-3.5 h-3.5" />
            )}
          </button>
        </div>
      </div>

      {/* Pure White Editorial Plate */}
      <div
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onWheel={handleWheel}
        style={{ minHeight: expanded ? undefined : minHeight }}
        className={`bg-white relative overflow-hidden select-none flex items-center justify-center p-5 ${
          expanded ? 'flex-1' : ''
        } ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
      >
        {error ? (
          <div className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-md p-3 max-w-lg font-mono">
            {error}
          </div>
        ) : (
          <div
            style={{
              transform: `translate(${pan.x}px, ${pan.y}px) scale(${scale})`,
              transformOrigin: 'center center',
              transition: isDragging ? 'none' : 'transform 120ms ease-out',
            }}
            className="w-full flex items-center justify-center [&_svg]:max-w-full [&_svg]:h-auto"
            dangerouslySetInnerHTML={{ __html: svg }}
          />
        )}
      </div>

      {/* Legend + Editorial italic caption */}
      <figcaption className="px-3.5 py-2 border-t border-[#ecf0f1] dark:border-[#34383f] bg-[#fafafa] dark:bg-[#22252a] flex flex-wrap items-center justify-between gap-2 text-[12px]">
        <div className="flex flex-wrap items-center gap-3 font-mono text-[10px] text-[#7f8c8d]">
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#dfe7ef] border border-[#2c3e50]" /> Client / kubectl
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#eef4ff] border border-[#326ce5]" /> Control Plane / Net
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#eef7ee] border border-[#45670d]" /> Pods / Nodes
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#f1f3f5] border border-[#2c3e50]" /> etcd / Storage
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#fef9e7] border border-[#d97706]" /> Probes / Limits / HPA
          </span>
        </div>
        {caption && <span className="italic text-[#999999]">{caption}</span>}
      </figcaption>
    </figure>
  );
};
