import React from 'react';
import { LabId } from '../../types';
import { ContainerIsolationLab } from './ContainerIsolationLab';
import { PodSchedulerQoSLab } from './PodSchedulerQoSLab';
import { ServiceIngressLab } from './ServiceIngressLab';
import { KubectlDebuggerLab } from './KubectlDebuggerLab';
import { HpaRollingUpdateLab } from './HpaRollingUpdateLab';

interface LabsHubProps {
  activeLab: LabId;
  onSelectLab: (lab: LabId) => void;
}

const LAB_TABS: { id: LabId; num: string; title: string; chapters: string }[] = [
  { id: 'container-isolation', num: '01', title: 'Namespaces, cgroups & OverlayFS', chapters: 'Ch 2–5' },
  { id: 'pod-scheduler-qos', num: '02', title: 'Scheduler & QoS Eviction', chapters: 'Ch 14 & 19' },
  { id: 'service-ingress-router', num: '03', title: 'Ingress, Service & Probes', chapters: 'Ch 8, 9, 13' },
  { id: 'kubectl-debugger', num: '04', title: 'Kubectl Incident Debugger', chapters: 'Ch 10' },
  { id: 'hpa-rolling-update', num: '05', title: 'Rolling Update & HPA + PDB', chapters: 'Ch 7 & 20' },
];

export const LabsHub: React.FC<LabsHubProps> = ({ activeLab, onSelectLab }) => {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-8 py-8">
      <div className="mb-6">
        <div className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#326ce5] mb-1">
          Interactive Cloud &amp; Kubernetes Simulators
        </div>
        <h1 className="text-[28px] sm:text-[32px] font-bold text-[#212529] dark:text-white tracking-tight">
          Phòng Lab Thực hành Trực quan
        </h1>
        <p className="text-[15px] text-[#555555] dark:text-[#ced4da] mt-1.5 max-w-2xl">
          Tự tay kéo thanh giới hạn cgroups, gây OOMKilled, thử làm rớt Readiness Probe, debug sự cố Pod với kubectl và quan sát Rolling Update không downtime.
        </p>
      </div>

      {/* Editorial underline tabs */}
      <div className="flex flex-wrap gap-1 border-b border-[#e5e5e5] dark:border-[#34383f] mb-6">
        {LAB_TABS.map((tab) => {
          const active = tab.id === activeLab;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectLab(tab.id)}
              className={`px-3.5 py-2.5 text-[13px] font-bold border-b-2 transition-colors cursor-pointer -mb-px flex items-center gap-2 ${
                active
                  ? 'border-[#326ce5] text-[#326ce5] dark:text-[#7da9ff]'
                  : 'border-transparent text-[#666666] dark:text-[#9aa3ad] hover:text-[#212529] dark:hover:text-white'
              }`}
            >
              <span className="font-mono text-[11px] opacity-70">{tab.num}</span>
              <span>{tab.title}</span>
              <span className="hidden sm:inline font-mono text-[10px] opacity-60">({tab.chapters})</span>
            </button>
          );
        })}
      </div>

      {activeLab === 'container-isolation' && <ContainerIsolationLab />}
      {activeLab === 'pod-scheduler-qos' && <PodSchedulerQoSLab />}
      {activeLab === 'service-ingress-router' && <ServiceIngressLab />}
      {activeLab === 'kubectl-debugger' && <KubectlDebuggerLab />}
      {activeLab === 'hpa-rolling-update' && <HpaRollingUpdateLab />}
    </div>
  );
};
