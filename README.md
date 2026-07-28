# Apex Institute of Technology & Engineering — Enterprise ERP & NAAC Portal

An enterprise-grade, workflow-first academic management and accreditation platform designed for engineering colleges and autonomous universities.

Built with **Next.js 14 (App Router)**, **TypeScript**, **Tailwind CSS**, **Lucide Icons**, and **Recharts**.

---

## 🌟 Key Modules & Features

### 1. Workflow-First Event & Achievement System
* **5-Step Event Wizard**: Basic Info ➔ Classification & NAAC ➔ Coordinators & Participants ➔ Categorized Documents Upload ➔ Review & Save.
* **Events Explorer**: Left-hand tree explorer (`Academic Year` ➔ `Month` ➔ `Department` ➔ `Event Type`) for intuitive navigation.
* **5 Distinct Views**: Cards View, List View, Interactive Calendar, Timeline View, and Department Matrix View.

### 2. AI Query Studio & Report Generator
* **3-Panel Workspace**:
  * Left Panel: Selective Data Sources (Events, Research, Students, Faculty, Documents, Reports).
  * Center Panel: Natural Language prompt input with quick query chips.
  * Right Panel: Dynamic output switcher (Interactive Table, Summary Text, Analytics Chart, Timeline) and export options (PDF, Excel, PPTX, Copy).

### 3. Hierarchical Research Explorer
* Browse Scopus, SCI & Web of Science publications by **Department**, **Faculty**, **Academic Year**, or **Publication Type**.
* Tracks h-index, citations, and extramural funding grants (DST, SERB, AICTE).

### 4. Categorized Repository (Google Drive Style)
* Strict pre-categorization workflow (`Category` ➔ `Sub-category` ➔ `Department` ➔ `Academic Year`).
* Google Drive style breadcrumb navigation for seamless audit verification.

### 5. Power BI Style Report Center
* Saved Reports, Pinned Reports, Recent Reports, Templates, and Scheduled Runs.
* Output formatting tailored for NAAC SSR, AQAR, and NIRF rankings.

### 6. Role-Aware Dynamic Dashboard
* **Faculty View**: Course load, personal publications, assigned event coordination, and tagged documents.
* **HOD View**: Departmental research analytics, faculty progress, grant sanctions, and readiness score.
* **Principal / Director View**: Institution-wide performance metrics, department rankings, and SSR audit status.

---

## 🚀 Getting Started

### Prerequisites
* Node.js v18+ 
* npm v9+

### Installation & Local Setup

1. **Clone the repository**:
   ```bash
   git clone https://github.com/stutisidshah-source/Naac-Accreditation_System.git
   cd Naac-Accreditation_System
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start the development server**:
   ```bash
   npm run dev
   ```

4. **Open in browser**:
   Navigate to [http://localhost:3000](http://localhost:3000)

---

## 📂 Project Architecture

```
IPD/
├── package.json               # Dependencies & scripts
├── tsconfig.json             # TypeScript config (@/* alias)
├── tailwind.config.js        # Theme colors & tokens
├── src/
    ├── app/
    │   ├── layout.tsx         # Root layout with Header, FilterBar, Sidebar
    │   ├── page.tsx           # Role-aware Executive Dashboard
    │   ├── events/page.tsx    # Event Explorer & 5-Step Wizard
    │   ├── ai-workspace/page.tsx # 3-Panel AI Query Studio
    │   ├── research/page.tsx  # Hierarchical Research Explorer
    │   ├── documents/page.tsx # Pre-Categorized Document Repository
    │   ├── reports/page.tsx   # Power BI Style Report Center
    │   ├── faculty/           # Directory & Detailed Profiles
    │   ├── students/          # Achievements & Placement records
    │   ├── academics/         # Syllabus tracker & progression
    │   ├── naac/              # Criteria 1 to 7 status matrices
    │   └── admin/             # Department directory & RBAC
    ├── components/
    │   ├── events/
    │   │   └── EventWizardModal.tsx # 5-Step Event Creation Wizard
    │   └── layout/
    │       ├── Header.tsx     # Top Nav & Role Switcher
    │       ├── Sidebar.tsx    # Left Tree Navigation
    │       ├── FilterBar.tsx  # Global Filter Controls
    │       └── RightDrawer.tsx# Contextual Drawer
    └── lib/
        └── mockData.ts        # Typed Enterprise Data Store
```

---

## 📄 License
Academic & Enterprise License — Apex Institute of Technology & Engineering.
