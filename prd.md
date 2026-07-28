# Product Requirement Document (PRD)
## Academix NAAC 360™ — Enterprise NAAC Accreditation Management Portal

---

### 1. Executive Summary & Product Vision

**Academix NAAC 360™** is an enterprise-grade, AI-powered Accreditation Management System designed specifically for Tier-1 and premier Engineering Institutions. NAAC (National Assessment and Accreditation Council) accreditation requires year-round, multi-departmental evidence collection across **7 major criteria**, encompassing thousands of data points including research publications, student achievements, syllabus progression, governance records, and infrastructural compliance.

The portal merges the fluid doc-collaboration of **Notion** and **Microsoft Loop**, the speed and issue-tracking rigor of **Linear**, the workflow approvals of **Jira**, and the dynamic relational database power of **Airtable**.

---

### 2. User Roles & Permission Matrix

The application provides tailor-made workspace views tailored to 5 distinct role profiles:

| Role | Key Capabilities & Objectives | Dashboard Focus | Approval Authority |
| :--- | :--- | :--- | :--- |
| **Faculty Member** | Upload course evidence, research, achievements, syllabus logs, FDP certificates, patent disclosures. | Personal productivity, course metrics, quick upload widget, syllabus status. | Level 1 submission |
| **HOD (Head of Dept)** | Departmental overview, evidence verification, faculty performance heatmaps, delayed syllabus alerts, publication counts. | Department metrics, faculty comparison, departmental gap analysis. | Level 3 approval |
| **IQAC Coordinator** | Institutional readiness monitoring, criteria-wise audit (C1–C7), SSR & AQAR report generation, inspection readiness checklists. | Macro compliance metrics, gap analysis, criteria completion gauges. | Level 4 institutional sign-off |
| **Principal** | High-level executive decision dashboard, NBA/NIRF/NAAC cross-metrics, institutional funding, MoUs, placement & consultancy insights. | Executive KPI overview, departmental comparison, accreditation timeline. | Level 5 final executive approval |
| **Administrator** | User role access management (RBAC), criterion mapping rules, audit logs, system storage, database backups, integration keys. | System health, access control matrix, data synchronization logs. | System-wide admin access |

---

### 3. Key Functional Modules

#### 3.1 Global Navigation & Universal Search (Notion/Linear Style)
- **Top Bar**: Instant role switcher, academic year selector (`2025-26`, `2024-25`), quick `Ctrl + K` universal search, notification bell, AI co-pilot launcher.
- **Collapsible Sidebar**: Compact 1-click navigation to all 12 modules with active indicator badges.
- **Universal Search**: Real-time fuzzy search across Faculty, Students, Research Papers, Certificates, NAAC Criteria, Events, and Reports with saved filters.

#### 3.2 Criteria 1–7 Evidence Management Engine
1. **Criterion 1 (Curricular Aspects)**: Syllabus design, academic flexibility, curriculum enrichment, feedback system.
2. **Criterion 2 (Teaching-Learning & Evaluation)**: Student enrollment, diversity, student-teacher ratio, evaluation process, learning outcomes.
3. **Criterion 3 (Research, Innovations & Extension)**: Resource mobilization, grants, incubation, publications (Scopus/SCI), patents, MoUs.
4. **Criterion 4 (Infrastructure & Learning Resources)**: Campus facilities, library automation, IT infrastructure, maintenance.
5. **Criterion 5 (Student Support & Progression)**: Scholarships, skill enhancement, placement stats, higher studies, competitive exams, sports/cultural awards.
6. **Criterion 6 (Governance, Leadership & Management)**: Institutional vision, faculty empowerment, financial management, IQAC contributions.
7. **Criterion 7 (Institutional Values & Best Practices)**: Gender equity, environmental sustainability, green audit, distinctive practices.

#### 3.3 Smart Achievement Ledger with AI OCR Extraction
- Multi-format file upload support: PDF, PNG/JPEG, ZIP, XLSX.
- **AI OCR Processing**: Automatically parses uploaded certificates and extracts:
  - Participant / Faculty Name, Department, Event Title, Date, Venue, Organizer, Certificate ID, Level (State / National / International), NAAC Criterion & Sub-Criterion mapping.
- Live editable validation cards before committing evidence to the immutable master database.

#### 3.4 Event Management & Documentation Hub
- Multi-view event workspace: **Calendar View**, **List View**, **Timeline / Gantt View**, and **Kanban Board**.
- Complete event wrapper: Poster, Attendance sheet, Coordinators, Budget & Expenses, Outcome Summary, Photo/Video attachments.
- **1-Click AI Asset Generator**: Generates NAAC Event Summary Report (PDF), Social Media Announcement Copy, and Official Faculty/Student Appreciation Letters.

#### 3.5 Research & Innovation Repository
- Consolidated database for Scopus/SCI/WOS indexing, H-Index tracking, Book Chapters, Granted/Published Patents, Consultancy Revenue, Incubation Startups, and Industry MoUs.

#### 3.6 Syllabus Tracker & Curriculum Analytics
- Live unit-by-unit tracker for faculty.
- Automated alert triggers for delayed subject delivery sent to HOD.

#### 3.7 AI Co-Pilot & Document Query Workspace
- Conversational document query engine ("Show all student achievements under Criterion 3.3 in 2025").
- Instant automated generation of AQAR (Annual Quality Assurance Report) entries, SSR (Self Study Report) narratives, and Meeting Minutes.

#### 3.8 5-Tier Verification & Approval Workflow
- Workflow pipeline: `Faculty` ➔ `Department Coordinator` ➔ `HOD` ➔ `IQAC` ➔ `Principal`.
- Interactive audit trail with contextual comments, version history, change requests, and approval/rejection timestamping.

#### 3.9 Document Repository (Google Drive Style)
- Tag-based file system with live modal previews, version rollback, access control lists, and criterion tagging.

#### 3.10 Report Engine & Export Suite
- Instant generation of customized reports filtered by Department, Criterion, Academic Year, Gender, or Research category.
- Formats supported: PDF, Excel (.xlsx), Word (.docx), PowerPoint (.pptx).

---

### 4. Design System & UX Standards

- **Color Palette**: Pristine Slate White backdrop (`#f8fafc` / `#ffffff`), Deep Cobalt Blue (`#1e40af` / `#2563eb`), Emerald Success (`#059669` / `#10b981`), Warm Amber Warning (`#d97706`), Velvet Purple AI Accents (`#7c3aed`).
- **Typography**: Inter / Outfit sans-serif typeface, optimized for high data density and legibility.
- **Card Architecture**: 12–16px border-radius, soft elevation (`0 4px 20px -2px rgba(0, 0, 0, 0.05)`), subtle 1px border (`#e2e8f0`).
- **Micro-Interactions**: Hover scales, pulse indicators for pending approvals, smooth drawer transitions, skeleton loaders, and live chart animations.
