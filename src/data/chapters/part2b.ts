import { Chapter } from '../../types';

export const PART2B_CHAPTERS: Chapter[] = [
  {
    id: 12,
    slug: 'container-runtime',
    partId: 'part-2',
    title: 'Container Runtime',
    subtitle: 'kubelet Node Service, Static Pods, CRI (containerd/CRI-O) & Node Drain',
    vietnameseTitle: 'Vận hành Worker Node: kubelet, Static Pods & Bảo trì Node',
    detailed: false,
    estimatedMinutes: 25,
    tags: ['kubelet', 'Static Pods', 'cordon', 'drain', 'CRI', 'Node Maintenance'],
    examEligible: true,
    overview:
      'Đi sâu vào trái tim mỗi Worker Node: `kubelet` chạy dưới dạng systemd service, tự quản lý các **Static Pods** của Control Plane từ `/etc/kubernetes/manifests/`, và quy trình bảo trì/nâng cấp Node không gây gián đoạn (`cordon` → `drain` → `uncordon`).',
    beginnerAnalogy: {
      title: 'Di tản khách sang phòng khác trước khi sửa chữa tầng lầu',
      story:
        'Trước khi nâng cấp hệ điều hành cho 1 tầng khách sạn (Worker Node), lễ tân treo biển "Ngừng nhận khách mới" (`kubectl cordon`), lịch sự mời khách đang ở chuyển sang tầng khác (`kubectl drain`), sửa xong rồi mới mở lại (`kubectl uncordon`).',
      mapping: [
        { realWorld: 'Biển ngừng nhận khách mới', cloudConcept: 'kubectl cordon <node> (SchedulingDisabled)' },
        { realWorld: 'Di tản khách sang tầng khác an toàn', cloudConcept: 'kubectl drain <node> (tôn trọng PDB & bỏ qua DaemonSet)' },
        { realWorld: 'Nhân viên thường trực tự bật khi mở điện', cloudConcept: 'Static Pods (/etc/kubernetes/manifests/*.yaml)' },
      ],
    },
    keyConcepts: [
      { term: 'Static Pods', explanation: 'Các Pod được `kubelet` tự đọc trực tiếp từ thư mục cục bộ (`/etc/kubernetes/manifests/`) mà không cần API Server — chính là cách Kubernetes khởi chạy `kube-apiserver` và `etcd` ban đầu!' },
      { term: 'kubectl cordon vs drain', explanation: '`cordon` chỉ chặn Pod mới đặt lên Node; `drain` vừa cordon vừa trục xuất (evict) an toàn các Pod đang chạy sang Node khác.' },
      { term: 'crictl (CRI CLI)', explanation: 'Công cụ dòng lệnh chuẩn để inspect container/logs trực tiếp trên Node khi `kube-apiserver` bị sập (`crictl ps`, `crictl logs`).' },
    ],
    steps: {
      step1: {
        summary: 'Vai trò của `kubelet` và bài toán "con gà quả trứng" của Control Plane (Static Pods).',
        bullets: [
          '`kubelet` chạy trực tiếp dưới Linux `systemd` (`systemctl status kubelet`), không phải Pod.',
          'Các thành phần Control Plane (`etcd`, `kube-apiserver`, `kube-scheduler`) được chạy như **Static Pods** để `kubelet` tự bật dậy ngay khi máy khởi động.',
        ],
      },
      step2: {
        summary: 'Quy trình chuẩn bảo trì / nâng cấp Linux Kernel cho 1 Worker Node mà không downtime.',
        bullets: [
          'Dùng `--ignore-daemonsets` (vì DaemonSet bắt buộc chạy trên mọi Node) và `--delete-emptydir-data` nếu Pod dùng bộ nhớ tạm.',
        ],
        codeOrYaml: `# 1. Chặn lịch Pod mới & di tản an toàn toàn bộ Pod đang chạy trên node-02
kubectl drain node-02 --ignore-daemonsets --delete-emptydir-data

# 2. Thực hiện nâng cấp OS / vá bảo mật / khởi động lại node-02...

# 3. Mở lại cho Scheduler đặt Pod lên node-02
kubectl uncordon node-02

# Debug trực tiếp khi API Server chết:
sudo crictl ps -a`,
      },
      step3: {
        summary: 'Khi nào `kubectl drain` bị treo?',
        bullets: [
          'Nếu có một **PodDisruptionBudget (PDB)** không cho phép số Pod khả dụng giảm xuống dưới ngưỡng, `kubectl drain` sẽ lịch sự chờ thay vì làm sập dịch vụ!',
          'Pod tạo trần (không thuộc Deployment/ReplicaSet) cũng sẽ bị chặn drain trừ khi truyền `--force`.',
        ],
      },
      step4: {
        summary: 'Mẹo thi CKA cho Chương 12.',
        bullets: [
          'Nếu gặp lỗi cụm mất kết nối API Server, SSH vào Control Plane kiểm tra `/etc/kubernetes/manifests/kube-apiserver.yaml` và `journalctl -u kubelet -n 50`.',
        ],
      },
    },
    diagrams: [
      {
        id: 'k8s-node-drain',
        title: 'Quy trình bảo trì Worker Node không gián đoạn (Cordon → Drain → Uncordon)',
        mermaid: `flowchart LR
    A["1. kubectl drain node-2"] --> B["Đánh dấu Unschedulable (Cordon)"]
    B --> C["Evict Pods sang Node 1 & Node 3<br/>(Tôn trọng PDB)"]
    C --> D["Bảo trì / Reboot Node 2"]
    D --> E["kubectl uncordon node-2"]`,
      },
    ],
    tradeoffs: [
      {
        title: 'kubectl cordon vs kubectl drain',
        columns: ['Lệnh', 'Tác động lên Pod đang chạy', 'Khi nào dùng'],
        rows: [
          { aspect: 'cordon', optionA: 'Giữ nguyên Pod cũ, chỉ chặn Pod mới.', optionB: 'Khi muốn điều tra Node nghi có lỗi mà chưa muốn ngắt traffic.' },
          { aspect: 'drain', optionA: 'Trục xuất dần toàn bộ Pod sang Node khác.', optionB: 'Trước khi reboot, nâng cấp K8s hoặc thu hồi Node.' },
        ],
      },
    ],
  },

  {
    id: 13,
    slug: 'health-probes',
    partId: 'part-2',
    title: 'Health Probes',
    subtitle: 'Liveness Probe, Readiness Probe & Startup Probe (HTTP / TCP / Exec)',
    vietnameseTitle: 'Kiểm tra sức khỏe Pod: Liveness, Readiness & Startup Probes',
    detailed: true,
    estimatedMinutes: 25,
    tags: ['Liveness Probe', 'Readiness Probe', 'Startup Probe', 'Zero-Downtime', 'Self-Healing'],
    linkedLab: 'hpa-rolling-update',
    examEligible: true,
    overview:
      'Một tiến trình container vẫn còn sống (`Running`) KHÔNG có nghĩa là ứng dụng đang phục vụ tốt (có thể đang bị deadlock, hết connection DB hoặc chưa khởi động xong). Bộ ba **Startup / Readiness / Liveness Probes** giúp Kubernetes tự động cắt traffic hoặc khởi động lại Pod đúng lúc.',
    beginnerAnalogy: {
      title: 'Khám sức khỏe 3 bước cho đầu bếp nhà hàng',
      story:
        '**Startup Probe:** Đợi đầu bếp mới mặc tạp dề & bật bếp xong (không vội đuổi việc lúc mới vào!). **Readiness Probe:** Hỏi "Bếp sẵn sàng nhận order chưa?" — nếu đang bận dọn, tạm ngừng đưa thực khách vào bàn nhưng KHÔNG đuổi việc. **Liveness Probe:** Nếu đầu bếp bị ngất (deadlock), lập tức thay đầu bếp mới (Restart container)!',
      mapping: [
        { realWorld: 'Chờ khởi động làm nóng bếp', cloudConcept: 'Startup Probe (tắt Liveness/Readiness cho đến khi khởi động xong)' },
        { realWorld: 'Tạm dừng nhận khách mới', cloudConcept: 'Readiness Probe (gỡ IP Pod khỏi Service Endpoints)' },
        { realWorld: 'Ngất xỉu → Thay người ngay', cloudConcept: 'Liveness Probe (kubelet restart container ngay lập tức)' },
      ],
    },
    keyConcepts: [
      { term: 'Readiness Probe', explanation: 'Quyết định Pod có được nhận traffic từ **Service** hay không. Fail → gỡ khỏi Endpoints (không restart container!). Cực kỳ cần cho Zero-Downtime Rolling Update.' },
      { term: 'Liveness Probe', explanation: 'Quyết định container có còn khỏe hay bị deadlock. Fail → `kubelet` giết và restart container.' },
      { term: 'Startup Probe', explanation: 'Bảo vệ các ứng dụng khởi động chậm (Java Spring Boot, AI model) khỏi bị Liveness Probe giết oan trong vòng lặp khởi động.' },
    ],
    steps: {
      step1: {
        summary: 'Vòng đời phối hợp của Startup, Readiness và Liveness Probes trên 1 Pod.',
        visualId: 'k8s-probes-timeline',
        bullets: [
          'Hỗ trợ 3 cơ chế kiểm tra: **`httpGet`** (trả HTTP 200–399), **`tcpSocket`** (mở cổng TCP thành công), và **`exec`** (chạy lệnh exit code 0) + gRPC.',
          'Đừng kiểm tra kết nối Database bên trong **Liveness Probe**! Nếu DB chập chờn 5 giây, Liveness Probe fail sẽ restart hàng loạt toàn bộ Web Pods gây thảm họa dây chuyền (Cascading Failure) — chỉ kiểm tra DB trong **Readiness Probe**!',
        ],
      },
      step2: {
        summary: 'Cấu hình chuẩn Production đầy đủ cả 3 Probes trong Pod Spec.',
        bullets: [
          'Tách rõ endpoint `/healthz` (nhẹ, chỉ kiểm tra app không deadlock cho Liveness) và `/readyz` (kiểm tra sẵn sàng nhận traffic cho Readiness).',
        ],
        codeOrYaml: `containers:
  - name: web-api
    image: ghcr.io/demo/api:v2.0
    startupProbe:
      httpGet: { path: /healthz, port: 8080 }
      failureThreshold: 30    # Cho phép tối đa 30 * 5s = 150s để khởi động
      periodSeconds: 5
    readinessProbe:
      httpGet: { path: /readyz, port: 8080 }
      periodSeconds: 5
      failureThreshold: 2     # Fail 2 lần -> lập tức cắt traffic khỏi Service
    livenessProbe:
      httpGet: { path: /healthz, port: 8080 }
      periodSeconds: 10
      failureThreshold: 3     # Fail 3 lần -> kubelet restart container`,
      },
      step3: {
        summary: 'Thử tắt Readiness Probe của Pod 2 trong **Lab 03 (Service & Ingress Router)** để xem Service rút Pod khỏi cân bằng tải ngay lập tức!',
        bullets: [
          'Khi Rolling Update, Kubernetes đợi Pod v2 vượt qua **Readiness Probe** rồi mới gửi traffic vào và tắt Pod v1.',
        ],
      },
      step4: {
        summary: 'Red Flag cần tránh trong phỏng vấn Cloud/DevOps.',
        bullets: [
          'Sai lầm #1: Gắn cùng một endpoint kiểm tra DB nặng vào cả Liveness và Readiness.',
          'Sai lầm #2: Quên đặt `preStop` hook (`sleep 5`) khi shutdown khiến vài request cuối bị `502` trong lúc kube-proxy chưa kịp cập nhật iptables.',
        ],
      },
    },
    diagrams: [],
    tradeoffs: [
      {
        title: 'Liveness Probe vs Readiness Probe vs Startup Probe',
        columns: ['Loại Probe', 'Hành động khi Fail', 'Mục đích chính'],
        rows: [
          { aspect: 'Startup Probe', optionA: 'Restart nếu vượt quá thời gian khởi động tối đa.', optionB: 'Bảo vệ ứng dụng khởi động chậm (Spring/ML).' },
          { aspect: 'Readiness Probe', optionA: 'Gỡ IP Pod khỏi Service Endpoints (không restart).', optionB: 'Ngăn đẩy request vào Pod chưa sẵn sàng hoặc đang quá tải.' },
          { aspect: 'Liveness Probe', optionA: 'Giết và Restart Container ngay lập tức.', optionB: 'Tự phục hồi ứng dụng bị treo/deadlock.' },
        ],
      },
    ],
  },

  {
    id: 14,
    slug: 'limits-and-quotas',
    partId: 'part-2',
    title: 'Limits and Quotas',
    subtitle: 'CPU/Memory Requests vs Limits, LimitRange & Namespace ResourceQuota',
    vietnameseTitle: 'Quản trị tài nguyên cụm: Requests, Limits, LimitRange & Quotas',
    detailed: false,
    estimatedMinutes: 25,
    tags: ['Requests', 'Limits', 'LimitRange', 'ResourceQuota', 'Multi-Tenancy'],
    linkedLab: 'pod-scheduler-qos',
    examEligible: true,
    overview:
      'Làm sao chia sẻ 1 cụm Kubernetes lớn cho 10 team khác nhau mà không team nào chiếm hết tài nguyên của team khác? Kết hợp **`requests/limits`** ở cấp Pod với **`LimitRange`** (mặc định) và **`ResourceQuota`** (trần tổng) ở cấp Namespace.',
    beginnerAnalogy: {
      title: 'Đặt bàn trước (Requests), trần chi tiêu (Limits) và Ngân sách phòng ban (ResourceQuota)',
      story:
        '`Requests` là số chỗ tối thiểu nhà hàng bắt buộc giữ sẵn cho nhóm bạn (Scheduler chỉ xếp vào Node đủ chỗ). `Limits` là trần tối đa bạn được dùng thêm nếu bàn bên trống. `ResourceQuota` là tổng ngân sách tối đa cả phòng ban được tiêu trong tháng!',
      mapping: [
        { realWorld: 'Số ghế đặt chắc chắn khi xếp bàn', cloudConcept: 'resources.requests (Scheduler dựa vào ĐÂY để xếp Node!)' },
        { realWorld: 'Trần sử dụng tối đa', cloudConcept: 'resources.limits (cgroups ép trần CPU / OOM RAM)' },
        { realWorld: 'Tổng ngân sách cả team trong 1 quý', cloudConcept: 'ResourceQuota (giới hạn tổng CPU/RAM/Pods cho cả Namespace)' },
      ],
    },
    keyConcepts: [
      { term: 'requests (Dùng cho Scheduler)', explanation: '`kube-scheduler` CHỈ nhìn vào tổng `requests` (không nhìn `limits` hay mức dùng thực tế) để quyết định Node nào còn đủ chỗ chứa Pod mới.' },
      { term: 'LimitRange', explanation: 'Tự động điền `defaultRequest` và `default` limit cho các Pod quên khai báo tài nguyên trong Namespace, đồng thời chặn Pod xin quá lớn (`max`).' },
      { term: 'ResourceQuota', explanation: 'Giới hạn tổng tài nguyên (vd: tối đa 16 CPU, 32 GiB RAM, 50 Pods, 5 LoadBalancers) cho toàn bộ 1 Namespace.' },
    ],
    steps: {
      step1: {
        summary: 'Đơn vị tài nguyên chuẩn Kubernetes: `1000m` (millicores) = `1 vCPU`, `Mi` (Mebibyte = `2^20`) vs `M` (Megabyte = `10^6`).',
        bullets: [
          'Khi Namespace đã bật `ResourceQuota` cho CPU/RAM, mọi Pod tạo ra trong Namespace đó **BẮT BUỘC phải có `requests`/`limits`** (hoặc có `LimitRange` tự điền hộ), nếu không API Server sẽ từ chối ngay!',
        ],
      },
      step2: {
        summary: 'Khai báo `ResourceQuota` và `LimitRange` bảo vệ Namespace cho 1 team phát triển.',
        bullets: [
          'Dùng `kubectl describe quota -n team-a` để xem trực quan hạn mức đã dùng / tổng hạn mức.',
        ],
        codeOrYaml: `apiVersion: v1
kind: ResourceQuota
metadata:
  name: team-a-quota
  namespace: team-a
spec:
  hard:
    requests.cpu: "8"
    requests.memory: 16Gi
    limits.cpu: "16"
    limits.memory: 32Gi
    pods: "30"
---
apiVersion: v1
kind: LimitRange
metadata:
  name: default-limits
  namespace: team-a
spec:
  limits:
    - type: Container
      defaultRequest: { cpu: "100m", memory: "128Mi" }
      default: { cpu: "500m", memory: "512Mi" }`,
      },
      step3: {
        summary: 'Thử xếp lịch Pod với `requests`/`limits` trên cụm 3 Node trong **Lab 02 (Scheduler & QoS)**!',
        bullets: [
          'Quan sát Pod chuyển sang **`Pending`** khi yêu cầu `requests` vượt dung lượng còn trống của mọi Node.',
        ],
      },
      step4: {
        summary: 'Tối ưu chi phí Cloud (FinOps).',
        bullets: [
          'Đặt `requests` quá cao so với mức dùng thật gây lãng phí tiền thuê Cloud Node (idle waste). Kết hợp **VPA (Vertical Pod Autoscaler)** ở chế độ `Off` (Recommendation) để gợi ý đúng con số `requests`.',
        ],
      },
    },
    diagrams: [
      {
        id: 'k8s-quota-flow',
        title: 'Kiểm soát tài nguyên 3 tầng: LimitRange → ResourceQuota → Scheduler',
        mermaid: `flowchart LR
    POD["Pod YAML"] --> LR["1. LimitRange<br/>(Điền default nếu thiếu)"]
    LR --> RQ["2. ResourceQuota<br/>(Kiểm tra tổng Namespace)"]
    RQ --> SCH["3. kube-scheduler<br/>(Xếp Node theo requests)"]
    SCH --> CG["4. Node cgroups<br/>(Ép trần theo limits)"]`,
      },
    ],
    tradeoffs: [
      {
        title: 'Overcommitment (Limits > Requests) vs Guaranteed (Limits == Requests)',
        columns: ['Chiến lược', 'Ưu điểm', 'Rủi ro'],
        rows: [
          { aspect: 'Overcommitment', optionA: 'Tiết kiệm tiền thuê Node, tận dụng CPU rảnh.', optionB: 'Có thể bị tranh chấp & OOM Eviction khi nhiều Pod cùng tăng tải.' },
          { aspect: 'Guaranteed (==)', optionA: 'Độ ổn định tuyệt đối, được ưu tiên bảo vệ cao nhất.', optionB: 'Chi phí hạ tầng cao hơn nếu app ít tải vào ban đêm.' },
        ],
      },
    ],
  },

  {
    id: 15,
    slug: 'persistent-storage',
    partId: 'part-2',
    title: 'Persistent Storage',
    subtitle: 'Volumes, PersistentVolume (PV), PersistentVolumeClaim (PVC), StorageClass & CSI',
    vietnameseTitle: 'Lưu trữ bền vững: Volume, PV, PVC, StorageClass & CSI',
    detailed: true,
    estimatedMinutes: 30,
    tags: ['PV', 'PVC', 'StorageClass', 'CSI', 'AccessModes', 'StatefulSet'],
    examEligible: true,
    overview:
      'Filesystem của container bị xóa sạch khi Pod restart. Để chạy Database hoặc lưu file an toàn, Kubernetes tách rời việc quản trị hạ tầng đĩa (**StorageClass / PV**) khỏi nhu cầu xin dung lượng của lập trình viên (**PVC**).',
    beginnerAnalogy: {
      title: 'Phiếu yêu cầu ổ cứng (PVC) và Nhà kho cấp đĩa tự động (StorageClass)',
      story:
        'Lập trình viên không cần biết Cloud đang dùng AWS EBS, GCP Persistent Disk hay Ceph — họ chỉ nộp 1 tờ phiếu xin đĩa (**PVC**: *"Cho tôi 50 GB SSD tốc độ cao, chế độ đọc/ghi 1 máy"*). **StorageClass** (nhà kho tự động qua CSI Driver) lập tức đúc ra đúng 1 ổ đĩa thật (**PV**) và gắn thẳng vào Pod!',
      mapping: [
        { realWorld: 'Bàn nháp bị dọn sạch khi hết ca', cloudConcept: 'emptyDir Volume (sống theo vòng đời Pod)' },
        { realWorld: 'Phiếu đề nghị cấp 50 GB SSD', cloudConcept: 'PersistentVolumeClaim (PVC)' },
        { realWorld: 'Dây chuyền cấp đĩa Cloud tự động', cloudConcept: 'StorageClass + CSI Driver (Dynamic Provisioning)' },
      ],
    },
    keyConcepts: [
      { term: 'PV vs PVC vs StorageClass', explanation: '**PVC** là yêu cầu của user; **PV** là tài nguyên ổ đĩa thật trong cụm; **StorageClass** định nghĩa loại đĩa (`gp3`, `standard-rwo`) để tự động tạo PV theo yêu cầu (Dynamic Provisioning).' },
      { term: 'Access Modes (RWO, RWX, ROX)', explanation: '**ReadWriteOnce (RWO):** 1 Node gắn đọc/ghi (AWS EBS/GCP PD); **ReadWriteMany (RWX):** Nhiều Node cùng đọc/ghi đồng thời (NFS/AWS EFS); **ReadOnlyMany (ROX):** Nhiều Node cùng đọc.' },
      { term: 'Reclaim Policy (Retain vs Delete)', explanation: 'Khi xóa PVC: `Delete` xóa luôn ổ đĩa vật lý (mất dữ liệu!); Production Database BẮT BUỘC đặt **`Retain`** để giữ lại đĩa phòng xóa nhầm!' },
    ],
    steps: {
      step1: {
        summary: 'Luồng gắn kết tự động `Pod → PVC → StorageClass (CSI) → Cloud Disk (PV)`.',
        visualId: 'k8s-pv-pvc-sc',
        bullets: [
          'Dùng **`volumeBindingMode: WaitForFirstConsumer`** trên StorageClass để Kubernetes đợi biết Pod được xếp vào **Availability Zone (AZ)** nào rồi mới tạo ổ đĩa Cloud ở ĐÚNG AZ đó (tránh lỗi Pod ở AZ-a mà ổ EBS lại nằm ở AZ-b!).',
        ],
      },
      step2: {
        summary: 'Khai báo `PersistentVolumeClaim` và gắn vào Pod tại đường dẫn `/var/lib/postgresql/data`.',
        bullets: [
          'Khi Pod bị xóa và tạo lại ở Node khác, CSI Driver tự động tháo ổ đĩa khỏi Node cũ và gắn sang Node mới — dữ liệu còn nguyên 100%!',
        ],
        codeOrYaml: `apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: pg-data-pvc
spec:
  accessModes: ["ReadWriteOnce"]
  storageClassName: fast-ssd-gp3
  resources:
    requests:
      storage: 50Gi
---
# Gắn vào Pod Spec:
volumes:
  - name: data
    persistentVolumeClaim:
      claimName: pg-data-pvc`,
      },
      step3: {
        summary: 'Phân biệt nhanh các loại Volume cục bộ vs bền vững.',
        bullets: [
          '**`emptyDir`:** Chia sẻ file tạm giữa 2 container trong cùng 1 Pod (hoặc RAM disk `medium: Memory`); mất khi Pod bị xóa.',
          '**`hostPath`:** Gắn trực tiếp thư mục của máy Node (chỉ dùng cho system agent như log collector, KHÔNG dùng cho ứng dụng thường).',
        ],
      },
      step4: {
        summary: 'Checklist Production cho Persistent Storage.',
        bullets: [
          'Luôn dùng `reclaimPolicy: Retain` + `WaitForFirstConsumer` + Volume Snapshots định kỳ cho dữ liệu quan trọng.',
        ],
      },
    },
    diagrams: [],
    tradeoffs: [
      {
        title: 'Block Storage (RWO: EBS/PD) vs Shared File Storage (RWX: EFS/NFS)',
        columns: ['Tiêu chí', 'Block Storage (RWO)', 'Network File System (RWX)'],
        rows: [
          { aspect: 'Hiệu năng IOPS & Độ trễ', optionA: 'Cực cao, độ trễ thấp — chuẩn cho Database.', optionB: 'Thấp hơn block storage, độ trễ mạng cao hơn.' },
          { aspect: 'Chia sẻ nhiều Pod đa Node', optionA: 'Không (chỉ 1 Node mount tại 1 thời điểm).', optionB: 'Có — nhiều Pod ở nhiều Node cùng đọc/ghi chung.' },
        ],
      },
    ],
  },

  {
    id: 16,
    slug: 'configuration-and-secrets',
    partId: 'part-2',
    title: 'Configuration and Secrets',
    subtitle: 'ConfigMap, Secret, Env Vars vs Mounted Volumes & External Secrets Security',
    vietnameseTitle: 'Tách cấu hình & Bảo mật Secret trên Kubernetes',
    detailed: false,
    estimatedMinutes: 25,
    tags: ['ConfigMap', 'Secret', 'Base64', 'Encryption at Rest', 'External Secrets'],
    examEligible: true,
    overview:
      'Tuân thủ nguyên tắc 12-Factor App: **Build 1 Container Image duy nhất**, đưa cấu hình khác nhau giữa Dev/Staging/Prod vào **ConfigMap** và đưa mật khẩu/API key vào **Secret**.',
    beginnerAnalogy: {
      title: 'Bảng hướng dẫn dán tường (ConfigMap) vs Phong bì niêm phong (Secret)',
      story:
        'Địa chỉ API hay chế độ màu giao diện được viết lên bảng thông báo (`ConfigMap`) cho dễ đọc. Mật khẩu két sắt hay chứng chỉ SSL được cất vào phong bì niêm phong (`Secret`) — nhưng nhớ rằng phong bì Base64 chỉ là giấy mờ, muốn khóa thật phải bật mã hóa ổ đĩa (`Encryption at Rest`) hoặc dùng két chuyên dụng (Vault / AWS Secrets Manager)!',
      mapping: [
        { realWorld: 'Bảng thông số cấu hình không nhạy cảm', cloudConcept: 'ConfigMap (env vars hoặc mount file .conf)' },
        { realWorld: 'Phong bì chứa mật khẩu / TLS cert', cloudConcept: 'Secret (lưu tmpfs RAM trên Node, chỉ mã hóa Base64 mặc định!)' },
        { realWorld: 'Két sắt trung tâm đồng bộ tự động', cloudConcept: 'External Secrets Operator / HashiCorp Vault' },
      ],
    },
    keyConcepts: [
      { term: 'Secret KHÔNG mặc định được mã hóa!', explanation: 'Secret mặc định trong Kubernetes chỉ **encode Base64** (ai cũng decode ngược được trong 1 giây!). Trên Production phải bật **Encryption at Rest** trong `etcd` + khóa quyền RBAC đọc Secret.' },
      { term: 'Env Vars vs Volume Mount', explanation: 'Tiêm ConfigMap qua **Env Vars** sẽ KHÔNG tự cập nhật khi sửa ConfigMap (phải restart Pod). Gắn qua **Volume Mount** sẽ tự đồng bộ file mới sau ~60 giây (trừ khi dùng `subPath`).' },
      { term: 'Immutable ConfigMap/Secret', explanation: 'Đặt `immutable: true` giúp bảo vệ cấu hình không bị sửa nhầm và giảm tải lớn cho `kube-apiserver` vì kubelet không phải watch liên tục.' },
    ],
    steps: {
      step1: {
        summary: 'Hai cách tiêm cấu hình vào Pod: Biến môi trường (`envFrom`) và File gắn volume (`volumes`).',
        bullets: [
          'Dùng **`envFrom`** cho các tham số nhỏ (`LOG_LEVEL`, `DB_HOST`).',
          'Dùng **Volume Mount** cho các file cấu hình lớn (`nginx.conf`, `application.yaml`, chứng chỉ TLS `.crt`/`.key`).',
        ],
      },
      step2: {
        summary: 'Tạo ConfigMap + Secret và tiêm an toàn vào Pod.',
        bullets: [
          'Không bao giờ commit file YAML `Secret` dạng plain-text/Base64 lên Git! Dùng **Sealed Secrets**, **SOPS** hoặc **External Secrets Operator**.',
        ],
        codeOrYaml: `apiVersion: v1
kind: ConfigMap
metadata:
  name: app-config
data:
  APP_ENV: "production"
  LOG_LEVEL: "info"
---
# Tiêm vào Container trong Deployment:
envFrom:
  - configMapRef:
      name: app-config
  - secretRef:
      name: db-credentials`,
      },
      step3: {
        summary: 'Bảo mật Secret chuẩn doanh nghiệp.',
        bullets: [
          'Bật `EncryptionConfiguration` (KMS v2 với AWS KMS / GCP KMS) để mã hóa Secret trong `etcd`.',
          'Tách RBAC: developer có thể xem `pods` và `configmaps`, nhưng KHÔNG có quyền `get secrets` trên Production.',
        ],
      },
      step4: {
        summary: 'Ghi nhớ khi cập nhật cấu hình.',
        bullets: [
          'Dùng tool như **Reloader** hoặc đổi hash annotation trong Pod Template để tự động trigger Rolling Update khi ConfigMap/Secret thay đổi.',
        ],
      },
    },
    diagrams: [
      {
        id: 'k8s-config-secret',
        title: 'Tiêm ConfigMap & Secret vào Pod theo 2 đường: Env Vars & Volume Mount',
        mermaid: `flowchart LR
    CM["ConfigMap"] -->|"envFrom"| POD["Application Pod"]
    CM -->|"Volume Mount (Auto-sync)"| POD
    VAULT["AWS Secrets / Vault"] -->|"External Secrets Operator"| SEC["K8s Secret (tmpfs)"]
    SEC -->|"secretRef / TLS Mount"| POD`,
      },
    ],
    tradeoffs: [
      {
        title: 'Tiêm qua Environment Variables vs Volume Mount',
        columns: ['Tiêu chí', 'Environment Variables', 'Volume Mount (File)'],
        rows: [
          { aspect: 'Tự cập nhật không restart Pod', optionA: 'Không (giá trị bị đóng băng lúc start).', optionB: 'Có (kubelet tự cập nhật sau ~1 phút nếu không dùng subPath).' },
          { aspect: 'Rủi ro lộ Secret qua crash dump', optionA: 'Cao hơn (dễ bị in ra log môi trường).', optionB: 'An toàn hơn (lưu trong tmpfs RAM, phân quyền 0400).' },
        ],
      },
    ],
  },

  {
    id: 17,
    slug: 'custom-resources-and-operators',
    partId: 'part-2',
    title: 'Custom Resources and Operators',
    subtitle: 'CustomResourceDefinition (CRD), Custom Controller Reconciliation Loop & Operator Pattern',
    vietnameseTitle: 'Mở rộng Kubernetes: CRD & Operator Pattern',
    detailed: false,
    estimatedMinutes: 25,
    tags: ['CRD', 'Operator', 'Controller', 'Reconciliation', 'Cloud Native'],
    examEligible: true,
    overview:
      'Sức mạnh lớn nhất biến Kubernetes thành nền tảng Cloud phổ quát là khả năng **tự mở rộng API**: định nghĩa đối tượng riêng bằng **CRD** (ví dụ `kind: PostgresCluster`) và viết **Operator** đóng gói toàn bộ kinh nghiệm vận hành DBA thành phần mềm tự động.',
    beginnerAnalogy: {
      title: 'Biến quyển sổ tay vận hành của chuyên gia thành Robot tự động',
      story:
        'Thay vì 3 giờ sáng DBA phải thức dậy gõ 20 lệnh backup, failover và nâng cấp PostgreSQL, ta dạy toàn bộ quy trình đó cho một con Robot (**Operator**). Bạn chỉ cần đưa nó tờ phiếu `kind: PostgresCluster, replicas: 3, backup: daily` (**CRD**), con Robot tự dựng StatefulSet, tự cấu hình Replication và tự Failover 24/7!',
      mapping: [
        { realWorld: 'Mẫu phiếu đặt hàng mới do bạn tự tạo', cloudConcept: 'CustomResourceDefinition (CRD) — thêm API mới vào kube-apiserver' },
        { realWorld: 'Kỹ sư vận hành tự động 24/7', cloudConcept: 'Operator (Custom Controller chạy vòng lặp Watch → Reconcile)' },
      ],
    },
    keyConcepts: [
      { term: 'CRD (CustomResourceDefinition)', explanation: 'Đăng ký một kiểu tài nguyên mới (`apiVersion`, `kind`, `schema`) vào `kube-apiserver` để dùng được ngay với `kubectl get/apply/delete`.' },
      { term: 'Operator Pattern', explanation: 'Kết hợp **CRD + Custom Controller** (viết bằng Go/Kubebuilder/Operator SDK) để tự động hóa trọn vòng đời phần mềm có trạng thái phức tạp (CloudNativePG, Strimzi Kafka, Prometheus Operator, Cert-Manager).' },
    ],
    steps: {
      step1: {
        summary: 'Vòng lặp Reconciliation của Operator: `Watch API Server → So sánh Spec vs Status → Hành động (Tạo/Sửa/Failover) → Cập nhật Status`.',
        bullets: [
          'Operator chạy ngay bên trong cụm như một `Deployment` bình thường, sử dụng ServiceAccount + RBAC để quản lý các tài nguyên con.',
        ],
      },
      step2: {
        summary: 'Ví dụ khai báo một Custom Resource `PostgresCluster` ngắn gọn thay cho hàng trăm dòng YAML thủ công.',
        bullets: [
          'Nhờ Operator, đội phát triển có thể tự cấp Database chuẩn Production chỉ với 10 dòng YAML.',
        ],
        codeOrYaml: `# Custom Resource sau khi cài CloudNativePG Operator (CRD):
apiVersion: postgresql.cnpg.io/v1
kind: Cluster
metadata:
  name: orders-db
spec:
  instances: 3          # 1 Primary + 2 Synchronous/Async Replicas tự động!
  storage:
    size: 100Gi
  backup:
    retentionPolicy: "30d"`,
      },
      step3: {
        summary: 'Hệ sinh thái Operator phổ biến nhất ngoài thực tế Cloud.',
        bullets: [
          '**cert-manager:** Tự động xin và gia hạn chứng chỉ HTTPS Let’s Encrypt (`kind: Certificate`).',
          '**kube-prometheus-stack:** Quản lý giám sát bằng `ServiceMonitor` & `PrometheusRule`.',
          '**ArgoCD:** Quản lý GitOps Continuous Delivery bằng `kind: Application`.',
        ],
      },
      step4: {
        summary: 'Cảnh giác "CRD Sprawl".',
        bullets: [
          'Chỉ cài Operator từ nguồn uy tín và quản lý nâng cấp phiên bản CRD cẩn thận vì xóa nhầm 1 CRD sẽ xóa sạch toàn bộ Custom Resources thuộc loại đó!',
        ],
      },
    },
    diagrams: [
      {
        id: 'k8s-operator-loop',
        title: 'Mô hình hoạt động của CRD & Operator Reconciliation Loop',
        mermaid: `flowchart LR
    DEV["Developer YAML<br/>(kind: PostgresCluster)"] --> API["kube-apiserver (CRD)"]
    API -->|"Watch Event"| OP["Database Operator<br/>(Reconcile Loop)"]
    OP -->|"Tạo & Đồng bộ"| STS["StatefulSet + PVCs + Services + Backups"]
    STS -.->|"Update Status"| API`,
      },
    ],
    tradeoffs: [
      {
        title: 'Tự viết Helm/YAML StatefulSet vs Dùng Operator chuẩn',
        columns: ['Tiêu chí', 'Helm / StatefulSet thủ công', 'Kubernetes Operator'],
        rows: [
          { aspect: 'Day-2 Operations (Failover, Backup, Upgrade)', optionA: 'Phải viết script thủ công hoặc can thiệp bằng tay.', optionB: 'Tự động hóa hoàn toàn theo trạng thái thực tế của cụm.' },
          { aspect: 'Độ phức tạp ban đầu', optionA: 'Đơn giản, ít thành phần phụ.', optionB: 'Cần quản trị thêm vòng đời của Operator & CRDs.' },
        ],
      },
    ],
  },
];
