import { Chapter } from '../../types';

export const PART1_CHAPTERS: Chapter[] = [
  {
    id: 1,
    slug: 'why-containers-matter',
    partId: 'part-1',
    title: 'Why Containers Matter',
    subtitle: 'Modern Application Architecture, Containers vs VMs, OCI & Kubernetes Intro',
    vietnameseTitle: 'Tại sao Container thay đổi toàn bộ thế giới Cloud',
    detailed: true,
    estimatedMinutes: 25,
    tags: ['Containers', 'VM vs Container', 'Microservices', 'Cloud Native', 'Docker'],
    linkedLab: 'container-isolation',
    examEligible: false,
    overview:
      'Hiểu vì sao ứng dụng hiện đại chuyển từ máy ảo (VM) nặng nề sang Container nhẹ nhàng: chia sẻ chung Linux Kernel, khởi động trong tích tắc và đóng gói mọi thư viện phụ thuộc thành 1 đơn vị chạy thống nhất từ laptop đến Cloud.',
    beginnerAnalogy: {
      title: 'Tàu chở Container tiêu chuẩn hóa so với Chở hàng rời từng kiện',
      story:
        'Trước khi có thùng container thép chuẩn hóa, bốc dỡ gạo, xe hơi và quần áo lên tàu tốn hàng tuần vì mỗi loại có kích cỡ khác nhau. Container phần mềm đóng gói cả code lẫn thư viện vào cùng 1 chiếc hộp chuẩn: máy nào có Linux Kernel (cần cẩu chuẩn) đều chạy y hệt nhau, hết câu "trên máy em chạy bình thường"!',
      mapping: [
        { realWorld: 'Thùng container tiêu chuẩn quốc tế', cloudConcept: 'OCI Container Image (Code + Runtime + Libs)' },
        { realWorld: 'Xây riêng từng căn nhà có đường điện/nước riêng', cloudConcept: 'Virtual Machine (Mỗi VM mang 1 Guest OS nặng hàng GB)' },
        { realWorld: 'Chung cư dùng chung hạ tầng điện nước lõi', cloudConcept: 'Containers dùng chung 1 Linux Host Kernel (MB, khởi động < 1s)' },
      ],
    },
    keyConcepts: [
      {
        term: 'Container không phải là "máy ảo mini"',
        explanation:
          'Container thực chất chỉ là một tiến trình Linux bình thường được cách ly bằng Linux Namespaces và giới hạn tài nguyên bằng cgroups — dùng chung nhân (kernel) với máy chủ host.',
      },
      {
        term: 'Immutable Infrastructure',
        explanation:
          'Không SSH vào server sửa cấu hình tay. Mọi thay đổi đều build thành Container Image mới và triển khai thay thế sạch sẽ.',
      },
      {
        term: 'Container Orchestration (Kubernetes)',
        explanation:
          'Khi có hàng trăm container chạy trên hàng chục máy chủ, cần Kubernetes để tự lập lịch (scheduling), tự phục hồi (self-healing) và cân bằng tải.',
      },
    ],
    steps: {
      step1: {
        summary:
          'So sánh kiến trúc Máy ảo (VM) và Container để hiểu tại sao Container tiết kiệm RAM, khởi động tính bằng mili-giây và đóng mật độ cao gấp nhiều lần.',
        visualId: 'k8s-vm-vs-container',
        bullets: [
          '**Virtual Machine:** Cần Hypervisor ảo hóa phần cứng và chạy nguyên một Guest OS (Ubuntu/Windows) cho từng ứng dụng → tốn hàng GB RAM và mất 30–60 giây để boot.',
          '**Container:** Bỏ qua Guest OS, dùng chung nhân Linux Host Kernel qua giao diện Container Runtime (`containerd`/`runc`) → chỉ tốn vài chục MB và khởi động < 1 giây.',
          '**Sự đánh đổi bảo mật:** Vì dùng chung Kernel, nếu có lỗ hổng Kernel thì mức cô lập của Container thấp hơn VM (nên các nền tảng Cloud thường chạy Kubernetes Nodes trên các VM!).',
        ],
      },
      step2: {
        summary:
          'Chạy container đầu tiên và làm quen vòng đời từ Image → Container chạy thực tế.',
        bullets: [
          'Kéo một image chuẩn và chạy ứng dụng web chỉ bằng 1 dòng lệnh thống nhất trên mọi máy.',
          'Mọi thư viện hệ thống (`libc`, `python`, `nginx`) đã đóng gói sẵn bên trong image nên không xung đột giữa các ứng dụng trên cùng 1 máy.',
        ],
        codeOrYaml: `# Chạy 1 web server Nginx bên trong container & ánh xạ cổng 8080 -> 80
docker run -d --name web-demo -p 8080:80 nginx:alpine

# Kiểm tra tiến trình container đang chạy
docker ps

# Xem log realtime và dừng gọn gàng
docker logs -f web-demo
docker rm -f web-demo`,
      },
      step3: {
        summary:
          'Vì sao chỉ dùng Docker đơn lẻ là chưa đủ khi lên Production Cloud?',
        bullets: [
          '**Single Host Limit:** `docker run` chỉ quản lý container trên 1 máy chủ; nếu máy đó cháy nguồn thì ứng dụng sập hoàn toàn.',
          '**Rolling Update & Health:** Ai sẽ tự khởi động lại container bị treo, tự tăng thêm bản sao khi traffic tăng, và phân phối traffic đều giữa các máy? Đó chính là lý do **Kubernetes** ra đời.',
        ],
        callouts: [
          {
            type: 'tip',
            title: 'Cách tiếp cận độc đáo của cuốn "The Book of Kubernetes"',
            content:
              'Alan Hohn dạy bạn tự tay tạo container bằng các lệnh Linux gốc (`unshare`, `cgroups`, `ip netns`) ở Phần I trước khi dùng Kubernetes ở Phần II — nhờ vậy bạn hiểu bản chất thay vì chỉ thuộc lòng YAML!',
          },
        ],
      },
      step4: {
        summary: 'Checklist nắm vững sau Chương 1 trước khi xuống sâu Linux Kernel.',
        bullets: [
          'Phân biệt rõ **Container Image** (khuôn mẫu bất biến trên đĩa) vs **Container** (tiến trình đang chạy trong RAM).',
          'Nhớ nguyên lý: **1 Container = 1 Tiến trình chính (PID 1)** để dễ scale, logging và tự phục hồi.',
        ],
      },
    },
    diagrams: [
      {
        id: 'k8s-ch01-runtime',
        title: 'Luồng từ Container Image đến tiến trình chạy trên Linux Host Kernel',
        caption: 'Container Runtime (containerd + runc) dùng Namespaces và cgroups tạo tiến trình cô lập ngay trên Host Kernel.',
        mermaid: `flowchart LR
    Reg["OCI Registry<br/>(nginx:alpine)"] --> Pull["containerd<br/>Pull & Unpack Layers"]
    Pull --> Runc["runc (OCI Runtime)<br/>clone() + Namespaces + cgroups"]
    Runc --> Proc["Container Process (PID 1)<br/>Shared Host Linux Kernel"]`,
      },
    ],
    tradeoffs: [
      {
        title: 'So sánh Virtual Machines (VMs) vs Containers',
        columns: ['Tiêu chí', 'Virtual Machines (VMs)', 'Containers (OCI)'],
        rows: [
          { aspect: 'Mức độ cách ly', optionA: 'Rất cao (nhân OS riêng qua Hypervisor).', optionB: 'Mức tiến trình Linux (dùng chung Host Kernel).' },
          { aspect: 'Thời gian khởi động', optionA: 'Chậm (30 giây – vài phút).', optionB: 'Siêu nhanh (< 1 giây).' },
          { aspect: 'Dung lượng & RAM', optionA: 'Nặng (hàng GB cho mỗi Guest OS).', optionB: 'Nhẹ (vài chục MB, chia sẻ các layer giống nhau).' },
          { aspect: 'Thực tế trên Cloud', optionA: 'Dùng làm Worker Node hạ tầng an toàn.', optionB: 'Chạy ứng dụng Microservices bên trên các VM Node.' },
        ],
      },
    ],
  },

  {
    id: 2,
    slug: 'process-isolation',
    partId: 'part-1',
    title: 'Process Isolation',
    subtitle: 'Linux Namespaces (PID, MNT, UTS, IPC, USER), containerd & runc',
    vietnameseTitle: 'Cách ly tiến trình bằng Linux Namespaces',
    detailed: true,
    estimatedMinutes: 30,
    tags: ['Namespaces', 'unshare', 'PID 1', 'containerd', 'runc', 'Isolation'],
    linkedLab: 'container-isolation',
    examEligible: false,
    overview:
      'Bóc tách "phép thuật" của Container: Linux Namespaces tạo ra ảo giác mỗi tiến trình đang sở hữu riêng một máy chủ Linux (có PID 1 riêng, hostname riêng, cây thư mục riêng và bảng mạng riêng).',
    beginnerAnalogy: {
      title: 'Các phòng cách âm có kính một chiều trong cùng 1 tòa nhà',
      story:
        'Tất cả nhân viên đều làm việc trong cùng 1 tòa nhà (Host Linux), nhưng khi bước vào phòng cách âm (Namespace), mỗi người chỉ thấy bảng số thứ tự của riêng phòng mình (PID 1), tên phòng riêng (UTS) và không thể nhìn trộm màn hình phòng bên cạnh.',
      mapping: [
        { realWorld: 'Đánh số lại từ 1 trong từng phòng', cloudConcept: 'PID Namespace (Container luôn thấy app là PID 1)' },
        { realWorld: 'Biển tên phòng riêng biệt', cloudConcept: 'UTS Namespace (Hostname & Domain Name riêng)' },
        { realWorld: 'Tủ hồ sơ riêng không dùng chung', cloudConcept: 'Mount (MNT) Namespace (Root filesystem riêng)' },
      ],
    },
    keyConcepts: [
      { term: 'PID Namespace', explanation: 'Cách ly cây tiến trình; tiến trình đầu tiên trong container có PID = 1, nhưng trên Host Linux nó vẫn là một PID bình thường (vd PID 24891).' },
      { term: 'UTS, IPC, MNT, NET, USER Namespaces', explanation: 'Các loại namespace khác nhau lần lượt cách ly: Hostname (UTS), bộ nhớ chia sẻ (IPC), điểm gắn đĩa (MNT), card mạng (NET) và ánh xạ UID root (USER).' },
      { term: 'containerd & runc (CRI Stack)', explanation: 'High-level runtime (`containerd`) quản lý tải image và vòng đời; Low-level OCI runtime (`runc`) trực tiếp gọi syscall Linux (`clone`/`unshare`) để dựng container.' },
    ],
    steps: {
      step1: {
        summary: '6 Linux Namespaces cốt lõi tạo nên "chiếc hộp" cách ly cho container.',
        visualId: 'k8s-linux-namespaces',
        bullets: [
          '**PID:** Ẩn toàn bộ tiến trình của máy Host; nếu PID 1 trong container chết thì toàn bộ container dừng ngay lập tức.',
          '**MNT (Mount):** Cho phép container có hệ thống thư mục `/` riêng mà không thấy đĩa của Host.',
          '**NET & UTS:** Cấp card mạng, bảng định tuyến, cổng TCP và hostname hoàn toàn tách biệt.',
          '**USER:** Cho phép tiến trình là `root` (UID 0) bên trong container nhưng chỉ là user thường (vd UID 100000) ngoài Host (rootless containers).',
        ],
      },
      step2: {
        summary: 'Tự tạo một "container trần" không cần Docker bằng lệnh Linux `unshare` (đúng như Chương 2 trong sách!).',
        bullets: [
          'Dùng `unshare --pid --fork --mount-proc` để mở một shell hoàn toàn bị tách khỏi bảng tiến trình của Host.',
          'Bên trong shell đó, gõ `ps aux` bạn sẽ chỉ thấy đúng 2 dòng: `bash` (PID 1) và `ps` (PID 2)!',
        ],
        codeOrYaml: `# Tự tạo PID + UTS + Mount Namespace trực tiếp trên Linux (không cần Docker!)
sudo unshare --pid --uts --mount-proc --fork /bin/bash

# Đổi hostname bên trong namespace mới (Host bên ngoài KHÔNG bị ảnh hưởng)
hostname my-mini-container
ps aux
# USER   PID  COMMAND
# root     1  /bin/bash
# root     5  ps aux`,
      },
      step3: {
        summary: 'Kiến trúc phân tầng Container Runtime mà Kubernetes sử dụng: kubelet → CRI → containerd → containerd-shim → runc.',
        inlineDiagram: {
          title: 'Chuỗi gọi tạo Container từ Kubernetes kubelet xuống Linux Kernel',
          mermaid: `flowchart LR
    KL["kubelet"] -->|"CRI gRPC"| CD["containerd (High-level)"]
    CD --> SHIM["containerd-shim"]
    SHIM --> RUNC["runc (OCI Low-level)"]
    RUNC -->|"clone / unshare / cgroups"| KERNEL["Linux Host Kernel"]`,
        },
        bullets: [
          'Tại sao cần **`containerd-shim`**? Sau khi `runc` tạo xong tiến trình container thì `runc` thoát ra; `shim` đứng giữ chuẩn I/O và mã thoát (exit code) để ngay cả khi restart `containerd`, container đang chạy vẫn không bị chết!',
          'Kubernetes đã gỡ bỏ `dockershim` từ v1.24 để nói chuyện trực tiếp với `containerd` hoặc `CRI-O` qua chuẩn CRI.',
        ],
      },
      step4: {
        summary: 'Lưu ý quan trọng về PID 1 và tín hiệu dừng (`SIGTERM`) trong container.',
        bullets: [
          'Dùng dạng **Exec form** `CMD ["node", "server.js"]` thay vì Shell form `CMD node server.js` để app nhận trực tiếp `SIGTERM` khi Kubernetes shutdown pod (Graceful Shutdown).',
          'Không bao giờ chạy container với `--privileged` trên Production vì nó tắt toàn bộ rào chắn cách ly với Host!',
        ],
      },
    },
    diagrams: [
      {
        id: 'k8s-ch02-namespaces',
        title: 'Cách ly đa lớp Linux Namespaces cho tiến trình Container',
        mermaid: `flowchart LR
    Host["Host Linux Kernel"] --> PID["PID NS (PID 1)"]
    Host --> MNT["MNT NS (pivot_root)"]
    Host --> NET["NET NS (eth0 riêng)"]
    Host --> USR["USER NS (UID map)"]`,
      },
    ],
    tradeoffs: [
      {
        title: 'Exec Form vs Shell Form trong Dockerfile ENTRYPOINT / CMD',
        columns: ['Tiêu chí', 'Exec Form ["app", "arg"]', 'Shell Form "app arg"'],
        rows: [
          { aspect: 'Tiến trình PID 1', optionA: 'Chính ứng dụng của bạn là PID 1.', optionB: '/bin/sh -c làm PID 1, app là tiến trình con.' },
          { aspect: 'Nhận SIGTERM từ Kubernetes', optionA: 'Nhận trực tiếp → Graceful Shutdown sạch sẽ.', optionB: 'Shell thường nuốt mất SIGTERM → bị SIGKILL sau 30s!' },
        ],
      },
    ],
  },

  {
    id: 3,
    slug: 'resource-limiting',
    partId: 'part-1',
    title: 'Resource Limiting',
    subtitle: 'Linux cgroups v2, CPU Shares/CFS Quota, Memory Limits & OOMKiller',
    vietnameseTitle: 'Giới hạn CPU, RAM & Mạng bằng Linux cgroups',
    detailed: true,
    estimatedMinutes: 25,
    tags: ['cgroups', 'CPU Throttling', 'OOMKilled', 'Exit 137', 'Memory Limit'],
    linkedLab: 'container-isolation',
    examEligible: false,
    overview:
      'Namespaces giúp container không *thấy* nhau, nhưng chỉ có **Linux cgroups (Control Groups)** mới ngăn một container bị lỗi rò rỉ bộ nhớ ăn sạch 100% CPU/RAM làm chết cả máy chủ (Noisy Neighbor Problem).',
    beginnerAnalogy: {
      title: 'Cầu dao điện riêng và đồng hồ nước cho từng căn hộ',
      story:
        'Nếu cả chung cư dùng chung 1 cầu dao tổng, nhà A cắm máy hàn bị chập điện sẽ làm cả tòa nhà tối om. Linux cgroups gắn riêng cho mỗi căn hộ 1 cầu dao giới hạn công suất (CPU quota) và giới hạn dung tích bể nước (Memory limit): nhà nào dùng quá mức chỉ tự nhảy cầu dao của chính nhà đó (`OOMKilled`).',
      mapping: [
        { realWorld: 'Công suất tối đa (Watt) trên công tơ', cloudConcept: 'CPU Quota (CFS Throttling — làm chậm lại, không giết)' },
        { realWorld: 'Cầu dao ngắt ngay khi quá tải', cloudConcept: 'Memory Limit (Kernel OOMKiller giết ngay — Exit Code 137)' },
        { realWorld: 'Hàng xóm ồn ào chiếm hết tài nguyên', cloudConcept: 'Noisy Neighbor Problem trên Shared Node' },
      ],
    },
    keyConcepts: [
      { term: 'CPU là tài nguyên nén được (Compressible)', explanation: 'Khi container vượt CPU limit, Linux Kernel chỉ bóp chậm lại (**CPU Throttling**) chứ không giết container.' },
      { term: 'Memory là tài nguyên không nén được (Incompressible)', explanation: 'Khi container vượt Memory limit, Linux Kernel kích hoạt **OOMKiller** giết tiến trình ngay lập tức với **Exit Code 137** (128 + SIGKILL 9).' },
      { term: 'cgroups v2 Unified Hierarchy', explanation: 'Hệ thống phân cấp cgroup thống nhất tại `/sys/fs/cgroup/` cho phép quản lý đồng bộ CPU (`cpu.max`), RAM (`memory.max`) và I/O.' },
    ],
    steps: {
      step1: {
        summary: 'Phân biệt hành vi sống còn giữa vượt ngưỡng CPU (Throttled) và vượt ngưỡng RAM (OOMKilled).',
        visualId: 'k8s-cgroups-oom',
        bullets: [
          '**CPU Shares (`cpu.weight`):** Chỉ có tác dụng khi máy chủ hết CPU rảnh (tranh chấp); chia tỷ lệ CPU giữa các container.',
          '**CPU Quota (`cpu.max`):** Trần cứng (vd `50000 100000` = tối đa 0.5 core mỗi chu kỳ 100ms). Hết 50ms là tiến trình phải ngồi chờ đến chu kỳ sau dù CPU Host còn rảnh!',
          '**Memory Limit (`memory.max`):** Chạm trần → Kernel lập tức gửi `SIGKILL` (Exit Code `137` — trạng thái `OOMKilled` nổi tiếng trong Kubernetes).',
        ],
      },
      step2: {
        summary: 'Tự đặt giới hạn CPU & RAM khi chạy container hoặc đọc trực tiếp file cgroups v2.',
        bullets: [
          'Thử giới hạn 1 container chỉ được dùng 0.5 CPU và 128 MB RAM.',
          'Quan sát thông số `memory.current` và `cpu.stat` (`nr_throttled`) để phát hiện container bị bóp CPU.',
        ],
        codeOrYaml: `# Chạy container giới hạn tối đa 0.5 CPU và 128 MB RAM
docker run --rm --cpus="0.5" --memory="128m" stress-ng --vm 1 --vm-bytes 200M
# -> Container bị OOMKiller giết ngay lập tức! Kiểm tra exit code:
echo $?   # 137 (128 + 9 SIGKILL)

# Đọc trực tiếp cgroups v2 trên Linux Host:
cat /sys/fs/cgroup/system.slice/cpu.max
cat /sys/fs/cgroup/system.slice/memory.max`,
      },
      step3: {
        summary: 'Cạm bẫy thực chiến với CPU Limits và Garbage Collector (Java/Go/Node.js).',
        bullets: [
          '**CPU Throttling Spike:** Đặt CPU limit quá thấp cho app đa luồng (như JVM/Go) làm các luồng tiêu sạch quota 100ms chỉ trong 20ms, rồi đứng hình 80ms gây độ trễ P99 tăng vọt!',
          '**Container-aware Runtime:** Các ngôn ngữ hiện đại (Java 11+, Go với `GOMAXPROCS` / automaxprocs, Node.js `--max-old-space-size`) phải đọc giới hạn từ cgroups thay vì số core/RAM của cả máy Host.',
        ],
      },
      step4: {
        summary: 'Quy tắc vàng chuẩn bị cho Chương 14 (Kubernetes Limits & Quotas).',
        bullets: [
          'Luôn đặt **Memory Request = Memory Limit** cho dịch vụ quan trọng để tránh bị OOM bất ngờ.',
          'Theo dõi chỉ số `container_cpu_cfs_throttled_periods_total` trên Prometheus để phát hiện thắt cổ chai CPU.',
        ],
      },
    },
    diagrams: [
      {
        id: 'k8s-ch03-cgroups',
        title: 'Cây cgroups v2 kiểm soát CPU Quota và Memory OOM',
        mermaid: `flowchart TD
    Root["/sys/fs/cgroup (Root)"] --> Kubepods["kubepods.slice"]
    Kubepods --> CPU["cpu.max -> CFS Throttling"]
    Kubepods --> MEM["memory.max -> OOMKiller (Exit 137)"]`,
      },
    ],
    tradeoffs: [
      {
        title: 'Hành vi của Linux cgroups: CPU Limit vs Memory Limit',
        columns: ['Thuộc tính', 'CPU Limit (Compressible)', 'Memory Limit (Incompressible)'],
        rows: [
          { aspect: 'Khi chạm ngưỡng tối đa', optionA: 'Bị bóp chậm (CFS Throttling), app vẫn sống.', optionB: 'Bị Kernel OOMKiller giết ngay (Exit 137).' },
          { aspect: 'Triệu chứng Production', optionA: 'Latency P99 tăng vọt, Health Probe timeout.', optionB: 'Pod restart liên tục (CrashLoopBackOff / OOMKilled).' },
        ],
      },
    ],
  },

  {
    id: 4,
    slug: 'network-namespaces',
    partId: 'part-1',
    title: 'Network Namespaces',
    subtitle: 'veth Pairs, Linux Bridge (br0), IP Routing & NAT Masquerade',
    vietnameseTitle: 'Mạng ảo Container: veth Pair, Bridge & NAT Masquerade',
    detailed: true,
    estimatedMinutes: 30,
    tags: ['Network Namespace', 'veth', 'Linux Bridge', 'NAT', 'iptables', 'ip netns'],
    linkedLab: 'service-ingress-router',
    examEligible: false,
    overview:
      'Làm sao 2 container trên cùng 1 máy có địa chỉ IP riêng và nói chuyện được với nhau lẫn ra ngoài Internet? Bí mật nằm ở bộ ba **Network Namespace + dây mạng ảo `veth pair` + bộ chuyển mạch Linux Bridge + NAT Masquerade**.',
    beginnerAnalogy: {
      title: 'Dây mạng cắm từ phòng riêng ra bộ chia Switch ở hành lang',
      story:
        'Mỗi phòng (Network Namespace) có 1 ổ cắm mạng riêng (`eth0`). Ta kéo 1 sợi dây mạng ảo hai đầu (`veth pair`): một đầu cắm vào phòng, đầu kia cắm vào bộ chia Switch ở hành lang (`docker0` / `cni0` Bridge). Khi gói tin cần đi ra Internet, lễ tân ở cổng (`iptables MASQUERADE`) đổi địa chỉ phòng thành địa chỉ tòa nhà (Host IP).',
      mapping: [
        { realWorld: 'Sợi dây mạng ảo nối 2 đầu', cloudConcept: 'veth pair (Virtual Ethernet Pair)' },
        { realWorld: 'Bộ chia Switch Layer 2 ở hành lang', cloudConcept: 'Linux Bridge (docker0 / cni0)' },
        { realWorld: 'Lễ tân đổi địa chỉ gửi ra ngoài', cloudConcept: 'SNAT / iptables MASQUERADE' },
      ],
    },
    keyConcepts: [
      { term: 'veth pair (Virtual Ethernet)', explanation: 'Cặp card mạng ảo luôn đi đôi với nhau: gói tin đẩy vào đầu A sẽ lập tức đi ra ở đầu B — cầu nối giữa Network Namespace của container và máy Host.' },
      { term: 'Linux Bridge (Switch ảo Layer 2)', explanation: 'Nối nhiều đầu `veth` của các container trên cùng 1 Node lại với nhau để các container ping/gọi trực tiếp qua mạng nội bộ (vd `10.244.1.0/24`).' },
      { term: 'NAT Masquerade (SNAT)', explanation: 'Biến đổi IP nội bộ của container (vd `10.244.1.5`) thành IP của máy chủ Host khi gói tin đi ra ngoài Internet, và tự dịch ngược khi gói tin trả về.' },
    ],
    steps: {
      step1: {
        summary: 'Luồng gói tin từ Container A → `veth` → Linux Bridge → Container B (cùng Node) và đi ra Internet qua NAT.',
        visualId: 'k8s-veth-bridge',
        bullets: [
          'Mỗi Network Namespace mới tạo chỉ có duy nhất giao diện loopback `lo` (`127.0.0.1`) — hoàn toàn cô lập.',
          'Để kết nối nhiều container, tạo Linux Bridge `br0` trên Host, gắn 1 đầu của mỗi `veth pair` vào `br0` và đặt đầu còn lại vào trong Namespace của từng container.',
          'Bật `net.ipv4.ip_forward = 1` và luật `iptables -t nat -A POSTROUTING -j MASQUERADE` để container truy cập được Internet.',
        ],
      },
      step2: {
        summary: 'Tự nối 2 Network Namespace bằng tay trên Linux với `ip netns` (nền tảng để hiểu Kubernetes CNI ở Chương 8!).',
        bullets: [
          'Tạo 2 namespace `ns1`, `ns2`, 1 bridge `br0`, và 2 cặp `veth`.',
          'Cấp IP `10.200.0.2/24` và `10.200.0.3/24`, bật link UP và ping thông nhau!',
        ],
        codeOrYaml: `# 1. Tạo 2 Network Namespaces & 1 Linux Bridge
sudo ip netns add ns1 && sudo ip netns add ns2
sudo ip link add br0 type bridge && sudo ip link set br0 up
sudo ip addr add 10.200.0.1/24 dev br0

# 2. Tạo cặp dây ảo veth nối ns1 vào br0
sudo ip link add veth1 type veth peer name veth1-br
sudo ip link set veth1 netns ns1
sudo ip link set veth1-br master br0 && sudo ip link set veth1-br up

# 3. Cấp IP & Default Gateway bên trong ns1
sudo ip netns exec ns1 ip addr add 10.200.0.2/24 dev veth1
sudo ip netns exec ns1 ip link set veth1 up
sudo ip netns exec ns1 ip route add default via 10.200.0.1`,
      },
      step3: {
        summary: 'Liên hệ trực tiếp sang Kubernetes Pod Networking!',
        bullets: [
          '**Bí mật của Kubernetes Pod:** Tất cả các container trong **cùng 1 Pod** chia sẻ chung **1 Network Namespace** (nhờ container ẩn `pause`)! Vì vậy container A gọi container B trong cùng Pod qua `localhost` (và không được trùng cổng!).',
          'Giữa các Pod khác nhau trên cùng Node, Kubernetes CNI dùng chính cơ chế `veth pair` + Bridge/Routing bạn vừa học ở đây.',
        ],
      },
      step4: {
        summary: 'Điểm chốt Chương 4.',
        bullets: [
          'Muốn debug mạng Kubernetes giỏi, hãy nhớ: `Pod = 1 Network Namespace`, `veth = dây nối ra Host`, `CNI Plugin = công cụ tự động hóa toàn bộ lệnh ip/iptables trên`.',
        ],
      },
    },
    diagrams: [
      {
        id: 'k8s-ch04-veth',
        title: 'Kết nối Network Namespace qua veth pair, Bridge và NAT',
        mermaid: `flowchart LR
    C1["Container A (eth0)"] --> V1["vethA"] --> BR["Linux Bridge (cni0)"]
    BR --> V2["vethB"] --> C2["Container B (eth0)"]
    BR --> NAT["iptables MASQUERADE"] --> ETH["Host eth0 -> Internet"]`,
      },
    ],
    tradeoffs: [
      {
        title: 'Container cùng 1 Pod vs 2 Pod khác nhau',
        columns: ['Khía cạnh', 'Cùng 1 Pod (Shared netns)', 'Khác Pod (Separate netns)'],
        rows: [
          { aspect: 'Địa chỉ IP', optionA: 'Dùng chung 1 IP duy nhất.', optionB: 'Mỗi Pod có 1 IP riêng trên mạng Cluster.' },
          { aspect: 'Giao tiếp với nhau', optionA: 'Qua localhost (127.0.0.1) siêu nhanh.', optionB: 'Qua Pod IP hoặc Service DNS.' },
          { aspect: 'Trùng cổng (Port)', optionA: 'Không được trùng cổng (2 app không thể cùng mở :80).', optionB: 'Thoải mái cùng mở cổng :80.' },
        ],
      },
    ],
  },

  {
    id: 5,
    slug: 'container-images-and-runtime-layers',
    partId: 'part-1',
    title: 'Container Images and Runtime Layers',
    subtitle: 'chroot/pivot_root, OverlayFS Copy-on-Write, Multi-Stage Dockerfile & OCI',
    vietnameseTitle: 'Cấu tạo Container Image, OverlayFS & Multi-Stage Build',
    detailed: true,
    estimatedMinutes: 25,
    tags: ['OverlayFS', 'Copy-on-Write', 'Dockerfile', 'Multi-Stage', 'OCI Image'],
    linkedLab: 'container-isolation',
    examEligible: false,
    overview:
      'Tại sao chạy 50 container từ cùng 1 image 500 MB không hề tốn 25 GB ổ cứng? Nhờ hệ thống tập tin hợp nhất **OverlayFS (Union Filesystem)** xếp chồng các lớp Read-Only dùng chung và chỉ tạo 1 lớp mỏng Read-Write cho mỗi container.',
    beginnerAnalogy: {
      title: 'Xếp chồng các tấm phim trong suốt (Overhead Projector)',
      story:
        'Tấm phim dưới cùng vẽ nền bản đồ (Base OS), tấm giữa vẽ đường phố (Node.js), tấm trên vẽ vị trí cửa hàng (App Code) — tất cả đều đóng khung kính không cho sửa (Read-Only). Khi bạn chạy container, hệ thống đặt thêm 1 tờ giấy kính trắng trên cùng để bạn ghi chép tạm (Writable Layer); khi xóa container, tờ giấy trắng bị vứt đi còn bộ phim gốc vẫn nguyên vẹn!',
      mapping: [
        { realWorld: 'Bộ tấm phim gốc dùng chung', cloudConcept: 'LowerDir (Read-Only Image Layers — Content-addressed SHA256)' },
        { realWorld: 'Tờ giấy kính trắng ghi tạm trên cùng', cloudConcept: 'UpperDir (Thin Writable Container Layer — Copy-on-Write)' },
        { realWorld: 'Hình ảnh tổng hợp nhìn từ trên xuống', cloudConcept: 'MergedDir (Thư mục / container nhìn thấy)' },
      ],
    },
    keyConcepts: [
      { term: 'OverlayFS (Copy-on-Write)', explanation: 'Gộp nhiều lớp Read-Only (`lowerdir`) với 1 lớp Read-Write (`upperdir`). Nếu container sửa 1 file từ lớp dưới, OverlayFS copy file đó lên lớp trên rồi mới sửa (Copy-on-Write).' },
      { term: 'Layer Caching & Thứ tự Dockerfile', explanation: 'Mỗi lệnh `RUN/COPY` tạo 1 layer bất biến. Đặt `COPY package.json` & `npm ci` TRƯỚC `COPY . .` giúp tận dụng build cache khi chỉ sửa code!' },
      { term: 'Multi-Stage Build & Distroless', explanation: 'Dùng stage 1 (có SDK/compiler nặng) để build binary/bundle, rồi chỉ `COPY --from=builder` sang stage 2 (`alpine` hoặc `distroless`) giúp giảm image từ 1 GB xuống ~20 MB và giảm mạnh lỗ hổng CVE.' },
    ],
    steps: {
      step1: {
        summary: 'Cấu trúc xếp lớp của OverlayFS và cách 50 container dùng chung 1 bộ Image Layers trên đĩa.',
        visualId: 'k8s-overlayfs-layers',
        bullets: [
          'Mọi Image Layer được định danh bằng mã băm **SHA-256** → nếu 2 app cùng dùng `alpine:3.20`, máy Host chỉ tải và lưu đúng 1 bản duy nhất!',
          'Dữ liệu ghi vào Writable Layer (`upperdir`) sẽ **mất sạch khi container bị xóa** (ephemeral) — đây là lý do cần Persistent Volumes ở Chương 15.',
        ],
      },
      step2: {
        summary: 'Viết Multi-Stage Dockerfile chuẩn Production gọn nhẹ và an toàn (chạy non-root user).',
        bullets: [
          'Stage 1 (`builder`): cài full toolchain và biên dịch code.',
          'Stage 2 (runtime): chỉ chép thành phẩm sang ảnh nền siêu nhẹ + chuyển sang `USER nonroot`.',
        ],
        codeOrYaml: `# Stage 1: Build (chứa compiler nặng ~900MB)
FROM node:22-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Stage 2: Production Runtime (~50MB, không có compiler/source)
FROM node:22-alpine
WORKDIR /app
RUN addgroup -S app && adduser -S app -G app
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
USER app
EXPOSE 8080
CMD ["node", "dist/server.js"]`,
      },
      step3: {
        summary: 'Chuẩn mở **OCI (Open Container Initiative)** đảm bảo không bị khóa chặt vào Docker.',
        bullets: [
          '**OCI Image Spec:** Quy định cấu trúc Manifest JSON + Config JSON + các lớp `.tar.gz` — nhờ vậy image build bằng Docker, Podman, Buildah hay Kaniko đều chạy được trên mọi cụm Kubernetes.',
          '**Tag `:latest` là bẫy Production!** Luôn ghim tag phiên bản cụ thể (`v1.4.2`) hoặc SHA256 digest (`@sha256:...`) để rollback chính xác 100%.',
        ],
      },
      step4: {
        summary: 'Checklist tối ưu Container Image cho Cloud.',
        bullets: [
          'Luôn dùng `.dockerignore` để không copy `node_modules`, `.git`, `.env` vào image.',
          'Quét lỗ hổng bảo mật image (`trivy image ...`) trong CI/CD trước khi đẩy lên Registry.',
        ],
      },
    },
    diagrams: [
      {
        id: 'k8s-ch05-multistage',
        title: 'Quy trình Multi-Stage Build rút gọn Image xuống tối thiểu',
        mermaid: `flowchart LR
    S1["Stage 1: Builder (~900MB)<br/>SDK + npm ci + tsc"] -->|"COPY --from=builder"| S2["Stage 2: Runtime (~50MB)<br/>Alpine + Non-root USER"]
    S2 --> Scan["Trivy CVE Scan"] --> Reg["OCI Registry"]`,
      },
    ],
    tradeoffs: [
      {
        title: 'Single-Stage Dockerfile vs Multi-Stage + Distroless',
        columns: ['Tiêu chí', 'Single-Stage (Debian full)', 'Multi-Stage (Alpine / Distroless)'],
        rows: [
          { aspect: 'Kích thước Image', optionA: '800 MB – 1.5 GB (kéo pod chậm khi scale).', optionB: '15 MB – 60 MB (khởi động pod cực nhanh).' },
          { aspect: 'Bề mặt tấn công (CVE)', optionA: 'Rất lớn (chứa curl, bash, gcc, apt...).', optionB: 'Tối thiểu (không có shell/compiler thừa).' },
        ],
      },
    ],
  },
];
