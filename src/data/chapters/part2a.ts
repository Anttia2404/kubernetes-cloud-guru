import { Chapter } from '../../types';

export const PART2A_CHAPTERS: Chapter[] = [
  {
    id: 6,
    slug: 'why-kubernetes-matters',
    partId: 'part-2',
    title: 'Why Kubernetes Matters',
    subtitle: 'Control Plane vs Worker Nodes, etcd, Scheduler, kubeadm & Cluster Add-ons',
    vietnameseTitle: 'Kiến trúc tổng thể Cụm Kubernetes (Control Plane & Nodes)',
    detailed: true,
    estimatedMinutes: 30,
    tags: ['Kubernetes Architecture', 'Control Plane', 'etcd', 'kube-apiserver', 'CoreDNS'],
    linkedLab: 'pod-scheduler-qos',
    examEligible: true,
    overview:
      'Bước sang Phần II: tìm hiểu cách Kubernetes biến hàng chục máy chủ rời rạc thành một "siêu máy tính đám mây" tự điều phối nhờ mô hình khai báo **Desired State vs Actual State (Reconciliation Loop)**.',
    beginnerAnalogy: {
      title: 'Đài kiểm soát không lưu & Đội tàu sân bay',
      story:
        'Control Plane giống đài kiểm soát không lưu: nhận lệnh từ bạn (`API Server`), ghi vào sổ cái trung tâm (`etcd`), quyết định máy bay đậu đường băng nào (`Scheduler`), và liên tục đối chiếu xem có chiếc nào gặp sự cố để điều chiếc mới thay thế (`Controller Manager`). Các Worker Node là những tàu sân bay thực sự vận hành máy bay (`kubelet` + `containerd`).',
      mapping: [
        { realWorld: 'Cổng tiếp nhận mọi yêu cầu duy nhất', cloudConcept: 'kube-apiserver (Mọi lệnh kubectl & component đều qua đây)' },
        { realWorld: 'Sổ cái nguồn chân lý duy nhất', cloudConcept: 'etcd (Distributed Key-Value Store dùng Raft Consensus)' },
        { realWorld: 'Trưởng trạm trên từng tàu', cloudConcept: 'kubelet trên từng Worker Node' },
      ],
    },
    keyConcepts: [
      { term: 'Control Plane (Brain)', explanation: 'Gồm 4 thành phần cốt lõi: `kube-apiserver`, `etcd`, `kube-scheduler`, và `kube-controller-manager`.' },
      { term: 'Worker Node (Muscle)', explanation: 'Gồm `kubelet` (agent chạy Pod), `Container Runtime` (`containerd`), và `kube-proxy` (duy trì luật mạng Service).' },
      { term: 'Declarative Reconciliation Loop', explanation: 'Bạn chỉ khai báo "Tôi muốn 3 bản sao Nginx" (Desired State) trong YAML — Kubernetes Controllers chạy vòng lặp vô hạn để đưa thực tế (Actual State) khớp đúng 3 bản sao.' },
    ],
    steps: {
      step1: {
        summary: 'Nắm trọn kiến trúc Control Plane và Worker Nodes qua sơ đồ tương tác bên dưới.',
        visualId: 'k8s-control-plane',
        bullets: [
          '**Chỉ duy nhất `kube-apiserver`** được nói chuyện trực tiếp với **`etcd`** — mọi thành phần khác (Scheduler, Controller, kubelet, kubectl) đều phải gọi qua API Server!',
          '**Cluster Add-ons bắt buộc:** **CNI Plugin** (Calico/Cilium/Flannel cấp mạng Pod) và **CoreDNS** (phân giải tên miền nội bộ như `my-svc.default.svc.cluster.local`).',
        ],
      },
      step2: {
        summary: 'Các lệnh `kubectl` nền tảng để khám phá một cụm Kubernetes ngay khi vừa cài xong.',
        bullets: [
          'Kiểm tra danh sách Nodes, trạng thái các thành phần hệ thống trong namespace `kube-system` và thông tin cluster.',
        ],
        codeOrYaml: `# Xem toàn bộ Nodes (Control Plane + Workers) & phiên bản kubelet
kubectl get nodes -o wide

# Xem các Pod cốt lõi của Kubernetes trong namespace kube-system
kubectl get pods -n kube-system
# -> kube-apiserver, etcd, kube-scheduler, kube-controller-manager, coredns, kube-proxy

# Kiểm tra thông tin cluster và tài nguyên API hỗ trợ
kubectl cluster-info
kubectl api-resources`,
      },
      step3: {
        summary: 'Cơ chế High Availability (HA) cho Control Plane trên Production Cloud (EKS / GKE / AKS).',
        bullets: [
          '`etcd` sử dụng thuật toán đồng thuận **Raft** nên cần số lẻ node (thường là **3 hoặc 5 nodes**; 3 node chịu chết tối đa 1 node, 5 node chịu chết tối đa 2 node).',
          'Sao lưu snapshot `etcd` định kỳ là bắt buộc vì toàn bộ trạng thái cụm nằm trong `etcd`.',
        ],
      },
      step4: {
        summary: 'Ghi nhớ trước khi deploy workload ở Chương 7.',
        bullets: [
          'Đừng bao giờ sửa trực tiếp trạng thái bằng tay rồi quên lưu file YAML vào Git (GitOps).',
        ],
      },
    },
    diagrams: [],
    tradeoffs: [
      {
        title: 'Self-Managed Kubernetes (kubeadm) vs Managed Cloud K8s (EKS / GKE / AKS)',
        columns: ['Tiêu chí', 'Self-Managed (kubeadm)', 'Managed K8s (GKE / EKS / AKS)'],
        rows: [
          { aspect: 'Quản trị Control Plane & etcd', optionA: 'Tự cài HA, tự xoay chứng chỉ TLS, tự backup etcd.', optionB: 'Cloud Provider quản lý toàn bộ Control Plane SLA 99.95%.' },
          { aspect: 'Học tập & Kiểm soát sâu', optionA: 'Tuyệt vời để hiểu từng chi tiết nội bộ & thi CKA.', optionB: 'Nhanh nhất để chạy Production doanh nghiệp.' },
        ],
      },
    ],
  },

  {
    id: 7,
    slug: 'deploying-containers-to-kubernetes',
    partId: 'part-2',
    title: 'Deploying Containers to Kubernetes',
    subtitle: 'Pods, ReplicaSets, Deployments, Rolling Updates, DaemonSet, StatefulSet & Jobs',
    vietnameseTitle: 'Triển khai ứng dụng: Pod, Deployment, StatefulSet & DaemonSet',
    detailed: true,
    estimatedMinutes: 35,
    tags: ['Pod', 'Deployment', 'ReplicaSet', 'RollingUpdate', 'StatefulSet', 'DaemonSet', 'Job'],
    linkedLab: 'hpa-rolling-update',
    examEligible: true,
    overview:
      'Trong Kubernetes, bạn hầu như **không bao giờ tạo Pod trần** — bạn luôn bọc Pod trong một **Workload Controller** (`Deployment`, `StatefulSet`, `DaemonSet`, `Job/CronJob`) để có Self-healing, Scaling và Rolling Update không downtime.',
    beginnerAnalogy: {
      title: 'Hạt đậu trong vỏ (Pod) và Quản lý ca trực (Deployment)',
      story:
        'Container là hạt đậu, Pod là vỏ đậu bọc 1 (hoặc vài) hạt đậu sống chết cùng nhau. ReplicaSet là anh quản lý đếm quân số: hễ 1 Pod chết là tạo ngay Pod mới bù vào. Deployment là giám đốc điều hành nâng cấp dần từ phiên bản v1 sang v2 mà cửa hàng không phải đóng cửa giây nào!',
      mapping: [
        { realWorld: 'Vỏ đậu bọc 1–2 container gắn chặt', cloudConcept: 'Pod (đơn vị lập lịch nhỏ nhất, dùng chung IP & Volume)' },
        { realWorld: 'Quản lý giữ đúng 3 nhân viên trực', cloudConcept: 'ReplicaSet (duy trì đúng replicas mong muốn)' },
        { realWorld: 'Thay ca từng người sang đồng phục mới', cloudConcept: 'Deployment Rolling Update (Zero-downtime + Rollback)' },
      ],
    },
    keyConcepts: [
      { term: 'Pod & Sidecar Pattern', explanation: 'Pod là đơn vị triển khai nhỏ nhất. Thường chứa 1 container chính, hoặc thêm 1 **Sidecar container** (log collector, Envoy proxy) dùng chung localhost & volume.' },
      { term: 'Deployment & ReplicaSet', explanation: 'Deployment quản lý các phiên bản ReplicaSet giúp cập nhật cuốn chiếu (`RollingUpdate`) với `maxSurge`/`maxUnavailable` và cho phép `kubectl rollout undo` tức thì.' },
      { term: 'StatefulSet vs DaemonSet vs Job', explanation: '**StatefulSet** cho DB cần tên cố định (`db-0`, `db-1`) & ổ đĩa riêng; **DaemonSet** chạy đúng 1 Pod trên MỌI Node (logging/monitoring agent); **Job/CronJob** cho tác vụ chạy xong rồi kết thúc.' },
    ],
    steps: {
      step1: {
        summary: 'Cấu trúc phân cấp `Deployment → ReplicaSet → Pods` và cơ chế tự phục hồi.',
        visualId: 'k8s-pod-deployment',
        bullets: [
          'Pod là **bất tử? KHÔNG — Pod là hữu hạn (ephemeral)!** Pod hỏng không được sửa, mà bị xóa đi và Controller tạo một Pod mới với IP mới.',
          'Labels & Selectors (`app: web`) là sợi dây liên kết giữa Deployment, ReplicaSet, Pod và Service.',
        ],
      },
      step2: {
        summary: 'Viết file YAML Deployment hoàn chỉnh có chiến lược Rolling Update không downtime.',
        bullets: [
          'Áp dụng file YAML bằng `kubectl apply -f deployment.yaml`, theo dõi quá trình nâng cấp và tập rollback khi bản mới lỗi.',
        ],
        codeOrYaml: `apiVersion: apps/v1
kind: Deployment
metadata:
  name: api-server
spec:
  replicas: 3
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1        # Tối đa tạo thêm 1 Pod mới (tổng 4)
      maxUnavailable: 0  # Không cho phép thiếu Pod nào dưới 3 -> Zero downtime!
  selector:
    matchLabels:
      app: api-server
  template:
    metadata:
      labels:
        app: api-server
    spec:
      containers:
        - name: api
          image: ghcr.io/demo/api:v1.2.0
          ports:
            - containerPort: 8080`,
      },
      step3: {
        summary: 'Chọn đúng Workload Controller cho từng bài toán Cloud thực tế.',
        bullets: [
          '**Stateless Web/API:** Luôn dùng **`Deployment`**.',
          '**Database / Kafka / ZooKeeper:** Dùng **`StatefulSet`** (định danh mạng ổn định `mysql-0`, `mysql-1`, khởi động theo thứ tự và gắn `volumeClaimTemplates` riêng từng Pod).',
          '**Node Exporter / Fluent Bit / CNI Agent:** Dùng **`DaemonSet`** (tự mọc 1 Pod trên mọi Node mới thêm vào cụm).',
          '**Backup DB hàng đêm / Batch ETL:** Dùng **`CronJob`** / **`Job`**.',
        ],
      },
      step4: {
        summary: 'Các lệnh vận hành Deployment cần thuộc lòng.',
        bullets: [
          '`kubectl rollout status deploy/api-server` — theo dõi tiến độ cập nhật.',
          '`kubectl rollout undo deploy/api-server` — quay ngược về phiên bản ổn định trước đó chỉ trong 1 giây.',
        ],
      },
    },
    diagrams: [],
    tradeoffs: [
      {
        title: 'Deployment vs StatefulSet vs DaemonSet',
        columns: ['Controller', 'Đặc điểm định danh & Lưu trữ', 'Trường hợp sử dụng chuẩn'],
        rows: [
          { aspect: 'Deployment', optionA: 'Tên Pod ngẫu nhiên, các Pod hoàn toàn hoán đổi nhau.', optionB: 'Stateless Web, REST API, Microservices.' },
          { aspect: 'StatefulSet', optionA: 'Tên tuần tự (app-0, app-1), mỗi Pod có PVC ổ đĩa riêng.', optionB: 'PostgreSQL, Redis Cluster, Kafka, Elasticsearch.' },
          { aspect: 'DaemonSet', optionA: 'Chạy đúng 1 bản sao trên mỗi Worker Node.', optionB: 'Log collector (Fluentd), Monitoring (Prometheus Node Exporter).' },
        ],
      },
    ],
  },

  {
    id: 8,
    slug: 'overlay-networks',
    partId: 'part-2',
    title: 'Overlay Networks',
    subtitle: 'Kubernetes Flat Network Model, CNI (Calico/Cilium/Flannel), VXLAN/BGP & NetworkPolicy',
    vietnameseTitle: 'Mạng liên Node (Overlay Networks), CNI & NetworkPolicy',
    detailed: false,
    estimatedMinutes: 25,
    tags: ['CNI', 'Overlay Network', 'VXLAN', 'BGP', 'Calico', 'Cilium', 'NetworkPolicy'],
    linkedLab: 'service-ingress-router',
    examEligible: true,
    overview:
      'Kubernetes yêu cầu một mạng phẳng: mọi Pod trên Node A đều phải gọi thẳng tới IP của mọi Pod trên Node B mà **không cần NAT**. CNI Plugin giải quyết bài toán này qua Overlay (VXLAN/Geneve) hoặc Routing thuần (BGP/eBPF).',
    beginnerAnalogy: {
      title: 'Đường hầm cao tốc nối thẳng các đảo (VXLAN Tunnel)',
      story:
        'Node 1 và Node 2 giống hai hòn đảo. CNI bọc gói tin của Pod vào một chiếc xe tải (VXLAN encapsulation) chạy qua cầu nối giữa 2 đảo, đến đảo bên kia mở thùng lấy gói tin giao thẳng vào cửa Pod B — hai Pod tưởng như mình đang ngồi ngay cạnh nhau!',
      mapping: [
        { realWorld: 'Đóng gói xe con vào xe tải qua biển', cloudConcept: 'VXLAN / IP-in-IP Overlay Encapsulation' },
        { realWorld: 'Tường lửa kiểm soát ai được nói chuyện với ai', cloudConcept: 'Kubernetes NetworkPolicy (Zero-Trust L3/L4)' },
        { realWorld: 'Cảnh sát giao thông tăng tốc ở tầng Kernel', cloudConcept: 'Cilium eBPF (nhanh hơn iptables truyền thống)' },
      ],
    },
    keyConcepts: [
      { term: 'Kubernetes Networking Model (3 Luật)', explanation: '1) Mọi Pod có IP riêng duy nhất toàn cụm; 2) Mọi Pod gọi được mọi Pod khác không qua NAT; 3) Agent trên Node gọi được mọi Pod trên Node đó.' },
      { term: 'CNI Plugins (Flannel, Calico, Cilium)', explanation: 'Flannel đơn giản (VXLAN); Calico mạnh về BGP & NetworkPolicy; Cilium dùng **eBPF** cho hiệu năng siêu cao và observability tầng L7.' },
      { term: 'NetworkPolicy', explanation: 'Mặc định trong Kubernetes mọi Pod đều gọi được nhau (Allow All). Tạo `NetworkPolicy` để khóa mặc định (Default Deny) và chỉ mở đúng luồng cần thiết (vd: chỉ `api` mới được gọi cổng `5432` của `db`).' },
    ],
    steps: {
      step1: {
        summary: 'Mỗi Worker Node được cấp một dải subnet riêng (PodCIDR, vd Node 1: `10.244.1.0/24`, Node 2: `10.244.2.0/24`) để tránh trùng IP toàn cụm.',
        bullets: [
          'Giao tiếp cùng Node: đi qua `veth` + Bridge nội bộ.',
          'Giao tiếp khác Node: CNI đóng gói VXLAN (UDP port 8472) hoặc quảng bá tuyến BGP trực tiếp qua mạng vật lý.',
        ],
      },
      step2: {
        summary: 'Áp dụng `NetworkPolicy` khóa chặt Database chỉ cho phép Backend API truy cập cổng 5432.',
        bullets: [
          'Lưu ý: `NetworkPolicy` chỉ có hiệu lực nếu cụm cài CNI hỗ trợ (Calico, Cilium) — Flannel cơ bản sẽ bỏ qua NetworkPolicy!',
        ],
        codeOrYaml: `apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: db-allow-only-api
spec:
  podSelector:
    matchLabels:
      role: database
  policyTypes: ["Ingress"]
  ingress:
    - from:
        - podSelector:
            matchLabels:
              app: api-server
      ports:
        - protocol: TCP
          port: 5432`,
      },
      step3: {
        summary: 'Đánh đổi giữa Overlay (VXLAN) và Underlay Routing (BGP / VPC Native CNI).',
        bullets: [
          '**VXLAN Overlay:** Chạy được trên mọi hạ tầng mạng nhưng tốn thêm overhead CPU đóng gói/giải nén và giảm MTU (~50 bytes).',
          '**BGP / AWS VPC CNI / Cilium eBPF:** Không cần đóng gói VXLAN → đạt tốc độ tiệm cận mạng vật lý (line-rate).',
        ],
      },
      step4: {
        summary: 'Thực hành bảo mật mạng cụm (Zero Trust).',
        bullets: [
          'Luôn tạo một `default-deny-ingress` NetworkPolicy ở mỗi Namespace Production rồi mới mở whitelist từng dịch vụ.',
        ],
      },
    },
    diagrams: [
      {
        id: 'k8s-cni-overlay',
        title: 'Luồng gói tin Pod-to-Pod xuyên Node qua CNI Overlay (VXLAN)',
        mermaid: `flowchart LR
    PA["Pod A (10.244.1.5)"] --> V1["vethA → cni0 (Node 1)"]
    V1 --> TUN1["CNI VXLAN Encap"]
    TUN1 -->|"Host Network (UDP 8472)"| TUN2["CNI VXLAN Decap"]
    TUN2 --> V2["cni0 → vethB (Node 2)"] --> PB["Pod B (10.244.2.9)"]`,
      },
    ],
    tradeoffs: [
      {
        title: 'VXLAN Overlay (Flannel) vs BGP / eBPF (Calico / Cilium)',
        columns: ['Tiêu chí', 'VXLAN Overlay', 'BGP / Cilium eBPF'],
        rows: [
          { aspect: 'Độ dễ thiết lập', optionA: 'Cực dễ, chạy được trên mọi hạ tầng L3.', optionB: 'Yêu cầu cấu hình mạng/kernel Linux mới hơn.' },
          { aspect: 'Hiệu năng & NetworkPolicy', optionA: 'Có overhead đóng gói, Flannel không có NetworkPolicy.', optionB: 'Hiệu năng cực cao, hỗ trợ đầy đủ Zero-Trust Policy.' },
        ],
      },
    ],
  },

  {
    id: 9,
    slug: 'service-and-ingress-networks',
    partId: 'part-2',
    title: 'Service and Ingress Networks',
    subtitle: 'ClusterIP, NodePort, LoadBalancer, CoreDNS, kube-proxy & Ingress Routing',
    vietnameseTitle: 'Service Discovery, Cân bằng tải & Ingress Controller',
    detailed: true,
    estimatedMinutes: 30,
    tags: ['Service', 'ClusterIP', 'NodePort', 'LoadBalancer', 'Ingress', 'CoreDNS', 'kube-proxy'],
    linkedLab: 'service-ingress-router',
    examEligible: true,
    overview:
      'IP của Pod thay đổi liên tục mỗi khi Pod chết hoặc scale. **Service** cung cấp một địa chỉ IP ảo ổn định (VIP) + tên miền CoreDNS + cân bằng tải tự động tới các Pod khỏe; còn **Ingress** đứng ở cửa ngõ HTTP/HTTPS để định tuyến theo tên miền và đường dẫn (`/api`, `/web`).',
    beginnerAnalogy: {
      title: 'Số tổng đài công ty (Service) và Sảnh lễ tân tòa nhà (Ingress)',
      story:
        'Nhân viên (Pod) có thể đổi bàn làm việc hoặc nghỉ phép liên tục, nhưng khách chỉ cần gọi duy nhất 1 số tổng đài cố định (`api-svc`) — tổng đài tự nối máy tới nhân viên đang trực (Readiness OK). Ở tầng trệt, lễ tân (Ingress) nhìn yêu cầu: hỏi `/api` dẫn lên tầng 3, hỏi `/shop` dẫn lên tầng 5, và lo luôn chứng chỉ SSL/TLS.',
      mapping: [
        { realWorld: 'Số máy nhánh nội bộ cố định', cloudConcept: 'ClusterIP Service + CoreDNS (api-svc.default.svc)' },
        { realWorld: 'Sảnh lễ tân phân luồng theo đường dẫn', cloudConcept: 'Ingress Controller (NGINX / Traefik / Gateway API)' },
        { realWorld: 'Bảng tên nhân viên đang có mặt trực', cloudConcept: 'EndpointSlices (tự xóa Pod khi Readiness Probe fail!)' },
      ],
    },
    keyConcepts: [
      { term: 'ClusterIP (Mặc định)', explanation: 'Chỉ truy cập được bên trong cụm qua Virtual IP & tên DNS nội bộ — dùng cho giao tiếp giữa các Microservice.' },
      { term: 'NodePort & LoadBalancer', explanation: '**NodePort** mở 1 cổng tĩnh (`30000–32767`) trên mọi Node; **LoadBalancer** tự động cấp 1 Cloud LB (AWS ALB/NLB, GCP LB) có Public IP.' },
      { term: 'Ingress & Gateway API', explanation: 'Gom hàng chục dịch vụ HTTP/HTTPS sau **duy nhất 1 LoadBalancer** (tiết kiệm chi phí Cloud), hỗ trợ TLS Termination và định tuyến Host/Path.' },
    ],
    steps: {
      step1: {
        summary: 'Quan sát trực quan đường đi của request từ User → Ingress → Service (ClusterIP) → các Pods khỏe.',
        visualId: 'k8s-service-ingress',
        bullets: [
          '**kube-proxy** (dùng `iptables`/`IPVS` hoặc Cilium eBPF) theo dõi `EndpointSlices` trên API Server để cập nhật luật cân bằng tải ngay lập tức khi Pod thêm/bớt.',
          '**Headless Service (`clusterIP: None`):** Không tạo VIP mà trả thẳng danh sách IP của từng Pod qua DNS — cực kỳ cần thiết cho **StatefulSet** (Cassandra, Kafka, Postgres).',
        ],
      },
      step2: {
        summary: 'Khai báo cặp `Service (ClusterIP)` + `Ingress` định tuyến `/api` và `/web` trên cùng 1 tên miền.',
        bullets: [
          'Thay vì mua 10 Cloud LoadBalancer tốn kém cho 10 microservice, chỉ cần 1 Ingress Controller chia đường dẫn bằng YAML.',
        ],
        codeOrYaml: `apiVersion: v1
kind: Service
metadata:
  name: api-svc
spec:
  type: ClusterIP
  selector:
    app: api-server
  ports:
    - port: 80
      targetPort: 8080
---
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: main-ingress
spec:
  ingressClassName: nginx
  rules:
    - host: app.example.com
      http:
        paths:
          - path: /api
            pathType: Prefix
            backend:
              service:
                name: api-svc
                port:
                  number: 80`,
      },
      step3: {
        summary: 'Debug lỗi Service không có traffic (lỗi kinh điển nhất khi học K8s!).',
        bullets: [
          'Chạy **`kubectl get endpoints api-svc`**: nếu danh sách `<none>` trống trơn → 99% là **`selector` của Service không khớp với `labels` của Pod**, hoặc **Readiness Probe đang Fail**!',
          'Kiểm tra `port` (cổng Service mở) vs `targetPort` (cổng thật mà container đang lắng nghe).',
        ],
      },
      step4: {
        summary: 'Xu hướng hiện đại: **Kubernetes Gateway API**.',
        bullets: [
          'Gateway API là thế hệ kế nhiệm chính thức của Ingress, hỗ trợ tách biệt vai trò Infra Admin (`Gateway`) và App Developer (`HTTPRoute`), hỗ trợ sẵn Canary traffic splitting (90% v1 / 10% v2).',
        ],
      },
    },
    diagrams: [
      {
        id: 'k8s-ch09-ingress-service',
        title: 'Luồng traffic từ Internet qua Cloud LB → Ingress (L7) → Service (L4) → Pods',
        caption: 'Ingress bóc TLS và định tuyến theo path HTTP; Service cân bằng tải L4 qua EndpointSlices của các Pod Ready.',
        mermaid: `flowchart LR
    Client["Client HTTPS"] --> LB["Cloud LoadBalancer"]
    LB --> Ing["Ingress Controller<br/>TLS + Host/Path Rules"]
    Ing -->|"/api/*"| SvcApi["Service: api-svc<br/>(ClusterIP)"]
    Ing -->|"/web/*"| SvcWeb["Service: web-svc<br/>(ClusterIP)"]
    SvcApi --> EpA["EndpointSlices<br/>API Pods (Ready)"]
    SvcWeb --> EpW["EndpointSlices<br/>Web Pods (Ready)"]`,
      },
    ],
    tradeoffs: [
      {
        title: 'ClusterIP vs NodePort vs LoadBalancer vs Ingress',
        columns: ['Loại', 'Phạm vi truy cập', 'Chi phí & Ứng dụng'],
        rows: [
          { aspect: 'ClusterIP', optionA: 'Nội bộ cụm (Internal only).', optionB: 'Miễn phí — chuẩn cho Backend / DB.' },
          { aspect: 'NodePort', optionA: 'Ngoài cụm qua <NodeIP>:<30000-32767>.', optionB: 'Miễn phí — dùng cho Dev/Test.' },
          { aspect: 'LoadBalancer', optionA: 'Public IP trực tiếp tầng L4 (TCP/UDP).', optionB: 'Tốn phí mỗi LB — dùng cho TCP thuần hoặc đứng trước Ingress.' },
          { aspect: 'Ingress', optionA: 'Public HTTP/HTTPS tầng L7 (Host/Path/TLS).', optionB: 'Tiết kiệm nhất — 1 LB phục vụ hàng trăm Web/API.' },
        ],
      },
    ],
  },

  {
    id: 10,
    slug: 'when-things-go-wrong',
    partId: 'part-2',
    title: 'When Things Go Wrong',
    subtitle: 'Debugging Pending, ImagePullBackOff, CrashLoopBackOff, OOMKilled & Ephemeral Containers',
    vietnameseTitle: 'Cẩm nang Debug sự cố Kubernetes thực chiến',
    detailed: true,
    estimatedMinutes: 30,
    tags: ['Troubleshooting', 'Pending', 'ImagePullBackOff', 'CrashLoopBackOff', 'OOMKilled', 'kubectl'],
    linkedLab: 'kubectl-debugger',
    examEligible: true,
    overview:
      'Kỹ năng phân biệt kỹ sư Cloud Senior với người mới nằm ở tốc độ chẩn đoán khi Pod không lên `Running 1/1`. Học đúng sơ đồ cây chẩn đoán 4 tầng của Alan Hohn để tìm ra nguyên nhân gốc chỉ trong 60 giây.',
    beginnerAnalogy: {
      title: 'Quy trình khám bệnh 4 bước ở phòng cấp cứu',
      story:
        'Bệnh nhân (Pod) gặp sự cố: (1) Có giường bệnh chưa? (`Pending` = thiếu CPU/RAM/Taint); (2) Có thuốc chưa? (`ImagePullBackOff` = sai tên image/thiếu secret); (3) Uống thuốc xong có ngất không? (`CrashLoopBackOff` / `OOMKilled`); (4) Khỏe rồi nhưng đã mở cửa đón khách chưa? (`0/1 Ready` = Readiness Probe fail).',
      mapping: [
        { realWorld: 'Chưa xếp được giường', cloudConcept: 'Pending (Scheduler không tìm thấy Node đủ tài nguyên)' },
        { realWorld: 'Không mua được thuốc', cloudConcept: 'ImagePullBackOff / ErrImagePull (Sai tag hoặc thiếu imagePullSecrets)' },
        { realWorld: 'Khởi động là ngất lặp lại', cloudConcept: 'CrashLoopBackOff (Xem `kubectl logs --previous` & Exit Code)' },
      ],
    },
    keyConcepts: [
      { term: 'kubectl describe pod <name>', explanation: 'Lệnh quan trọng #1 cho lỗi **Pending**, **ImagePullBackOff** và **Probe Fail** — luôn đọc phần `Events:` ở dưới cùng!' },
      { term: 'kubectl logs <pod> --previous', explanation: 'Lệnh quan trọng #1 cho lỗi **CrashLoopBackOff** — xem dòng log cuối cùng của lần chạy VỪA BỊ SẬP trước đó.' },
      { term: 'Exit Code 137 vs Exit Code 1', explanation: '`Exit 137` = bị OOMKilled (hết RAM) hoặc SIGKILL; `Exit 1` = lỗi ứng dụng (thiếu biến môi trường, sai cú pháp, không nối được DB).' },
    ],
    steps: {
      step1: {
        summary: 'Sơ đồ cây chẩn đoán 4 trạng thái lỗi kinh điển trong Kubernetes.',
        visualId: 'k8s-troubleshooting-tree',
        bullets: [
          '**`Pending`:** Chưa vào Node nào → kiểm tra `Events` trong `kubectl describe pod` (thường do `Insufficient cpu/memory`, thiếu PVC hoặc Taint/Affinity).',
          '**`ImagePullBackOff`:** Đã vào Node nhưng tải image thất bại → kiểm tra sai chính tả tag image hoặc thiếu `imagePullSecrets` cho Private Registry.',
          '**`CrashLoopBackOff`:** Container bật lên rồi sập liên tục → kiểm tra `Exit Code` (137 = OOMKilled) và `kubectl logs --previous`.',
          '**`Running 0/1`:** Container sống nhưng không nhận traffic → kiểm tra **Readiness Probe** (sai đường dẫn `/healthz` hoặc sai cổng!).',
        ],
      },
      step2: {
        summary: 'Bộ 5 lệnh `kubectl` "thần thánh" giải quyết 90% sự cố Production & bài thi CKA.',
        bullets: [
          'Luyện nhuần nhuyễn thứ tự: `get pods` → `describe` → `logs --previous` → `get events --sort-by` → `debug` (Ephemeral Container cho ảnh Distroless không có bash!).',
        ],
        codeOrYaml: `# 1. Xem trạng thái tổng quan & số lần restart
kubectl get pods -o wide

# 2. Đọc Events & Last State (Exit Code / OOMKilled)
kubectl describe pod api-server-7d9f8b

# 3. Đọc log của container VỪA BỊ CRASH trước đó
kubectl logs api-server-7d9f8b --previous

# 4. Xem toàn bộ sự kiện mới nhất của Namespace theo thời gian
kubectl get events --sort-by='.lastTimestamp'

# 5. Gắn container debug (busybox/netshoot) vào Pod Distroless không có shell!
kubectl debug -it api-server-7d9f8b --image=nicolaka/netshoot --target=api`,
      },
      step3: {
        summary: 'Thử tay sửa ngay 4 sự cố thật trong **Lab 04 (`kubectl` Debugger)**!',
        bullets: [
          'Chuyển sang tab **Phòng Lab tương tác** ở trên để đọc log thật và sửa lỗi cho từng tình huống `Pending`, `ImagePullBackOff`, `CrashLoopBackOff` và `OOMKilled`.',
        ],
      },
      step4: {
        summary: 'Nguyên tắc vàng khi xử lý sự cố Production.',
        bullets: [
          'Không vội `kubectl delete pod` xóa dấu vết trước khi kịp lưu `kubectl describe` và `kubectl logs --previous`!',
        ],
      },
    },
    diagrams: [],
    tradeoffs: [
      {
        title: 'kubectl exec vs kubectl debug (Ephemeral Containers)',
        columns: ['Tiêu chí', 'kubectl exec -it', 'kubectl debug --image=...'],
        rows: [
          { aspect: 'Hoạt động trên Distroless Image', optionA: 'Thất bại (Distroless không có /bin/sh hay curl).', optionB: 'Hoạt động tốt (tiêm container công cụ tạm vào cùng namespace).' },
          { aspect: 'An toàn Production', optionA: 'Dễ vô tình sửa file trong container đang chạy.', optionB: 'Sạch sẽ, không cần nhét công cụ debug vào Production Image.' },
        ],
      },
    ],
  },

  {
    id: 11,
    slug: 'control-plane-and-access-control',
    partId: 'part-2',
    title: 'Control Plane and Access Control',
    subtitle: 'API Server Request Lifecycle, AuthN, RBAC (Role/ClusterRole/Bindings) & Admission',
    vietnameseTitle: 'Bảo mật API Server, Xác thực (AuthN) & Phân quyền RBAC',
    detailed: false,
    estimatedMinutes: 30,
    tags: ['RBAC', 'ServiceAccount', 'API Server', 'Admission Controller', 'Security'],
    examEligible: true,
    overview:
      'Mọi thao tác trên cụm Kubernetes đều là một HTTP REST request gửi tới `kube-apiserver` và phải đi qua 3 trạm kiểm soát nghiêm ngặt: **Authentication (Bạn là ai?) → Authorization / RBAC (Bạn được làm gì?) → Admission Control (YAML của bạn có hợp chuẩn không?)**.',
    beginnerAnalogy: {
      title: '3 cửa kiểm tra an ninh tại sân bay',
      story:
        'Bước 1 xuất trình Hộ chiếu (`Authentication` — chứng chỉ X.509/OIDC/ServiceAccount token); Bước 2 kiểm tra Vé xem bạn được vào phòng VIP hay chỉ hạng phổ thông (`RBAC Authorization`); Bước 3 soi hành lý xem có mang đồ cấm không (`Admission Controller` — chặn pod chạy root!).',
      mapping: [
        { realWorld: 'Xuất trình hộ chiếu / thẻ nhân viên', cloudConcept: 'Authentication (X.509 Cert, OIDC, ServiceAccount JWT)' },
        { realWorld: 'Quyền mở từng cánh cửa phòng ban', cloudConcept: 'RBAC: Subject + RoleBinding + Role' },
        { realWorld: 'Máy soi hành lý tự động chặn đồ cấm', cloudConcept: 'Validating / Mutating Admission Controllers (OPA/Kyverno)' },
      ],
    },
    keyConcepts: [
      { term: 'Role vs ClusterRole', explanation: '**Role** cấp quyền trong phạm vi **1 Namespace**; **ClusterRole** cấp quyền toàn cụm hoặc cho tài nguyên cấp cụm (Nodes, PersistentVolumes).' },
      { term: 'ServiceAccount (SA)', explanation: 'Danh tính dành cho các **Pod/Ứng dụng** khi gọi Kubernetes API (khác với User dành cho con người). Luôn cấp SA riêng với quyền tối thiểu (Least Privilege)!' },
      { term: 'kubectl auth can-i', explanation: 'Lệnh kiểm tra nhanh xem một User hoặc ServiceAccount có quyền thực hiện 1 hành động cụ thể hay không.' },
    ],
    steps: {
      step1: {
        summary: 'Chuỗi 3 trạm kiểm soát của `kube-apiserver` và mô hình liên kết RBAC.',
        visualId: 'k8s-rbac-flow',
        bullets: [
          'RBAC trong Kubernetes là **Additive Only** (mặc định từ chối tất cả — không có luật Deny, chỉ cấp thêm quyền Allow).',
          'Một **ClusterRole** (ví dụ `view` chỉ đọc) có thể được gắn bằng một **RoleBinding** để giới hạn chỉ đọc trong đúng 1 Namespace `dev`!',
        ],
      },
      step2: {
        summary: 'Tạo Role chỉ đọc Pod trong namespace `prod` và kiểm tra quyền bằng `kubectl auth can-i`.',
        bullets: [
          'Luôn kiểm thử lại quyền bằng `--as=system:serviceaccount:...` để đảm bảo không lỡ tay cấp `cluster-admin`.',
        ],
        codeOrYaml: `apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  namespace: prod
  name: pod-reader
rules:
  - apiGroups: [""]
    resources: ["pods", "pods/log"]
    verbs: ["get", "list", "watch"]
---
# Kiểm tra quyền thực tế của ServiceAccount:
kubectl auth can-i get pods -n prod --as=system:serviceaccount:prod:monitor-sa     # yes
kubectl auth can-i delete pods -n prod --as=system:serviceaccount:prod:monitor-sa  # no`,
      },
      step3: {
        summary: 'Admission Controllers: lớp khiên cuối cùng trước khi ghi xuống `etcd`.',
        bullets: [
          '**Mutating Admission:** Tự động chỉnh sửa YAML (vd: tự tiêm Istio sidecar proxy hoặc gắn default ServiceAccount).',
          '**Validating Admission (OPA Gatekeeper / Kyverno / Pod Security Admission):** Từ chối thẳng tay các Pod cố tình đặt `privileged: true` hoặc thiếu `resources.limits`.',
        ],
      },
      step4: {
        summary: 'Nguyên tắc bảo mật RBAC Production.',
        bullets: [
          'Đặt `automountServiceAccountToken: false` cho mọi Pod không cần gọi Kubernetes API.',
        ],
      },
    },
    diagrams: [],
    tradeoffs: [
      {
        title: 'Role + RoleBinding vs ClusterRole + ClusterRoleBinding',
        columns: ['Phạm vi', 'Role + RoleBinding', 'ClusterRole + ClusterRoleBinding'],
        rows: [
          { aspect: 'Tầm ảnh hưởng', optionA: 'Chỉ gói gọn trong 1 Namespace duy nhất.', optionB: 'Áp dụng trên TOÀN BỘ cụm và tài nguyên cấp cụm (Nodes).' },
          { aspect: 'Mức độ an toàn', optionA: 'Cao — tuân thủ nguyên tắc quyền tối thiểu.', optionB: 'Rủi ro cao nếu cấp rộng; chỉ dùng cho admin/controllers.' },
        ],
      },
    ],
  },
];
