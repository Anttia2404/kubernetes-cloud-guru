import { MockScenarioPrompt } from '../types';

export const EXAM_PROMPTS: MockScenarioPrompt[] = [
  {
    chapterId: 4,
    title: 'Debug Container Networking & Cross-Node Connectivity',
    promptStatement:
      'Một ứng dụng microservice chạy trên 2 Worker Node khác nhau không thể gọi API lẫn nhau bằng Pod IP. Hãy phân tích đường đi gói tin từ `eth0` của Pod A đến `eth0` của Pod B và đề xuất quy trình chẩn đoán có hệ thống.',
    step1Checklist: [
      'Xác nhận triệu chứng: cùng node gọi được không, khác node gọi được không, gọi qua IP hay qua DNS Service?',
      'Kiểm tra CNI plugin đang sử dụng (Calico, Cilium, Flannel) và chế độ Overlay (VXLAN/Geneve) hay BGP.',
      'Kiểm tra có NetworkPolicy nào đang áp dụng trong Namespace nguồn hoặc đích không.',
      'Xác nhận Security Group / Firewall giữa các Worker Node có mở cổng VXLAN (UDP 4789/8472) hay BGP (TCP 179).',
    ],
    step1Hints: [
      'Luôn khoanh vùng theo tầng: Pod-to-Pod cùng Node → Pod-to-Pod khác Node → Service ClusterIP → CoreDNS.',
      'Đừng bỏ qua MTU (Overlay thêm 50 byte header VXLAN có thể làm rớt gói tin lớn).',
    ],
    step2Prompt:
      'Vẽ sơ đồ đường đi gói tin qua veth pair, bridge (`cni0`), bảng định tuyến Host, VXLAN tunnel (hoặc BGP) và tới Pod đích trên Node 2.',
    step2Hints: [
      'Pod A (eth0) → vethA → Bridge/Routing trên Node 1 → đóng gói VXLAN qua eth0 Node 1 → eth0 Node 2 → mở gói → vethB → Pod B (eth0).',
    ],
    step3FocusAreas: [
      'Sự cố MTU mismatch và phân mảnh gói tin trên Overlay Network.',
      'Cách `kube-proxy` (iptables vs IPVS) hoặc Cilium eBPF chuyển đổi ClusterIP thành Pod IP.',
      'Cô lập traffic theo chuẩn Zero-Trust bằng `NetworkPolicy` (default-deny + allowlist).',
    ],
    step3Hints: [
      'Nêu rõ lý do Cilium eBPF có độ trễ O(1) thay vì O(N) khi cluster có hàng nghìn Service như iptables.',
    ],
    step4Checklist: [
      'Kiểm tra CoreDNS pods và `ndots:5` gây chậm phân giải tên miền ngoài.',
      'Đề xuất công cụ quan sát mạng (Hubble, tcpdump, `kubectl debug` ephemeral container).',
      'Kiểm tra conntrack table limit trên Worker Node khi lưu lượng lớn.',
    ],
    step4Hints: [
      'Nhấn mạnh dùng `kubectl debug` với `nicolaka/netshoot` thay vì cài `curl`/`tcpdump` vào image production.',
    ],
    sampleMermaid: `flowchart LR
    PodA["Pod A (10.244.1.5)<br/>eth0"] --> VethA["veth pair + cni0<br/>Node 1"]
    VethA --> Tun["VXLAN / eBPF<br/>Node 1 -> Node 2"]
    Tun --> VethB["cni0 + veth pair<br/>Node 2"]
    VethB --> PodB["Pod B (10.244.2.8)<br/>eth0"]`,
  },
  {
    chapterId: 5,
    title: 'Tối ưu Production Container Image & Supply Chain Security',
    promptStatement:
      'Docker image cho dịch vụ Node.js/Go của công ty hiện nặng 1.4 GB, chạy bằng user `root`, mất 8 phút mỗi lần CI build và bị bộ phận Security gắn 45 lỗ hổng CVE Critical. Hãy thiết kế lại quy trình đóng gói image chuẩn production.',
    step1Checklist: [
      'Hỏi ngôn ngữ runtime (compiled binary như Go/Rust hay interpreted như Node/Python) và yêu cầu debug khi sự cố.',
      'Kiểm tra tốc độ CI hiện tại, tần suất build/ngày và chính sách bảo mật (CIS Benchmark, SBOM, ký image).',
      'Xác định có cần thư viện C native (`glibc` vs `musl`/Alpine) hay chứng chỉ CA nội bộ không.',
    ],
    step1Hints: [
      'Multi-stage build giúp tách toàn bộ compiler, SDK và devDependencies ra khỏi final image.',
    ],
    step2Prompt:
      'Phác thảo Multi-Stage Dockerfile (Stage 1: Builder, Stage 2: Distroless/Scratch/Non-root runtime) và thứ tự sắp xếp layer để tối ưu BuildKit cache.',
    step2Hints: [
      'Copy manifest dependencies (`go.mod`, `package-lock.json`) trước source code để tái sử dụng layer cache.',
      'Dùng `gcr.io/distroless/static:nonroot` hoặc tạo `USER 10001:10001` kết hợp `readOnlyRootFilesystem: true`.',
    ],
    step3FocusAreas: [
      'Cơ chế OverlayFS Copy-on-Write và tại sao xóa file ở `RUN` tầng sau không giảm dung lượng layer cũ.',
      'Quét lỗ hổng CVE trong CI (Trivy/Grype), tạo SBOM và ký image bằng Cosign + Admission Controller (Kyverno).',
      'Giảm tốc độ kéo image (image pull latency) trên Kubernetes bằng image gọn nhẹ + `imagePullPolicy`.',
    ],
    step3Hints: [
      'Ghép `apt-get update && apt-get install ... && rm -rf /var/lib/apt/lists/*` trong CÙNG 1 lệnh `RUN`.',
      'Dùng digest SHA-256 thay vì tag `:latest` để đảm bảo bất biến (immutability).',
    ],
    step4Checklist: [
      'Kích thước mục tiêu (từ 1.4 GB xuống ~20-80 MB) và thời gian CI build giảm còn < 1 phút.',
      'Làm sao debug Distroless container không có shell? Trả lời: `kubectl debug` với ephemeral container!',
      'Bật `runAsNonRoot: true`, `allowPrivilegeEscalation: false`, `capabilities: { drop: ["ALL"] }`.',
    ],
    step4Hints: [
      'Nhắc tới `.dockerignore` để không bao giờ vô tình copy `.git`, `.env`, hay `node_modules` vào build context.',
    ],
    sampleMermaid: `flowchart LR
    Src["Source + .dockerignore"] --> S1["Stage 1: Builder<br/>SDK + Cache Mount"]
    S1 --> S2["Stage 2: Distroless<br/>Binary + UID 10001"]
    S2 --> Scan["Trivy Scan + Cosign Sign"]
    Scan --> Reg["Private Registry<br/>(Immutable Digest)"]`,
  },
  {
    chapterId: 7,
    title: 'Thiết kế Zero-Downtime Deployment cho Dịch vụ Thanh toán',
    promptStatement:
      'Thiết kế kiến trúc triển khai trên Kubernetes cho dịch vụ Thanh toán (Payment API) yêu cầu 99.99% SLA, deploy 10 lần/ngày và tuyệt đối không được làm rớt request đang xử lý (in-flight requests) khi rollout bản mới.',
    step1Checklist: [
      'Xác nhận traffic (QPS bình thường & peak), thời gian xử lý trung bình mỗi giao dịch và timeout tối đa.',
      'Xác định thời gian khởi động ứng dụng (cold start JVM/Spring hoặc Node.js) và nhu cầu rollback nhanh.',
      'Xác nhận có chạy Multi-AZ (nhiều Availability Zone) hay không.',
    ],
    step1Hints: [
      'Zero-downtime trên K8s đòi hỏi sự phối hợp đồng bộ của: RollingUpdate + ReadinessProbe + preStop hook + Graceful Shutdown.',
    ],
    step2Prompt:
      'Thiết kế manifest Deployment, Service, Readiness/Startup Probe và chiến lược `maxSurge` / `maxUnavailable` cho rollout không rớt 1 request nào.',
    step2Hints: [
      'Đặt `maxUnavailable: 0` và `maxSurge: 25%` để luôn có đủ Pod mới Ready trước khi tắt Pod cũ.',
    ],
    step3FocusAreas: [
      'Race condition khi Pod bị Terminate: `kube-proxy` gỡ Endpoint chạy song song với `SIGTERM` gửi vào container!',
      'Giải pháp: dùng `lifecycle.preStop` (`sleep 5` hoặc `10`) + `terminationGracePeriodSeconds: 60` + ứng dụng hứng `SIGTERM` để hoàn tất request đang chạy.',
      'Rải Pod qua nhiều Availability Zone bằng `topologySpreadConstraints` và bảo vệ bằng `PodDisruptionBudget`.',
    ],
    step3Hints: [
      'Đây là câu hỏi kinh điển ở phỏng vấn Senior DevOps/SRE: không có `preStop` sleep, Ingress/kube-proxy vẫn có thể đẩy traffic vào Pod đang tắt trong 1-3 giây đầu và trả 502 Bad Gateway.',
    ],
    step4Checklist: [
      'Kiểm tra chiến lược rollback (`kubectl rollout undo`) hoặc nâng cấp lên Canary/Blue-Green (Argo Rollouts).',
      'Giám sát HTTP 5xx, độ trễ p99 và tỷ lệ lỗi ngay trong lúc rollout.',
      'Chạy thử tải (load test với k6/wrk) đồng thời chạy rollout để chứng minh 0 lỗi 502.',
    ],
    step4Hints: [
      'Nhấn mạnh kết nối HTTP Keep-Alive từ client/Ingress cũng cần được drain sạch khi đóng server.',
    ],
    sampleMermaid: `flowchart TD
    Rollout["Deployment Rollout v2"] --> NewPod["Tạo Pod v2 (maxSurge)"]
    NewPod --> Ready{"Readiness Probe OK?"}
    Ready -- Yes --> Term["Terminate Pod v1"]
    Term --> Ep["Gỡ IP khỏi Endpoints"]
    Term --> PreStop["preStop: sleep 5s -> SIGTERM"]
    PreStop --> Drain["Hoàn tất in-flight requests -> Exit 0"]`,
  },
  {
    chapterId: 9,
    title: 'Thiết kế Multi-Tenant Ingress, TLS & Traffic Splitting',
    promptStatement:
      'Hệ thống có 15 microservices thuộc 3 team khác nhau (`shop`, `billing`, `admin`) cần lộ ra Internet qua HTTPS tự động cấp chứng chỉ, giới hạn rate limit cho `/api/login`, và hỗ trợ chia 10% traffic sang phiên bản Canary.',
    step1Checklist: [
      'Xác nhận số lượng domain/subdomain, yêu cầu wildcard TLS certificate và nhà cung cấp Cloud (AWS/GCP/On-prem).',
      'Hỏi xem các team có dùng chung 1 Ingress Controller hay tách riêng (Internal vs External IngressClass).',
      'Xác định yêu cầu tương lai: chỉ cần HTTP cơ bản (Ingress) hay cần L7 traffic splitting chuẩn hóa (Gateway API).',
    ],
    step1Hints: [
      'Dùng 1 External LoadBalancer phía trước Ingress Controller / Gateway thay vì tạo 15 LoadBalancer (tiết kiệm chi phí Cloud cực lớn).',
    ],
    step2Prompt:
      'Vẽ luồng traffic từ DNS → Cloud Load Balancer → Ingress Controller (NGINX/Envoy Gateway) → ClusterIP Services → Pods, kèm `cert-manager` cho TLS.',
    step2Hints: [
      'Tách biệt rõ External IngressClass (cho `shop`, `api`) và Internal IngressClass (cho `admin` chỉ vào qua VPN).',
    ],
    step3FocusAreas: [
      'So sánh Kubernetes `Ingress` (phụ thuộc annotations riêng từng vendor) vs `Gateway API` (`GatewayClass`, `Gateway`, `HTTPRoute` hỗ trợ native weight 90/10 và tách quyền giữa Platform Ops và App Dev).',
      'Tự động hóa TLS bằng `cert-manager` + Let’s Encrypt (ACME HTTP-01 / DNS-01).',
      'Xử lý `externalTrafficPolicy: Local` để giữ nguyên Client Real IP (tránh SNAT làm mất IP gốc cho rate limiting).',
    ],
    step3Hints: [
      'Nêu rõ trade-off của `externalTrafficPolicy: Local`: giữ nguyên Client IP và giảm 1 network hop, nhưng cần đảm bảo Ingress Pod chạy trên mọi node nhận traffic (DaemonSet hoặc PDB + anti-affinity).',
    ],
    step4Checklist: [
      'Cấu hình HPA cho chính Ingress Controller để không biến nó thành nút thắt cổ chai.',
      'Bật WAF / Rate Limit ở lớp Edge hoặc Ingress.',
      'Cảnh báo chứng chỉ TLS sắp hết hạn và tỷ lệ 4xx/5xx theo từng route.',
    ],
    step4Hints: [
      'Luôn nhớ Service phải trỏ vào Readiness-healthy Pods để Ingress không đẩy request vào Pod đang khởi động.',
    ],
    sampleMermaid: `flowchart LR
    Client["Client HTTPS"] --> LB["Cloud LoadBalancer"]
    LB --> Ing["Ingress / Gateway<br/>TLS Termination + Rate Limit"]
    Ing -->|/shop| SvcShop["Service: shop (90% v1 / 10% v2)"]
    Ing -->|/billing| SvcBill["Service: billing"]
    CM["cert-manager"] -.->|Auto Renew TLS Secret| Ing`,
  },
  {
    chapterId: 10,
    title: 'Xử lý Sự cố Production: Pod CrashLoopBackOff, Pending & OOMKilled',
    promptStatement:
      'Lúc 2 giờ sáng hệ thống báo động đỏ: 40% Pod của dịch vụ `checkout-api` rơi vào `CrashLoopBackOff (OOMKilled)`, các Pod mới mở rộng bị kẹt `Pending`, và khách hàng gặp lỗi `503 Service Unavailable`. Bạn sẽ xử lý theo quy trình nào?',
    step1Checklist: [
      'Đánh giá tác động ngay lập tức: mức lỗi 5xx, có vừa mới deploy bản mới hay tăng traffic đột biến không?',
      'Ưu tiên khôi phục dịch vụ (Mitigation) trước khi đào sâu root cause (VD: `kubectl rollout history` để xem có cần rollback không).',
      'Phân loại 3 triệu chứng độc lập: `OOMKilled` (RAM), `Pending` (Scheduler/Node capacity), và `503` (Endpoints trống).',
    ],
    step1Hints: [
      'Trong phỏng vấn SRE/DevOps, luôn nói rõ: "Bước 1 là giảm thiểu thiệt hại cho user (rollback/scale), Bước 2 mới mổ xẻ root cause."',
    ],
    step2Prompt:
      'Liệt kê chính xác chuỗi lệnh `kubectl` điều tra cho cả 3 lớp: Cluster/Node → Pod Events → Container Logs/Metrics.',
    step2Hints: [
      '`kubectl get pods -o wide`, `kubectl describe pod <pending-pod>`, `kubectl logs <crash-pod> --previous`, `kubectl top nodes`, `kubectl get endpoints checkout-api`.',
    ],
    step3FocusAreas: [
      'Giải thích `Exit Code 137` (128 + 9 SIGKILL) từ Linux OOM Killer khi container vượt `resources.limits.memory`.',
      'Xác định nguyên nhân `Pending`: Cluster hết RAM allocatable hoặc Cluster Autoscaler chạm ngưỡng max nodes.',
      'Kiểm tra xem Memory Leak do code mới hay do JVM/Node heap chưa căn chỉnh theo cgroups limit (`-XX:MaxRAMPercentage`, `--max-old-space-size`).',
    ],
    step3Hints: [
      'Nếu Deployment vừa mới rollout bản v2.4 bị memory leak, `kubectl rollout undo deployment/checkout-api` sẽ giải quyết sự cố trong < 60 giây.',
    ],
    step4Checklist: [
      'Viết Post-mortem không đổ lỗi (Blameless Post-mortem) và hành động phòng ngừa.',
      'Cấu hình VPA (recommendation mode), memory profiling và alert khi RAM > 80% limit.',
      'Kiểm tra lại `PriorityClass` để dịch vụ thanh toán không bị đuổi trước batch job.',
    ],
    step4Hints: [
      'Nhấn mạnh: sau khi tăng `memory limit`, vẫn phải tìm gốc rễ memory leak nếu biểu đồ RAM tiếp tục đi lên hình răng cưa không giảm.',
    ],
    sampleMermaid: `flowchart TD
    Alert["Alert 503 + CrashLoop"] --> Mit["Check Rollout History<br/>Rollback nếu vừa deploy"]
    Mit --> Pending["Pod Pending?<br/>describe pod -> Events"]
    Mit --> OOM["Exit 137 OOMKilled?<br/>logs -p + top pods"]
    Mit --> EP["503 Error?<br/>get endpoints + Readiness"]`,
  },
  {
    chapterId: 11,
    title: 'Thiết kế Bảo mật Multi-Tenant Cluster & RBAC Least Privilege',
    promptStatement:
      'Một Kubernetes cluster phục vụ chung cho 4 đội sản phẩm (Team A–D) và hệ thống CI/CD tự động deploy. Hãy thiết kế mô hình phân quyền RBAC, cô lập Namespace và bảo mật Control Plane theo nguyên tắc đặc quyền tối thiểu (Least Privilege).',
    step1Checklist: [
      'Xác định các đối tượng truy cập: Developer (read/debug), SRE (admin), CI/CD pipeline (deploy), và ứng dụng chạy trong Pod (ServiceAccount).',
      'Hỏi mức độ cô lập mong muốn: Soft multi-tenancy (các team cùng công ty dùng chung cluster) hay Hard multi-tenancy (khách hàng ngoài không tin cậy lẫn nhau).',
      'Kiểm tra yêu cầu tuân thủ (Audit Logs, Pod Security Standards, NetworkPolicy).',
    ],
    step1Hints: [
      'Luôn nêu rõ: không cấp `cluster-admin` cho Developer hay CI/CD; mọi quyền nên khóa ở phạm vi Namespace.',
    ],
    step2Prompt:
      'Thiết kế luồng đi của một request tới `kube-apiserver` qua 4 chốt chặn (Authentication → Authorization RBAC → Admission Control → etcd) và sơ đồ phân tách Namespace + RoleBinding.',
    step2Hints: [
      'Tạo `ClusterRole` dùng chung (vd: `namespace-developer`) rồi gắn vào từng Namespace bằng `RoleBinding` riêng cho nhóm OIDC của mỗi team.',
    ],
    step3FocusAreas: [
      'Tắt `automountServiceAccountToken: false` cho các Pod không cần gọi Kubernetes API.',
      'Áp dụng Pod Security Admission (`restricted`) để chặn `privileged: true`, `hostNetwork`, `runAsRoot`.',
      'Áp dụng `ResourceQuota`, `LimitRange` và default-deny `NetworkPolicy` cho từng Namespace để chống 1 team làm cạn kiệt cluster.',
    ],
    step3Hints: [
      'Tránh tạo static long-lived ServiceAccount Secret token; sử dụng Bound Projected ServiceAccount Token (tự hết hạn, tự xoay vòng).',
    ],
    step4Checklist: [
      'Bật Kubernetes Audit Logging và cảnh báo các hành động nhạy cảm (đọc Secret, `kubectl exec` trên prod).',
      'Bật etcd Encryption at Rest và tách mạng Control Plane.',
      'Rà soát quyền định kỳ với `kubectl auth can-i --list`.',
    ],
    step4Hints: [
      'Nếu là Hard Multi-Tenancy (chạy code không tin cậy), đề xuất tách hẳn cluster hoặc dùng sandbox runtime (gVisor / Kata Containers).',
    ],
    sampleMermaid: `flowchart LR
    Req["User / CI / Pod<br/>OIDC / SA Token"] --> AuthN["1. Authentication"]
    AuthN --> RBAC["2. Authorization<br/>(RBAC RoleBinding)"]
    RBAC --> Adm["3. Admission Control<br/>(PSA + Kyverno)"]
    Adm --> Etcd["4. etcd<br/>(Encrypted at Rest)"]`,
  },
  {
    chapterId: 15,
    title: 'Thiết kế Stateful Storage trên Kubernetes cho Cơ sở dữ liệu',
    promptStatement:
      'Team đề xuất chạy cụm cơ sở dữ liệu có trạng thái (PostgreSQL Primary-Replica hoặc Kafka) trực tiếp trên Kubernetes. Hãy thiết kế tầng lưu trữ (`StorageClass`, `PVC`, `StatefulSet`) và phân tích rủi ro vận hành.',
    step1Checklist: [
      'Xác nhận yêu cầu IOPS, throughput, dung lượng lưu trữ và tần suất backup (RPO/RTO).',
      'Hỏi hạ tầng chạy trên Cloud (AWS EBS / GCP PD) hay On-premise (Ceph / Longhorn / Local NVMe).',
      'Đặt câu hỏi chiến lược: có thực sự cần tự chạy DB trên K8s hay nên dùng Managed DB (RDS/Cloud SQL)?',
    ],
    step1Hints: [
      'Kỹ sư Senior luôn cân nhắc Managed DB trước; chỉ chạy Stateful DB trên K8s khi có lý do rõ (on-prem, hybrid cloud, chi phí, hoặc có Operator trưởng thành như CloudNativePG/Strimzi).',
    ],
    step2Prompt:
      'Vẽ kiến trúc `StatefulSet` + `Headless Service` + `volumeClaimTemplates` + `StorageClass` (`volumeBindingMode: WaitForFirstConsumer`, `reclaimPolicy: Retain`).',
    step2Hints: [
      'Luôn đặt `volumeBindingMode: WaitForFirstConsumer` để ổ đĩa Cloud (AWS EBS) được tạo cùng Availability Zone với Node mà Pod được xếp lịch!',
    ],
    step3FocusAreas: [
      'Tại sao `reclaimPolicy: Retain` bắt buộc cho dữ liệu production (tránh xóa nhầm PVC làm mất luôn ổ đĩa vật lý).',
      'So sánh `ReadWriteOnce (RWO)` (block storage nhanh, 1 node gắn) vs `ReadWriteMany (RWX)` (NFS/EFS, nhiều node gắn nhưng chậm hơn).',
      'Tự động hóa failover, nâng cấp minor version và backup WAL lên S3 bằng Kubernetes Operator (VD: CloudNativePG).',
    ],
    step3Hints: [
      'Nhấn mạnh: StatefulSet sẽ KHÔNG tự động xóa PVC khi bạn scale down hoặc xóa StatefulSet — đây là cơ chế bảo vệ dữ liệu chủ đích.',
    ],
    step4Checklist: [
      'Kiểm thử khôi phục từ VolumeSnapshot / Backup định kỳ (backup chưa restore thử = không có backup).',
      'Bật `allowVolumeExpansion: true` và cảnh báo khi ổ đĩa đầy > 80%.',
      'Đặt QoS `Guaranteed` + Pod Anti-Affinity để Primary và Replica không bao giờ nằm chung 1 Worker Node.',
    ],
    step4Hints: [
      'Nhắc tới nguy cơ Multi-Attach Error khi Node chứa ổ RWO bị mất kết nối đột ngột (cần fencing/taint-based eviction).',
    ],
    sampleMermaid: `flowchart TD
    Headless["Headless Service<br/>(db-0.db-svc, db-1.db-svc)"] --> P0["Pod db-0 (Primary)<br/>AZ-a"]
    Headless --> P1["Pod db-1 (Replica)<br/>AZ-b"]
    P0 --> PVC0["PVC data-db-0 (RWO)"]
    P1 --> PVC1["PVC data-db-1 (RWO)"]
    PVC0 --> SC["StorageClass<br/>WaitForFirstConsumer + Retain"]
    PVC1 --> SC`,
  },
  {
    chapterId: 20,
    title: 'Thiết kế Hệ thống Tự động Co giãn & Chịu lỗi (HPA + PDB + Multi-AZ)',
    promptStatement:
      'Một nền tảng thương mại điện tử thường xuyên gặp lưu lượng tăng gấp 10 lần trong 5 phút dịp Flash Sale. Hãy thiết kế kiến trúc đàn hồi (Auto-scaling & Resiliency) trên Kubernetes để chịu tải mượt mà và tiết kiệm chi phí ngoài giờ cao điểm.',
    step1Checklist: [
      'Xác nhận đặc tính tải: tăng từ từ hay dựng đứng trong 1 phút (Flash Sale), chỉ số nút thắt là CPU, RAM hay độ sâu hàng đợi (Queue depth / RPS)?',
      'Xác định thời gian cold start của Pod và thời gian Cloud cấp thêm Worker Node mới.',
      'Xác nhận ngân sách tối đa và mức SLA chịu lỗi khi mất cả 1 Availability Zone.',
    ],
    step1Hints: [
      'HPA + Cluster Autoscaler mặc định mất 2-4 phút để kéo Node mới + pull Image — với Flash Sale dựng đứng cần warm pool / pre-scaling hoặc Karpenter.',
    ],
    step2Prompt:
      'Vẽ mô hình co giãn 2 tầng: Tầng Pod (`HPA` dựa trên Custom Metrics RPS/CPU) kết hợp Tầng Node (`Cluster Autoscaler` / `Karpenter`), bảo vệ bằng `PDB` và `TopologySpreadConstraints`.',
    step2Hints: [
      'Bắt buộc phải đặt `resources.requests` chính xác trên mọi Pod thì HPA mới tính được `%` sử dụng và Scheduler mới xếp chỗ chuẩn.',
    ],
    step3FocusAreas: [
      'Tinh chỉnh `behavior.scaleUp` (scale lên nhanh không chậm trễ) và `behavior.scaleDown.stabilizationWindowSeconds: 300` (tránh thrashing — co giãn giật cục).',
      'Phối hợp `HPA` với `KEDA` (scale theo Kafka lag / RabbitMQ queue / Prometheus RPS) thay vì chỉ nhìn CPU.',
      'Kết hợp Spot Instances (tiết kiệm 70% chi phí cho burst traffic) với On-Demand baseline pods + `PodTopologySpread`.',
    ],
    step3Hints: [
      'Cảnh báo: không bao giờ bật đồng thời VPA (mode Auto) và HPA trên cùng một chỉ số CPU/Memory — hai controller sẽ đánh nhau!',
    ],
    step4Checklist: [
      'Thiết lập `PodDisruptionBudget` (`minAvailable: 80%`) để nâng cấp node không làm rớt dịch vụ.',
      'Kiểm thử tải (Chaos Engineering / GameDay) mô phỏng mất 1 Availability Zone.',
      'Theo dõi 4 Golden Signals (Latency, Traffic, Errors, Saturation) bằng Prometheus + OpenTelemetry.',
    ],
    step4Hints: [
      'Nhấn mạnh: scale tầng App lên 100 Pods nhưng không kiểm tra Connection Pool của Database sẽ làm sập Database đầu tiên!',
    ],
    sampleMermaid: `flowchart LR
    Metrics["Prometheus / KEDA<br/>RPS + Queue Depth"] --> HPA["HPA Controller<br/>2 -> 40 Pods"]
    HPA --> Pods["Deployment Pods<br/>(Spread 3 AZs + PDB)"]
    Pods -.->|Pending Pods| CA["Karpenter / Cluster Autoscaler"]
    CA --> Nodes["Provision Spot + On-Demand Nodes"]`,
  },
];
