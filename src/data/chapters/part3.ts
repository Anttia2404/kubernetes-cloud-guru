import { Chapter } from '../../types';

export const PART3_CHAPTERS: Chapter[] = [
  {
    id: 18,
    slug: 'affinity-and-devices',
    partId: 'part-3',
    title: 'Affinity and Devices',
    subtitle: 'Node/Pod Affinity & Anti-Affinity, Taints & Tolerations, Topology Spread & GPUs',
    vietnameseTitle: 'Điều khiển lập lịch nâng cao: Affinity, Taints & Thiết bị GPU',
    detailed: false,
    estimatedMinutes: 25,
    tags: ['Affinity', 'Anti-Affinity', 'Taints & Tolerations', 'TopologySpread', 'GPU'],
    examEligible: true,
    overview:
      'Bước sang Phần III (Performant Kubernetes): thay vì để Scheduler đặt Pod ngẫu nhiên, ta dùng **Affinity/Anti-Affinity**, **TopologySpreadConstraints** và **Taints/Tolerations** để rải đều bản sao qua nhiều Availability Zones (chống sập vùng) và đặt workload AI vào đúng Node có GPU.',
    beginnerAnalogy: {
      title: 'Luật xếp chỗ ngồi đám cưới: Người thân ngồi gần, Không đặt 2 sếp cùng 1 xe',
      story:
        '**Pod Affinity** giống xếp Cache ngồi chung bàn với Web Server cho giảm độ trễ. **Pod Anti-Affinity** giống quy định 2 bản sao Database KHÔNG bao giờ ngồi cùng 1 máy chủ vật lý (lỡ mất điện máy đó vẫn còn máy kia!). **Taints** giống biển "Chỉ dành riêng cho xe VIP có GPU" gắn trên cửa bãi đỗ.',
      mapping: [
        { realWorld: 'Không bỏ tất cả trứng vào 1 giỏ', cloudConcept: 'Pod Anti-Affinity / TopologySpreadConstraints (rải đều AZ)' },
        { realWorld: 'Biển "Khu vực dành riêng cho GPU"', cloudConcept: 'Node Taint (`nvidia.com/gpu=true:NoSchedule`) + Pod Toleration' },
        { realWorld: 'Chọn phòng có ổ cứng NVMe', cloudConcept: 'Node Affinity (`disktype: nvme`)' },
      ],
    },
    keyConcepts: [
      { term: 'Required vs Preferred Affinity', explanation: '`requiredDuringScheduling...` là luật cứng (không thỏa sẽ `Pending`); `preferredDuringScheduling...` là ưu tiên mềm (cố gắng thỏa, không được vẫn chạy).' },
      { term: 'Taints & Tolerations', explanation: '**Taint** gắn lên Node để *đẩy đuổi* mọi Pod thường ra; chỉ các Pod mang **Toleration** khớp mới được phép đặt chân lên Node đó (nhưng Toleration không bắt buộc Pod phải vào Node đó — kết hợp với Node Affinity để hút đúng Pod vào!).' },
      { term: 'Device Plugins (GPU)', explanation: 'Cho phép Pod yêu cầu tài nguyên phần cứng mở rộng như `nvidia.com/gpu: 1` (chỉ nhận số nguyên, không chia lẻ như CPU millicores).' },
    ],
    steps: {
      step1: {
        summary: 'Phân biệt nhanh 4 công cụ điều khiển vị trí Pod: `nodeSelector`, `Affinity/Anti-Affinity`, `Taints/Tolerations` và `TopologySpreadConstraints`.',
        bullets: [
          'Muốn rải đều 6 Pod web qua 3 Availability Zones (mỗi AZ đúng 2 Pod) → **`topologySpreadConstraints`** là cách hiện đại và sạch nhất!',
        ],
      },
      step2: {
        summary: 'Cấu hình `topologySpreadConstraints` rải đều Pod qua nhiều AZ + yêu cầu Node có GPU.',
        bullets: [
          'Tránh tình trạng cả 3 bản sao của 1 dịch vụ vô tình nằm gọn trên cùng 1 Node vật lý.',
        ],
        codeOrYaml: `# Rải đều Pod qua các Availability Zones (lệch tối đa 1 Pod giữa các AZ)
topologySpreadConstraints:
  - maxSkew: 1
    topologyKey: topology.kubernetes.io/zone
    whenUnsatisfiable: DoNotSchedule
    labelSelector:
      matchLabels:
        app: web-api

# Gắn Taint cho Node GPU để chặn Pod thường chạy nhầm tốn tiền:
# kubectl taint nodes gpu-node-1 nvidia.com/gpu=present:NoSchedule`,
      },
      step3: {
        summary: 'Tối ưu lưu lượng nội vùng (Topology Aware Routing).',
        bullets: [
          'Khi dịch vụ chạy đa AZ trên AWS/GCP, gọi mạng xuyên AZ bị tính phí data transfer (~$0.01/GB) và tăng latency → bật **Topology Aware Routing** trên Service để Pod ở AZ-a ưu tiên gọi Pod cùng AZ-a!',
        ],
      },
      step4: {
        summary: 'Checklist lập lịch Production.',
        bullets: [
          'Dùng Taint riêng cho nhóm Node chuyên dụng (GPU, High-Memory, Spot Instances) để tối ưu hóa đơn Cloud.',
        ],
      },
    },
    diagrams: [
      {
        id: 'k8s-az-spread',
        title: 'Rải đều Pod qua 3 Availability Zones bằng TopologySpreadConstraints',
        mermaid: `flowchart TB
    DEP["Deployment (6 Replicas)<br/>maxSkew: 1"] --> AZ1["AZ-a: 2 Pods"]
    DEP --> AZ2["AZ-b: 2 Pods"]
    DEP --> AZ3["AZ-c: 2 Pods"]
    AI["AI Training Pod<br/>(Toleration + GPU Request)"] --> GPU["Dedicated GPU Node<br/>(Taint: gpu=true:NoSchedule)"]`,
      },
    ],
    tradeoffs: [
      {
        title: 'Required (Hard) vs Preferred (Soft) Anti-Affinity',
        columns: ['Chế độ', 'Ưu điểm', 'Nhược điểm'],
        rows: [
          { aspect: 'Required (Hard)', optionA: 'Đảm bảo 100% không bao giờ 2 Pod cùng nằm 1 Node.', optionB: 'Nếu số Pod > số Node, Pod thừa sẽ kẹt ở trạng thái Pending.' },
          { aspect: 'Preferred (Soft)', optionA: 'Luôn cố rải đều nhưng vẫn cho phép scale vượt số Node.', optionB: 'Khi thiếu Node có thể chấp nhận 2 Pod ngồi chung.' },
        ],
      },
    ],
  },

  {
    id: 19,
    slug: 'tuning-quality-of-service',
    partId: 'part-3',
    title: 'Tuning Quality of Service',
    subtitle: 'QoS Classes (Guaranteed, Burstable, BestEffort), OOM Eviction Order & PriorityClass',
    vietnameseTitle: 'Chất lượng dịch vụ (QoS Classes), Thứ tự OOM & Pod Priority',
    detailed: true,
    estimatedMinutes: 25,
    tags: ['QoS', 'Guaranteed', 'Burstable', 'BestEffort', 'PriorityClass', 'Preemption'],
    linkedLab: 'pod-scheduler-qos',
    examEligible: true,
    overview:
      'Khi một Worker Node bất ngờ cạn kiệt RAM, `kubelet` và Linux OOMKiller sẽ chọn **giết Pod nào trước, bảo vệ Pod nào cuối cùng**? Câu trả lời được quyết định hoàn toàn tự động qua 3 hạng **QoS Classes** và **PriorityClass**.',
    beginnerAnalogy: {
      title: 'Thứ tự ưu tiên khi chuyến bay bị quá tải chỗ (Overbooking)',
      story:
        'Hành khách vé **Hạng Thương gia (`Guaranteed`)** luôn được giữ ghế đến cuối cùng. Khách **Phổ thông (`Burstable`)** chỉ bị mời xuống nếu dùng quá hành lý ký gửi. Khách **vé chờ miễn phí (`BestEffort` — không khai báo requests/limits)** là người đầu tiên phải nhường ghế khi máy bay hết chỗ!',
      mapping: [
        { realWorld: 'Vé Thương gia (đặt chắc 100% chỗ)', cloudConcept: 'Guaranteed (Mọi container có requests == limits cho cả CPU & RAM)' },
        { realWorld: 'Vé Phổ thông tiêu chuẩn', cloudConcept: 'Burstable (Có ít nhất 1 request hoặc limit, nhưng không bằng nhau)' },
        { realWorld: 'Vé chờ miễn phí (bị đuổi đầu tiên!)', cloudConcept: 'BestEffort (Không khai báo bất kỳ request hay limit nào)' },
      ],
    },
    keyConcepts: [
      { term: '3 Hạng QoS tự động (Không cần khai báo thủ công!)', explanation: 'Kubernetes tự tính QoS dựa vào `requests`/`limits`: **Guaranteed** (mọi container `requests == limits` cả CPU & RAM) → **Burstable** (có ít nhất 1 request/limit) → **BestEffort** (không đặt gì cả).' },
      { term: 'Thứ tự bị Evict khi Node hết RAM', explanation: '1) **`BestEffort`** bị giết đầu tiên → 2) **`Burstable`** (ưu tiên giết Pod đang lố requests nhiều nhất) → 3) **`Guaranteed`** được bảo vệ cuối cùng.' },
      { term: 'PriorityClass & Preemption', explanation: 'Cho phép Pod cực kỳ quan trọng (vd Payment Service hoặc `system-cluster-critical`) **đẩy (preempt)** các Pod độ ưu tiên thấp hơn (Batch Job) ra khỏi Node khi cụm hết chỗ!' },
    ],
    steps: {
      step1: {
        summary: 'Thứ tự sống còn của 3 lớp QoS khi Node rơi vào tình trạng áp lực bộ nhớ (`MemoryPressure`).',
        visualId: 'k8s-qos-eviction',
        bullets: [
          'Chỉ cần 1 container phụ (như sidecar log) trong Pod quên đặt `limits == requests`, cả Pod đó sẽ bị tụt từ `Guaranteed` xuống `Burstable`!',
          'Với `Guaranteed` + yêu cầu số nguyên CPU (`cpu: "2"`), kubelet có thể bật **Static CPU Manager** ghim riêng hẳn lõi CPU vật lý cho ứng dụng độ trễ siêu thấp.',
        ],
      },
      step2: {
        summary: 'Tạo `PriorityClass` cho dịch vụ thanh toán quan trọng & cấu hình Pod đạt chuẩn `Guaranteed`.',
        bullets: [
          'Thử ngay trong **Lab 02 (Scheduler & QoS Simulator)**: tạo 3 Pod thuộc 3 lớp QoS rồi bấm **"⚡ Gây áp lực RAM"** để xem chính xác Pod nào bị đuổi trước!',
        ],
        codeOrYaml: `apiVersion: scheduling.k8s.io/v1
kind: PriorityClass
metadata:
  name: mission-critical
value: 1000000
globalDefault: false
description: "Dành cho dịch vụ thanh toán & lõi không được phép gián đoạn"
---
# Pod đạt QoS = Guaranteed + PriorityClass cao:
spec:
  priorityClassName: mission-critical
  containers:
    - name: payment-api
      image: ghcr.io/demo/payment:v3
      resources:
        requests: { cpu: "500m", memory: "512Mi" }
        limits:   { cpu: "500m", memory: "512Mi" }`,
      },
      step3: {
        summary: 'Phân biệt `OOM Score` của Kernel với `Pod Priority` của Scheduler.',
        bullets: [
          '**Lúc đặt lịch (Scheduling):** `kube-scheduler` dựa vào **`PriorityClass`** để quyết định ai được ưu tiên vào Node (và có quyền Preempt Pod yếu hơn).',
          '**Lúc đang chạy hết RAM (Eviction):** `kubelet` dựa vào **QoS Class** kết hợp mức lố RAM so với `requests` để chọn nạn nhân ít ảnh hưởng nhất.',
        ],
      },
      step4: {
        summary: 'Best Practice phân tầng QoS cho doanh nghiệp.',
        bullets: [
          'Database & Payment Core → **Guaranteed**; Web/API thường → **Burstable** (nhưng luôn đặt `memory request == limit`); Batch/Dev test → **Burstable / Low PriorityClass**.',
        ],
      },
    },
    diagrams: [],
    tradeoffs: [
      {
        title: 'So sánh 3 lớp QoS của Kubernetes',
        columns: ['QoS Class', 'Điều kiện cấu hình', 'Thứ tự bị Evict khi hết RAM'],
        rows: [
          { aspect: 'Guaranteed', optionA: 'Mọi container đều có CPU & RAM requests == limits.', optionB: 'Cuối cùng (An toàn nhất).' },
          { aspect: 'Burstable', optionA: 'Có khai báo requests/limits nhưng không đồng nhất.', optionB: 'Thứ hai (sau BestEffort).' },
          { aspect: 'BestEffort', optionA: 'Không khai báo bất kỳ request hay limit nào.', optionB: 'Đầu tiên (Bị giết ngay khi Node thiếu RAM).' },
        ],
      },
    ],
  },

  {
    id: 20,
    slug: 'application-resiliency',
    partId: 'part-3',
    title: 'Application Resiliency',
    subtitle: 'HPA Autoscaling, PodDisruptionBudget (PDB), Multi-AZ & Prometheus/Grafana Monitoring',
    vietnameseTitle: 'Hệ thống siêu bền bỉ: HPA, PodDisruptionBudget & Giám sát Cloud',
    detailed: true,
    estimatedMinutes: 30,
    tags: ['HPA', 'PDB', 'Resiliency', 'Prometheus', 'Grafana', 'Autoscaling', 'Observability'],
    linkedLab: 'hpa-rolling-update',
    examEligible: true,
    overview:
      'Chương tổng kết đỉnh cao của cuốn sách: kết hợp tất cả mảnh ghép đã học từ Chương 1–19 thành một hệ thống Cloud tự co giãn theo lưu lượng (**HPA**), chống sập khi bảo trì (**PDB**) và giám sát toàn diện bằng **Prometheus + Grafana + OpenTelemetry**.',
    beginnerAnalogy: {
      title: 'Cửa hàng tự gọi thêm nhân viên giờ cao điểm & Luật luôn giữ tối thiểu 2 thu ngân',
      story:
        '**HPA** giống hệ thống cảm biến đếm khách: cứ thấy hàng chờ CPU > 70% là tự động gọi thêm nhân viên ra đứng quầy (từ 2 lên 8 Pod), vãn khách tự cho về nghỉ để tiết kiệm lương. **PDB** là nội quy thép: khi quản lý dọn dẹp tầng (`drain`), bắt buộc luôn còn ít nhất 2 quầy mở cửa!',
      mapping: [
        { realWorld: 'Gọi thêm nhân viên khi khách đông', cloudConcept: 'HorizontalPodAutoscaler (HPA — tự tăng/giảm số Pods)' },
        { realWorld: 'Mở thêm chi nhánh khi hết bàn', cloudConcept: 'Cluster Autoscaler / Karpenter (tự thêm Worker Nodes Cloud)' },
        { realWorld: 'Luật luôn mở tối thiểu 2 quầy trực', cloudConcept: 'PodDisruptionBudget (PDB — minAvailable / maxUnavailable)' },
      ],
    },
    keyConcepts: [
      { term: 'HPA (Horizontal Pod Autoscaler)', explanation: 'Tự động tính số bản sao mong muốn mỗi 15s theo công thức: `desiredReplicas = ceil(currentReplicas × (currentMetric / targetMetric))` (yêu cầu **Metrics Server** & Pod phải có `resources.requests`!).' },
      { term: 'PDB (PodDisruptionBudget)', explanation: 'Bảo vệ ứng dụng khỏi gián đoạn chủ động (Voluntary Disruptions như `kubectl drain`, nâng cấp Node) bằng cách giữ `minAvailable` hoặc giới hạn `maxUnavailable`.' },
      { term: '3 Trụ cột Observability', explanation: '**Metrics** (Prometheus/Grafana — số liệu QPS, Latency, CPU/RAM), **Logs** (Loki/ELK — ghi chép sự kiện), và **Traces** (OpenTelemetry/Jaeger — lần vết request qua nhiều microservice).' },
    ],
    steps: {
      step1: {
        summary: 'Sự phối hợp giữa **HPA**, **PodDisruptionBudget**, **Multi-AZ** và **Observability** để đạt SLA 99.99%.',
        visualId: 'k8s-hpa-pdb',
        bullets: [
          '**Lưu ý cực quan trọng về HPA:** HPA sẽ báo `<unknown>` và KHÔNG hoạt động nếu Container trong Deployment quên khai báo `resources.requests.cpu`!',
          'Kết hợp 2 tầng co giãn: **HPA** (thêm Pod trong vài giây) + **Cluster Autoscaler / Karpenter** (tự thuê thêm VM Node từ AWS/GCP khi Pod mới rơi vào `Pending`).',
        ],
      },
      step2: {
        summary: 'Khai báo cặp `HorizontalPodAutoscaler` + `PodDisruptionBudget` chuẩn Production.',
        bullets: [
          'Trải nghiệm trực tiếp trong **Lab 05 (HPA & Rolling Update Playground)** bằng cách kéo thanh tải CPU lên 90% và xem HPA tính toán scale Pod trực tiếp!',
        ],
        codeOrYaml: `apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: web-api-hpa
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: api-server
  minReplicas: 2
  maxReplicas: 10
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: 70
---
apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: web-api-pdb
spec:
  minAvailable: 2
  selector:
    matchLabels:
      app: api-server`,
      },
      step3: {
        summary: 'Bộ 4 chỉ số vàng (Four Golden Signals) cần đặt cảnh báo (Alerts) trên Prometheus/Grafana.',
        bullets: [
          '**Latency:** Thời gian phản hồi P95 / P99 (phân biệt request thành công vs lỗi).',
          '**Traffic:** Lưu lượng request mỗi giây (RPS / QPS).',
          '**Errors:** Tỷ lệ lỗi HTTP `5xx` và số lần Pod restart (`OOMKilled`).',
          '**Saturation:** Độ bão hòa CPU Throttling, RAM Node và dung lượng PVC đĩa sắp đầy.',
        ],
      },
      step4: {
        summary: 'Production Readiness Checklist tổng kết 20 chương The Book of Kubernetes.',
        bullets: [
          'Image Multi-stage non-root + tag cố định (Ch 5) + `requests/limits` chuẩn QoS (Ch 14 & 19).',
          'Đủ 3 Health Probes (Ch 13) + `replicas >= 2` rải đều nhiều AZ (Ch 18) + `PDB` + `HPA` (Ch 20).',
          'NetworkPolicy khóa mặc định (Ch 8) + RBAC tối thiểu (Ch 11) + Secret mã hóa (Ch 16).',
        ],
      },
    },
    diagrams: [],
    tradeoffs: [
      {
        title: 'HPA (Horizontal Scaling) vs VPA (Vertical Scaling)',
        columns: ['Cơ chế', 'HPA (Tăng số lượng Pod)', 'VPA (Tăng CPU/RAM cho mỗi Pod)'],
        rows: [
          { aspect: 'Phù hợp nhất cho', optionA: 'Stateless Web, API, Microservices, Workers.', optionB: 'Stateful DB hoặc app khó chạy song song nhiều bản.' },
          { aspect: 'Gián đoạn khi scale', optionA: 'Không (tạo thêm Pod mới song song).', optionB: 'Có (thường cần recreate Pod để áp CPU/RAM mới).' },
        ],
      },
    ],
  },
];
