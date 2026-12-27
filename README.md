# Kubernetes & Cloud Guru

Ứng dụng web học tập cá nhân 100% local (offline-first) dựa trên cuốn **"The Book of Kubernetes: A Complete Guide to Container Orchestration"** của Alan Hohn, thiết kế theo phong cách sách kỹ thuật chuẩn **Refactoring.Guru**.

## Tính năng chính
- **20 chương chia 3 Phần**:
  - **Phần 1 (Ch 01–05)**: Making & Using Containers (Namespaces, cgroups, veth/Bridge, OverlayFS & Multi-stage Dockerfile).
  - **Phần 2 (Ch 06–17)**: Containers in Kubernetes (Control Plane, Deployments, CNI Overlay, Service & Ingress, Troubleshooting, RBAC, CRI/Drain, Health Probes, Quotas, Persistent Storage, ConfigMap/Secrets, CRD & Operators).
  - **Phần 3 (Ch 18–20)**: Performant Kubernetes (Affinity/Taints/GPU, QoS Classes, HPA/PDB & Multi-AZ Resiliency).
- **20 hình minh họa vector phẳng + 14 mô phỏng tương tác nội tuyến + Sơ đồ Mermaid.js** (có zoom/pan).
- **5 Phòng Lab Thực hành Trực quan**: Namespaces & cgroups OOM, Pod Scheduler & QoS Eviction, Ingress/Service & Readiness Probe, Kubectl Incident Debugger, Rolling Update & HPA/PDB.
- **Chế độ Luyện tình huống 45 phút (CKA & Cloud Architecture)** kèm đồng hồ đếm ngược, bảng vẽ Mermaid trực tiếp và AI Grader.
- **24 Flashcards & Trắc nghiệm** ôn tập chủ động + **Ghi chú Markdown** lưu cục bộ + **Export/Import JSON**.
- **Trợ lý AI ngữ cảnh (Ctrl+/)**: Ưu tiên Google Gemini (`gemini-3.8-flash`), tự động chuyển sang Ollama dự phòng khi hết lượt free và tự quay lại Gemini khi hồi lượt.

## Chạy trên localhost
```bash
npm install
npm run dev
```
Mở trình duyệt tại `http://localhost:5174`.
