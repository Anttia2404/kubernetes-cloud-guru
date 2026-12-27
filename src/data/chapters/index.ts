import { Chapter, PartMeta } from '../../types';
import { PART1_CHAPTERS } from './part1';
import { PART2A_CHAPTERS } from './part2a';
import { PART2B_CHAPTERS } from './part2b';
import { PART3_CHAPTERS } from './part3';

export const PARTS: PartMeta[] = [
  {
    id: 'part-1',
    title: 'Phần 1: Bản chất Containers (Linux Internals)',
    englishTitle: 'Making and Using Containers',
    description:
      'Hiểu tận gốc Linux Namespaces, cgroups, Network Namespaces (veth/Bridge/NAT) và OverlayFS trước khi bước vào Kubernetes.',
  },
  {
    id: 'part-2',
    title: 'Phần 2: Vận hành Containers trong Kubernetes',
    englishTitle: 'Containers in Kubernetes',
    description:
      'Làm chủ Control Plane, Deployments, CNI Networking, Service/Ingress, Debugging, RBAC, Probes, Storage, Config/Secrets và Operators.',
  },
  {
    id: 'part-3',
    title: 'Phần 3: Kubernetes Hiệu năng cao & Production',
    englishTitle: 'Performant Kubernetes',
    description:
      'Tối ưu lập lịch đa AZ/GPU (Affinity & Taints), Quality of Service (QoS), HPA Autoscaling, PDB và Giám sát bền bỉ.',
  },
];

export const CHAPTERS: Chapter[] = [
  ...PART1_CHAPTERS,
  ...PART2A_CHAPTERS,
  ...PART2B_CHAPTERS,
  ...PART3_CHAPTERS,
];

export function getChapterById(id: number): Chapter | undefined {
  return CHAPTERS.find((c) => c.id === id);
}

export function getChaptersByPart(partId: PartMeta['id']): Chapter[] {
  return CHAPTERS.filter((c) => c.partId === partId);
}
