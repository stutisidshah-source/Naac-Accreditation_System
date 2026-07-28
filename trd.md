# Technical Requirement Document (TRD)
## Academix NAAC 360™ — System Architecture & Implementation Specifications

---

### 1. Architectural Overview

**Academix NAAC 360™** is engineered as a high-throughput, fault-tolerant enterprise web application. The platform leverages a modern decoupled micro-services architecture backed by automated document parsing pipelines, relational storage with JSONB evidence flexibility, and vector embeddings for natural language document querying.

```
                    +-------------------------------------------------+
                    |       Client Application (Vite + React / JS)    |
                    |        Tailwind CSS + Chart.js + Lucide Icons   |
                    +-------------------------------------------------+
                                            |
                                            v (REST / GraphQL / WebSockets)
                    +-------------------------------------------------+
                    |              API Gateway & Auth Service          |
                    |          (JWT, OAuth2, RBAC Engine, SSL/TLS)    |
                    +-------------------------------------------------+
                                            |
         +----------------------------------+----------------------------------+
         |                                  |                                  |
         v                                  v                                  v
+------------------+              +------------------+              +------------------+
| Core NAAC Engine |              | OCR & Document   |              |  AI Co-Pilot     |
| (Criteria 1-7,   |              | Parsing Pipeline |              | Vector Engine    |
| Approvals, Sync) |              | (Tesseract/Vision|              | (RAG, Gemini/LLM)|
+------------------+              +------------------+              +------------------+
         |                                  |                                  |
         +----------------------------------+----------------------------------+
                                            |
                                            v
                    +-------------------------------------------------+
                    |             Data & Storage Layer                |
                    |   PostgreSQL / Supabase + Redis + AWS S3 / Blob  |
                    +-------------------------------------------------+
```

---

### 2. Tech Stack Specification

| Component | Technology Choice | Justification |
| :--- | :--- | :--- |
| **Frontend Framework** | React 18 / Vite / ESNext | Lightning fast DOM reconciliation, modern component architecture, modular state. |
| **Styling & Design** | Modern Custom CSS / Design Tokens | Precision over pixel geometry, custom micro-interactions, responsive mobile/desktop layouts. |
| **Charting Engine** | Chart.js / Recharts | High performance HTML5 Canvas rendering for heatmaps, progress rings, and multi-axis area/bar charts. |
| **Icons & Visuals** | Lucide Icons / Custom SVG | Clean, consistent vector icon set matching Notion & Linear aesthetics. |
| **OCR Service** | Google Cloud Vision API / Tesseract OCR | High accuracy extraction of tabular data, dates, seal recognition, and certificate metadata. |
| **Vector Engine / AI** | RAG Pipeline + Gemini 1.5/3 Pro LLM | Semantic retrieval across uploaded PDFs/Docs, SSR draft generation, and AQAR synthesis. |
| **Primary Database** | PostgreSQL 16 (with JSONB support) | ACID compliant transactional safety for approval chains + flexible schemas for evidence payload. |
| **Document Storage** | AWS S3 / Encrypted Object Store | AES-256 server-side encryption for secure certificate, report, and video proof storage. |

---

### 3. Data Schema & Relational Models

#### 3.1 `Users` & `Roles`
```sql
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    full_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(50) CHECK (role IN ('FACULTY', 'HOD', 'IQAC', 'PRINCIPAL', 'ADMIN')),
    department_id UUID REFERENCES departments(id),
    designation VARCHAR(100),
    employee_code VARCHAR(50) UNIQUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
```

#### 3.2 `Evidence_Uploads` & OCR Payload
```sql
CREATE TABLE evidence_uploads (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255) NOT NULL,
    file_url TEXT NOT NULL,
    file_type VARCHAR(20),
    file_size_bytes BIGINT,
    uploaded_by UUID REFERENCES users(id),
    department_id UUID REFERENCES departments(id),
    academic_year VARCHAR(20) NOT NULL,
    criterion_id INT CHECK (criterion_id BETWEEN 1 AND 7),
    sub_criterion_code VARCHAR(20),
    ocr_extracted_data JSONB,
    approval_status VARCHAR(50) DEFAULT 'PENDING' CHECK (approval_status IN ('PENDING', 'APPROVED', 'REJECTED', 'NEEDS_REVIEW')),
    current_approval_step INT DEFAULT 1,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
```

#### 3.3 `Approval_Audit_Log`
```sql
CREATE TABLE approval_audit_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    evidence_id UUID REFERENCES evidence_uploads(id),
    action_by UUID REFERENCES users(id),
    action VARCHAR(50) NOT NULL, -- SUBMITTED, APPROVED, REJECTED, REQUESTED_CHANGES
    comments TEXT,
    step_number INT NOT NULL,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
```

#### 3.4 `Events` & NAAC Mappings
```sql
CREATE TABLE events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255) NOT NULL,
    description TEXT,
    event_date DATE NOT NULL,
    venue VARCHAR(255),
    organizer_department UUID REFERENCES departments(id),
    level VARCHAR(50), -- Department, State, National, International
    budget_allocated DECIMAL(12, 2),
    budget_utilized DECIMAL(12, 2),
    naac_criterion_code VARCHAR(20),
    report_pdf_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
```

---

### 4. API Endpoints Specification

| Method | Endpoint | Description | Role Access |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/auth/login` | Authenticates user & issues JWT token with claims | Public |
| `GET` | `/api/v1/dashboard/metrics` | Fetches role-based dashboard KPIs & aggregated data | All Authenticated |
| `POST` | `/api/v1/evidence/upload-ocr` | Accepts document payload, executes OCR extraction, returns draft metadata | Faculty, HOD, IQAC |
| `POST` | `/api/v1/evidence/commit` | Saves confirmed evidence metadata with criterion mappings | Faculty, HOD |
| `GET` | `/api/v1/approvals/queue` | Fetches pending evidence approval requests for active reviewer | HOD, IQAC, Principal |
| `POST` | `/api/v1/approvals/{id}/action` | Executes Approve / Reject / Request Change action with audit log | HOD, IQAC, Principal |
| `POST` | `/api/v1/ai/query` | Conversational RAG engine for querying uploaded accreditation evidence | All Roles |
| `GET` | `/api/v1/reports/generate` | Compiles & exports PDF/XLSX accreditation report | HOD, IQAC, Principal |

---

### 5. Security, RBAC & Data Privacy

1. **Role-Based Access Control (RBAC)**: Strict JWT claim middleware enforcing field-level and action-level authorizations across endpoints.
2. **Audit Logging**: Immutable, write-only database ledger tracking all upload edits, approval transitions, and report exports for NAAC peer-team inspection compliance.
3. **Data Encryption**: TLS 1.3 in transit and AES-256 for persistent document artifacts on cloud storage.
4. **Backup & Disaster Recovery**: Hourly snapshot automated database replication with point-in-time recovery up to 30 days.
