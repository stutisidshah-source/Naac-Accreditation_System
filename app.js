/* ==========================================================================
   NAAC Accreditation Portal — Enterprise Application Engine
   ========================================================================== */

// MASTER DATA STORE & APP STATE
const appState = {
    currentRole: 'PRINCIPAL', // FACULTY, HOD, PRINCIPAL, IQAC, ADMIN
    currentUser: {
        name: 'Dr. Rahul Sharma',
        role: 'Principal & Director',
        email: 'principal@college.edu',
        dept: 'Institutional Leadership',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80'
    },
    activeYear: '2025-26',
    activeDept: 'ALL',
    activeSem: 'ALL',
    activeView: 'dashboard',

    // 12 DEPARTMENTS DATA
    departments: [
        { code: 'CSE', name: 'Computer Science & Engineering', hod: 'Dr. Arvind Kumar', facultyCount: 42, studentCount: 720, pubs: 142, readiness: 94 },
        { code: 'AIDS', name: 'Artificial Intelligence & Data Science', hod: 'Dr. Priya Nair', facultyCount: 28, studentCount: 480, pubs: 98, readiness: 91 },
        { code: 'IT', name: 'Information Technology', hod: 'Dr. Sunita Rao', facultyCount: 30, studentCount: 420, pubs: 84, readiness: 89 },
        { code: 'ECE', name: 'Electronics & Communication Engg.', hod: 'Dr. V. K. Murthy', facultyCount: 36, studentCount: 540, pubs: 110, readiness: 88 },
        { code: 'EEE', name: 'Electrical & Electronics Engg.', hod: 'Dr. R. C. Das', facultyCount: 24, studentCount: 360, pubs: 62, readiness: 85 },
        { code: 'ME', name: 'Mechanical Engineering', hod: 'Dr. P. S. Chauhan', facultyCount: 32, studentCount: 480, pubs: 75, readiness: 87 },
        { code: 'CE', name: 'Civil Engineering', hod: 'Dr. A. N. Roy', facultyCount: 22, studentCount: 320, pubs: 48, readiness: 84 },
        { code: 'CHE', name: 'Chemical Engineering', hod: 'Dr. S. K. Gupta', facultyCount: 16, studentCount: 240, pubs: 40, readiness: 82 },
        { code: 'BT', name: 'Biotechnology', hod: 'Dr. Meena Iyer', facultyCount: 18, studentCount: 260, pubs: 56, readiness: 90 },
        { code: 'MATH', name: 'Mathematics & Basic Sciences', hod: 'Dr. H. L. Trivedi', facultyCount: 14, studentCount: 0, pubs: 34, readiness: 93 },
        { code: 'PHY', name: 'Physics & Nanotech', hod: 'Dr. D. S. Mehta', facultyCount: 12, studentCount: 0, pubs: 38, readiness: 92 },
        { code: 'MBA', name: 'School of Management (MBA)', hod: 'Dr. Kavita Verma', facultyCount: 15, studentCount: 180, pubs: 28, readiness: 86 }
    ],

    // FACULTY DIRECTORY (Sample subset of 200+ database records)
    facultyList: [
        { id: 'FAC-1001', name: 'Dr. Arvind Kumar', dept: 'CSE', designation: 'Professor & HOD', email: 'hod.cse@college.edu', phone: '+91 98765 43210', cabin: 'CSE-301', exp: '18 Years', qualification: 'Ph.D. (IIT Bombay), M.Tech', subjects: 'Advanced AI, Cloud Computing', pubsCount: 42, hIndex: 16, grants: '₹48.5 Lakhs', status: 'Active' },
        { id: 'FAC-1002', name: 'Dr. Rajesh Sharma', dept: 'CSE', designation: 'Associate Professor', email: 'faculty.cse@college.edu', phone: '+91 98765 43211', cabin: 'CSE-204', exp: '12 Years', qualification: 'Ph.D. (IISc Bangalore)', subjects: 'Data Structures, Machine Learning', pubsCount: 28, hIndex: 12, grants: '₹22.0 Lakhs', status: 'Active' },
        { id: 'FAC-1003', name: 'Dr. Priya Nair', dept: 'AIDS', designation: 'Professor & HOD', email: 'priya.nair@college.edu', phone: '+91 98765 43212', cabin: 'AI-101', exp: '15 Years', qualification: 'Ph.D. (IIT Madras)', subjects: 'Deep Learning, NLP', pubsCount: 36, hIndex: 14, grants: '₹35.0 Lakhs', status: 'Active' },
        { id: 'FAC-1004', name: 'Prof. Nikhil Sen', dept: 'CSE', designation: 'Assistant Professor', email: 'nikhil.sen@college.edu', phone: '+91 98765 43213', cabin: 'CSE-108', exp: '6 Years', qualification: 'M.Tech (BITS Pilani)', subjects: 'Compiler Design, OS', pubsCount: 14, hIndex: 6, grants: '₹8.5 Lakhs', status: 'Active' },
        { id: 'FAC-1005', name: 'Dr. Sunita Rao', dept: 'IT', designation: 'Professor & HOD', email: 'sunita.rao@college.edu', phone: '+91 98765 43214', cabin: 'IT-201', exp: '16 Years', qualification: 'Ph.D. (IIT Delhi)', subjects: 'Cybersecurity, Blockchain', pubsCount: 32, hIndex: 13, grants: '₹29.0 Lakhs', status: 'Active' },
        { id: 'FAC-1006', name: 'Dr. V. K. Murthy', dept: 'ECE', designation: 'Professor & HOD', email: 'vk.murthy@college.edu', phone: '+91 98765 43215', cabin: 'ECE-402', exp: '20 Years', qualification: 'Ph.D. (IIT Kharagpur)', subjects: 'VLSI Design, Signal Processing', pubsCount: 50, hIndex: 18, grants: '₹65.0 Lakhs', status: 'Active' }
    ],

    // PUBLICATIONS DATA
    publications: [
        { id: 'PUB-801', title: 'Quantum Federated Learning for Decentralized Medical Imaging', authors: 'Dr. Rajesh Sharma, Dr. Arvind Kumar', journal: 'IEEE Transactions on Medical Imaging', index: 'Scopus & SCI (Q1)', citations: 42, year: '2025', dept: 'CSE' },
        { id: 'PUB-802', title: 'Deep Residual Networks for Autonomous Drone Navigation in GPS-Denied Environments', authors: 'Dr. Priya Nair, Prof. Nikhil Sen', journal: 'ACM Computing Surveys', index: 'Scopus & SCI (Q1)', citations: 28, year: '2025', dept: 'AIDS' },
        { id: 'PUB-803', title: 'High-Efficiency Photovoltaic Energy Harvesting via Perovskite Solar Cells', authors: 'Dr. R. C. Das', journal: 'Elsevier Energy Reports', index: 'Scopus (Q2)', citations: 19, year: '2024', dept: 'EEE' },
        { id: 'PUB-804', title: 'Cyber-Resilient Smart Grid Infrastructure Using Consortium Blockchain', authors: 'Dr. Sunita Rao, Dr. V. K. Murthy', journal: 'Springer Journal of Cybersecurity', index: 'Scopus & SCI (Q1)', citations: 34, year: '2025', dept: 'IT' }
    ],

    // EVENTS DATA
    events: [
        { id: 'EVT-901', title: 'International Conference on AI & Autonomous Robotics (ICAAR 2026)', date: 'Aug 14-16, 2026', venue: 'Main University Auditorium', dept: 'CSE & AIDS', coordinators: 'Dr. Arvind Kumar & Dr. Priya Nair', participants: 520, budget: '₹12.5 Lakhs', status: 'Upcoming' },
        { id: 'EVT-902', title: 'National Faculty Development Program (FDP) on Cloud DevOps & Microservices', date: 'Jul 20-25, 2026', venue: 'Lab 4 (CSE)', dept: 'CSE', coordinators: 'Prof. Nikhil Sen', participants: 65, budget: '₹2.8 Lakhs', status: 'Completed' },
        { id: 'EVT-903', title: 'Smart India Hackathon 2026 Institutional Qualifiers', date: 'May 10, 2026', venue: 'Innovation Hub', dept: 'ALL', coordinators: 'Dr. Rajesh Sharma', participants: 340, budget: '₹4.5 Lakhs', status: 'Completed' }
    ]
};

// DOM INITIALIZATION
document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initCharts();
    switchRole('PRINCIPAL');
    renderPage('dashboard');

    // Global Search keyboard trigger Ctrl+K
    document.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
            e.preventDefault();
            openSearchModal();
        }
        if (e.key === 'Escape') {
            closeSearchModal();
            closeRightDrawer();
        }
    });
});

// ROUTING & NAVIGATION ENGINE
function initNavigation() {
    // Top Nav Links
    document.querySelectorAll('.top-mod-link').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetView = link.dataset.view;
            if (targetView) switchMainView(targetView);
        });
    });

    // Sidebar Items
    document.querySelectorAll('.sidebar-item').forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const targetView = item.dataset.view;
            if (targetView) switchMainView(targetView);
        });
    });
}

function switchMainView(viewId) {
    appState.activeView = viewId;

    // Update top links active state
    document.querySelectorAll('.top-mod-link').forEach(el => {
        el.classList.toggle('active', el.dataset.view === viewId);
    });

    // Update sidebar active state
    document.querySelectorAll('.sidebar-item').forEach(el => {
        el.classList.toggle('active', el.dataset.view === viewId);
    });

    renderPage(viewId);
}

// ROLE SWITCHER ENGINE
function switchRole(roleKey) {
    appState.currentRole = roleKey;
    const selectEl = document.getElementById('roleSelectHeader');
    if (selectEl) selectEl.value = roleKey;

    const roleProfiles = {
        'FACULTY': { name: 'Dr. Rajesh Sharma', role: 'Associate Professor (CSE)', email: 'faculty.cse@college.edu' },
        'HOD': { name: 'Dr. Arvind Kumar', role: 'Head of Department (CSE)', email: 'hod.cse@college.edu' },
        'PRINCIPAL': { name: 'Dr. Rahul Sharma', role: 'Principal & Director', email: 'principal@college.edu' },
        'IQAC': { name: 'Dr. Meenakshi S.', role: 'IQAC Coordinator', email: 'iqac@college.edu' },
        'ADMIN': { name: 'System Administrator', role: 'Super Admin', email: 'admin@college.edu' }
    };

    const prof = roleProfiles[roleKey];
    if (prof) {
        appState.currentUser.name = prof.name;
        appState.currentUser.role = prof.role;
        appState.currentUser.email = prof.email;

        document.getElementById('headerProfileName').innerText = prof.name;
        document.getElementById('headerProfileRole').innerText = prof.role;
    }

    if (appState.activeView === 'dashboard') {
        renderDashboardView();
    }
}

// PAGE RENDER ROUTER
function renderPage(viewId) {
    const mainContainer = document.getElementById('mainContentArea');
    if (!mainContainer) return;

    // Breadcrumb Update
    updateBreadcrumb(viewId);

    switch (viewId) {
        case 'dashboard':
            renderDashboardView();
            break;
        case 'faculty':
        case 'faculty-dir':
            renderFacultyDirectoryView();
            break;
        case 'research':
        case 'publications':
            renderResearchView();
            break;
        case 'students':
        case 'achievements':
            renderStudentsView();
            break;
        case 'events':
        case 'calendar':
            renderEventsView();
            break;
        case 'academics':
        case 'syllabus':
            renderSyllabusView();
            break;
        case 'documents':
        case 'repository':
            renderDocumentsView();
            break;
        case 'reports':
        case 'report-builder':
            renderReportsView();
            break;
        case 'naac':
        case 'criteria':
            renderNaacView();
            break;
        case 'admin':
        case 'departments':
            renderAdminView();
            break;
        default:
            renderDashboardView();
            break;
    }

    // Scroll to top
    mainContainer.scrollTop = 0;
}

function updateBreadcrumb(viewId) {
    const breadcrumbEl = document.getElementById('breadcrumbContainer');
    if (!breadcrumbEl) return;

    const names = {
        'dashboard': 'Dashboard Overview',
        'faculty': 'Faculty Directory',
        'research': 'Research & Publications',
        'students': 'Student Achievements & Placements',
        'events': 'Events & Conferences',
        'academics': 'Academics & Syllabus Tracker',
        'documents': 'Document Repository',
        'reports': 'Report Builder & Analytics',
        'naac': 'NAAC Accreditation Criteria 1–7',
        'admin': 'Administration & Departments'
    };

    const currentName = names[viewId] || 'Overview';
    breadcrumbEl.innerHTML = `
        <a href="#" class="breadcrumb-item" onclick="switchMainView('dashboard')">Home</a>
        <i class="fa-solid fa-chevron-right breadcrumb-separator"></i>
        <span class="breadcrumb-item active">${currentName}</span>
    `;
}

// 1. DASHBOARD VIEW (DYNAMIC FOR 5 ROLES)
function renderDashboardView() {
    const container = document.getElementById('mainContentArea');
    const role = appState.currentRole;

    let roleTitle = `Institution Executive Dashboard`;
    let roleSub = `Institutional Overview • NAAC Accreditation Portal (Grade A++)`;

    if (role === 'FACULTY') {
        roleTitle = `Faculty Workspace — Dr. Rajesh Sharma`;
        roleSub = `Personal Schedule, Assigned Courses, Research & Submissions`;
    } else if (role === 'HOD') {
        roleTitle = `Department Head Workspace — CSE Dept`;
        roleSub = `Department Performance, Faculty Workload, Course Tracking & Evidence Queue`;
    } else if (role === 'IQAC') {
        roleTitle = `IQAC Quality Assurance Cell`;
        roleSub = `Institutional NAAC Cycle 4 Readiness, Audit Verification & SSR Progress`;
    } else if (role === 'ADMIN') {
        roleTitle = `System Administration Panel`;
        roleSub = `System Health, Department Controls, User Management & Audit Logs`;
    }

    container.innerHTML = `
        <div class="page-header-block">
            <div class="page-title-group">
                <h1>${roleTitle}</h1>
                <p>${roleSub}</p>
            </div>
            <div class="header-action-btns">
                <button class="btn btn-secondary" onclick="openRightDrawer('Quick Action', 'Upload Evidence')"><i class="fa-solid fa-cloud-arrow-up"></i> Quick Upload</button>
                <button class="btn btn-primary" onclick="switchMainView('reports')"><i class="fa-solid fa-file-invoice"></i> Generate Report</button>
            </div>
        </div>

        <!-- TOP KPIS GRID -->
        <div class="kpi-row">
            <div class="kpi-card">
                <div class="kpi-header-row">
                    <span class="kpi-title">Total Active Faculty</span>
                    <div class="kpi-icon-box bg-primary-light"><i class="fa-solid fa-user-tie"></i></div>
                </div>
                <div class="kpi-num">246</div>
                <div class="kpi-footer-meta text-success"><i class="fa-solid fa-arrow-up"></i> +12 Ph.D. Faculty Added</div>
            </div>
            <div class="kpi-card">
                <div class="kpi-header-row">
                    <span class="kpi-title">Enrolled Students</span>
                    <div class="kpi-icon-box bg-success-light"><i class="fa-solid fa-user-graduate"></i></div>
                </div>
                <div class="kpi-num">4,280</div>
                <div class="kpi-footer-meta text-success"><i class="fa-solid fa-check"></i> 12 UG & PG Programs</div>
            </div>
            <div class="kpi-card">
                <div class="kpi-header-row">
                    <span class="kpi-title">Scopus Publications (AY 25-26)</span>
                    <div class="kpi-icon-box bg-warning-light"><i class="fa-solid fa-book"></i></div>
                </div>
                <div class="kpi-num">784</div>
                <div class="kpi-footer-meta text-success"><i class="fa-solid fa-arrow-up"></i> +18% Year-on-Year Growth</div>
            </div>
            <div class="kpi-card">
                <div class="kpi-header-row">
                    <span class="kpi-title">NAAC Readiness Score</span>
                    <div class="kpi-icon-box bg-primary-light"><i class="fa-solid fa-award"></i></div>
                </div>
                <div class="kpi-num">91.8%</div>
                <div class="kpi-footer-meta text-primary"><i class="fa-solid fa-shield"></i> Target Grade: A++ (3.75)</div>
            </div>
        </div>

        <!-- DASHBOARD CHARTS & TABLES -->
        <div class="content-grid-2">
            <div class="card">
                <div class="card-header">
                    <span class="card-title-text"><i class="fa-solid fa-chart-line text-primary"></i> Research Publications Trend (2022 – 2026)</span>
                    <span class="status-chip chip-primary">Scopus / Web of Science</span>
                </div>
                <div style="height: 260px;">
                    <canvas id="dashResearchChart"></canvas>
                </div>
            </div>

            <div class="card">
                <div class="card-header">
                    <span class="card-title-text"><i class="fa-solid fa-bell text-warning"></i> Action Required Queue</span>
                    <button class="btn btn-xs btn-secondary" onclick="switchMainView('naac')">View All (7)</button>
                </div>
                <div class="table-wrapper">
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>Item Title</th>
                                <th>Dept</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td><strong>DST Research Grant Sanction Proof</strong></td>
                                <td><span class="status-chip chip-primary">CSE</span></td>
                                <td><button class="btn btn-xs btn-primary" onclick="openRightDrawer('Review Submission', 'DST Grant Proof')">Inspect</button></td>
                            </tr>
                            <tr>
                                <td><strong>IEEE Smart City Hackathon Certs</strong></td>
                                <td><span class="status-chip chip-primary">AIDS</span></td>
                                <td><button class="btn btn-xs btn-primary" onclick="openRightDrawer('Review Submission', 'Hackathon Certs')">Inspect</button></td>
                            </tr>
                            <tr>
                                <td><strong>BOS Curriculum Minutes Approval</strong></td>
                                <td><span class="status-chip chip-neutral">ECE</span></td>
                                <td><button class="btn btn-xs btn-primary" onclick="openRightDrawer('Review Submission', 'BOS Minutes')">Inspect</button></td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>

        <!-- DEPARTMENT COMPARISON GRID -->
        <div class="card">
            <div class="card-header">
                <span class="card-title-text"><i class="fa-solid fa-building-columns text-primary"></i> Department Readiness & Performance Summary</span>
                <button class="btn btn-xs btn-secondary" onclick="switchMainView('admin')">Manage Departments</button>
            </div>
            <div class="table-wrapper">
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Department Name</th>
                            <th>HOD</th>
                            <th>Faculty Count</th>
                            <th>Students</th>
                            <th>Publications</th>
                            <th>NAAC Readiness</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${appState.departments.map(d => `
                            <tr onclick="inspectDepartment('${d.code}')">
                                <td><strong>${d.name} (${d.code})</strong></td>
                                <td>${d.hod}</td>
                                <td>${d.facultyCount}</td>
                                <td>${d.studentCount || 'N/A'}</td>
                                <td>${d.pubs}</td>
                                <td>
                                    <div style="display: flex; align-items: center; gap: 8px;">
                                        <div style="flex:1; height: 6px; background:#e2e8f0; border-radius: 4px; overflow:hidden;">
                                            <div style="width: ${d.readiness}%; height:100%; background: #059669;"></div>
                                        </div>
                                        <strong>${d.readiness}%</strong>
                                    </div>
                                </td>
                                <td><span class="status-chip chip-success">Verified</span></td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        </div>
    `;

    setTimeout(renderDashCharts, 100);
}

function renderDashCharts() {
    const ctx = document.getElementById('dashResearchChart');
    if (ctx) {
        new Chart(ctx, {
            type: 'line',
            data: {
                labels: ['2022', '2023', '2024', '2025', '2026 (YTD)'],
                datasets: [{
                    label: 'Scopus/SCI Publications',
                    data: [320, 480, 610, 740, 784],
                    borderColor: '#2563eb',
                    backgroundColor: 'rgba(37, 99, 235, 0.08)',
                    fill: true,
                    tension: 0.3
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false
            }
        });
    }
}

// 2. FACULTY DIRECTORY VIEW & PROFILE INSPECTION
function renderFacultyDirectoryView() {
    const container = document.getElementById('mainContentArea');
    container.innerHTML = `
        <div class="page-header-block">
            <div class="page-title-group">
                <h1>Faculty Directory & Workload Matrix</h1>
                <p>Complete directory of 246 faculty members across 12 academic departments.</p>
            </div>
            <div class="header-action-btns">
                <button class="btn btn-secondary"><i class="fa-solid fa-download"></i> Export Faculty List</button>
                <button class="btn btn-primary" onclick="alert('Adding new faculty member modal...')"><i class="fa-solid fa-user-plus"></i> Add Faculty</button>
            </div>
        </div>

        <div class="card margin-bottom-md">
            <div class="table-wrapper">
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Faculty Name</th>
                            <th>Department</th>
                            <th>Designation</th>
                            <th>Cabin & Contact</th>
                            <th>Qualifications</th>
                            <th>Publications</th>
                            <th>H-Index</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${appState.facultyList.map(f => `
                            <tr onclick="inspectFacultyProfile('${f.id}')">
                                <td>
                                    <div class="table-row-avatar">
                                        <img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80" class="table-avatar-img">
                                        <div>
                                            <div class="user-name-title">${f.name}</div>
                                            <div class="user-email-sub">${f.email}</div>
                                        </div>
                                    </div>
                                </td>
                                <td><span class="status-chip chip-primary">${f.dept}</span></td>
                                <td>${f.designation}</td>
                                <td>${f.cabin}<br><span class="user-email-sub">${f.phone}</span></td>
                                <td>${f.qualification}</td>
                                <td><strong>${f.pubsCount} Papers</strong></td>
                                <td><span class="status-chip chip-success">h-index: ${f.hIndex}</span></td>
                                <td><button class="btn btn-xs btn-secondary" onclick="inspectFacultyProfile('${f.id}')">View Profile</button></td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        </div>
    `;
}

function inspectFacultyProfile(facId) {
    const f = appState.facultyList.find(x => x.id === facId) || appState.facultyList[0];
    openRightDrawer(`Faculty Profile — ${f.name}`, `
        <div style="text-align: center; margin-bottom: 20px;">
            <img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80" style="width: 80px; height: 80px; border-radius: 50%; object-fit: cover; border: 3px solid #2563eb; margin-bottom: 10px;">
            <h2>${f.name}</h2>
            <p class="text-muted" style="font-size: 13px;">${f.designation} • Dept of ${f.dept}</p>
            <span class="status-chip chip-success" style="margin-top: 6px;">Ph.D. Qualified • ${f.exp} Exp</span>
        </div>

        <div class="profile-tabs">
            <span class="profile-tab-item active">Overview</span>
            <span class="profile-tab-item">Publications (${f.pubsCount})</span>
            <span class="profile-tab-item">Grants</span>
        </div>

        <div style="font-size: 13px;">
            <div style="margin-bottom: 12px;"><strong>Email:</strong> ${f.email}</div>
            <div style="margin-bottom: 12px;"><strong>Phone:</strong> ${f.phone}</div>
            <div style="margin-bottom: 12px;"><strong>Cabin Office:</strong> ${f.cabin}</div>
            <div style="margin-bottom: 12px;"><strong>Subjects Taught:</strong> ${f.subjects}</div>
            <div style="margin-bottom: 12px;"><strong>Extramural Grants:</strong> ${f.grants}</div>
            <div style="margin-bottom: 12px;"><strong>Scopus H-Index:</strong> ${f.hIndex}</div>
        </div>
    `);
}

// 3. RESEARCH & PUBLICATIONS VIEW
function renderResearchView() {
    const container = document.getElementById('mainContentArea');
    container.innerHTML = `
        <div class="page-header-block">
            <div class="page-title-group">
                <h1>Research & Publication Repository</h1>
                <p>Centralized Scopus, SCI, Web of Science indexed journal papers, patents, and extramural grants.</p>
            </div>
            <div class="header-action-btns">
                <button class="btn btn-primary" onclick="openRightDrawer('Add Research Paper', 'Form View')"><i class="fa-solid fa-plus"></i> Submit Paper</button>
            </div>
        </div>

        <div class="card">
            <div class="table-wrapper">
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Publication Title</th>
                            <th>Authors</th>
                            <th>Journal / Conference</th>
                            <th>Indexing</th>
                            <th>Citations</th>
                            <th>Year</th>
                            <th>Dept</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${appState.publications.map(p => `
                            <tr>
                                <td><strong>${p.title}</strong></td>
                                <td>${p.authors}</td>
                                <td>${p.journal}</td>
                                <td><span class="status-chip chip-success">${p.index}</span></td>
                                <td><strong>${p.citations}</strong></td>
                                <td>${p.year}</td>
                                <td><span class="status-chip chip-primary">${p.dept}</span></td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        </div>
    `;
}

// 4. STUDENTS & ACHIEVEMENTS VIEW
function renderStudentsView() {
    const container = document.getElementById('mainContentArea');
    container.innerHTML = `
        <div class="page-header-block">
            <div class="page-title-group">
                <h1>Student Achievements & Placement Records</h1>
                <p>National hackathons, competitive exam ranks, sports awards, and campus placements.</p>
            </div>
        </div>

        <div class="kpi-row">
            <div class="kpi-card">
                <span class="kpi-title">Highest Placement Package</span>
                <div class="kpi-num text-success">₹44.5 LPA</div>
                <span class="kpi-footer-meta">Microsoft IDC Hyderabad</span>
            </div>
            <div class="kpi-card">
                <span class="kpi-title">Average Placement Package</span>
                <div class="kpi-num text-primary">₹9.8 LPA</div>
                <span class="kpi-footer-meta">88.4% Placement Rate</span>
            </div>
            <div class="kpi-card">
                <span class="kpi-title">National Hackathon Winners</span>
                <div class="kpi-num text-warning">28 Teams</div>
                <span class="kpi-footer-meta">SIH & IEEE Competitions</span>
            </div>
            <div class="kpi-card">
                <span class="kpi-title">GATE / GRE Qualified</span>
                <div class="kpi-num text-success">142 Students</div>
                <span class="kpi-footer-meta">Higher Education Progression</span>
            </div>
        </div>
    `;
}

// 5. EVENTS VIEW
function renderEventsView() {
    const container = document.getElementById('mainContentArea');
    container.innerHTML = `
        <div class="page-header-block">
            <div class="page-title-group">
                <h1>Institutional Events & Conferences</h1>
                <p>Symposia, workshops, FDPs, guest lectures, and cultural events with complete documentation.</p>
            </div>
        </div>

        <div class="card">
            <div class="table-wrapper">
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Event Name</th>
                            <th>Date & Venue</th>
                            <th>Department</th>
                            <th>Faculty Coordinators</th>
                            <th>Participants</th>
                            <th>Budget</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${appState.events.map(ev => `
                            <tr>
                                <td><strong>${ev.title}</strong></td>
                                <td>${ev.date}<br><span class="user-email-sub">${ev.venue}</span></td>
                                <td><span class="status-chip chip-primary">${ev.dept}</span></td>
                                <td>${ev.coordinators}</td>
                                <td>${ev.participants} Attendees</td>
                                <td>${ev.budget}</td>
                                <td><span class="status-chip chip-success">${ev.status}</span></td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        </div>
    `;
}

// 6. SYLLABUS TRACKER VIEW
function renderSyllabusView() {
    const container = document.getElementById('mainContentArea');
    container.innerHTML = `
        <div class="page-header-block">
            <div class="page-title-group">
                <h1>Academics & Syllabus Progress Tracker</h1>
                <p>Real-time course progression, unit coverage, and class completion monitoring.</p>
            </div>
        </div>

        <div class="card">
            <div class="table-wrapper">
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Course Code & Title</th>
                            <th>Department</th>
                            <th>Assigned Faculty</th>
                            <th>Completed Hours</th>
                            <th>Units Covered</th>
                            <th>Completion Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td><strong>CS401</strong> Advanced AI Algorithms</td>
                            <td><span class="status-chip chip-primary">CSE</span></td>
                            <td>Dr. K. Verma</td>
                            <td>48 / 52 Hrs</td>
                            <td>4 / 5 Units</td>
                            <td><span class="status-chip chip-success">85% Complete</span></td>
                        </tr>
                        <tr>
                            <td><strong>CS304</strong> Data Structures & Algo</td>
                            <td><span class="status-chip chip-primary">CSE</span></td>
                            <td>Prof. N. Sen</td>
                            <td>28 / 50 Hrs</td>
                            <td>2 / 5 Units</td>
                            <td><span class="status-chip chip-warning">58% Delayed (15%)</span></td>
                        </tr>
                        <tr>
                            <td><strong>AI502</strong> Deep Learning Architectures</td>
                            <td><span class="status-chip chip-primary">AIDS</span></td>
                            <td>Dr. Priya Nair</td>
                            <td>50 / 50 Hrs</td>
                            <td>5 / 5 Units</td>
                            <td><span class="status-chip chip-primary">100% Completed</span></td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    `;
}

// 7. DOCUMENTS VIEW
function renderDocumentsView() {
    const container = document.getElementById('mainContentArea');
    container.innerHTML = `
        <div class="page-header-block">
            <div class="page-title-group">
                <h1>Document Repository (Google Drive Style)</h1>
                <p>Centralized cloud storage for accreditation proofs, audit certificates, and committee meeting minutes.</p>
            </div>
        </div>

        <div class="repo-folder-grid">
            <div class="repo-folder-card">
                <i class="fa-solid fa-folder folder-icon-box"></i>
                <div>
                    <strong>Criterion 1 — Curricular</strong>
                    <div class="user-email-sub">48 Files • 120MB</div>
                </div>
            </div>
            <div class="repo-folder-card">
                <i class="fa-solid fa-folder folder-icon-box"></i>
                <div>
                    <strong>Criterion 2 — Teaching</strong>
                    <div class="user-email-sub">92 Files • 340MB</div>
                </div>
            </div>
            <div class="repo-folder-card">
                <i class="fa-solid fa-folder folder-icon-box"></i>
                <div>
                    <strong>Criterion 3 — Research</strong>
                    <div class="user-email-sub">140 Files • 850MB</div>
                </div>
            </div>
            <div class="repo-folder-card">
                <i class="fa-solid fa-folder folder-icon-box"></i>
                <div>
                    <strong>Criterion 4-7 — Governance</strong>
                    <div class="user-email-sub">115 Files • 620MB</div>
                </div>
            </div>
        </div>
    `;
}

// 8. REPORTS VIEW
function renderReportsView() {
    const container = document.getElementById('mainContentArea');
    container.innerHTML = `
        <div class="page-header-block">
            <div class="page-title-group">
                <h1>Report Builder & Analytics Suite</h1>
                <p>Export official NAAC SSR, AQAR, NIRF, and Department Performance Audit reports in PDF/Excel.</p>
            </div>
        </div>

        <div class="card">
            <h3>Custom Report Generator</h3>
            <p class="text-muted" style="margin-bottom: 16px;">Select report template parameters to compile automated documents.</p>
            <button class="btn btn-primary" onclick="alert('Generating official report draft...')"><i class="fa-solid fa-file-pdf"></i> Generate Official SSR Draft PDF</button>
        </div>
    `;
}

// 9. NAAC MODULE VIEW
function renderNaacView() {
    const container = document.getElementById('mainContentArea');
    container.innerHTML = `
        <div class="page-header-block">
            <div class="page-title-group">
                <h1>NAAC Accreditation Criteria 1–7</h1>
                <p>Institutional quality metrics, key indicators, and evidence verification status.</p>
            </div>
        </div>

        <div class="card">
            <table class="data-table">
                <thead>
                    <tr>
                        <th>Criterion</th>
                        <th>Description</th>
                        <th>Weightage</th>
                        <th>Status</th>
                        <th>Action</th>
                    </tr>
                </thead>
                <tbody>
                    <tr><td><strong>Criterion 1</strong></td><td>Curricular Aspects</td><td>100 Marks</td><td><span class="status-chip chip-success">94% Ready</span></td><td><button class="btn btn-xs btn-secondary">Inspect</button></td></tr>
                    <tr><td><strong>Criterion 2</strong></td><td>Teaching-Learning & Evaluation</td><td>350 Marks</td><td><span class="status-chip chip-success">89% Ready</span></td><td><button class="btn btn-xs btn-secondary">Inspect</button></td></tr>
                    <tr><td><strong>Criterion 3</strong></td><td>Research, Innovations & Extension</td><td>120 Marks</td><td><span class="status-chip chip-success">92% Ready</span></td><td><button class="btn btn-xs btn-secondary">Inspect</button></td></tr>
                    <tr><td><strong>Criterion 4</strong></td><td>Infrastructure & Learning Resources</td><td>100 Marks</td><td><span class="status-chip chip-warning">85% Review</span></td><td><button class="btn btn-xs btn-secondary">Inspect</button></td></tr>
                    <tr><td><strong>Criterion 5</strong></td><td>Student Support & Progression</td><td>130 Marks</td><td><span class="status-chip chip-success">90% Ready</span></td><td><button class="btn btn-xs btn-secondary">Inspect</button></td></tr>
                    <tr><td><strong>Criterion 6</strong></td><td>Governance, Leadership & Management</td><td>100 Marks</td><td><span class="status-chip chip-success">88% Ready</span></td><td><button class="btn btn-xs btn-secondary">Inspect</button></td></tr>
                    <tr><td><strong>Criterion 7</strong></td><td>Institutional Values & Best Practices</td><td>100 Marks</td><td><span class="status-chip chip-success">95% Ready</span></td><td><button class="btn btn-xs btn-secondary">Inspect</button></td></tr>
                </tbody>
            </table>
        </div>
    `;
}

// 10. ADMIN VIEW
function renderAdminView() {
    const container = document.getElementById('mainContentArea');
    container.innerHTML = `
        <div class="page-header-block">
            <div class="page-title-group">
                <h1>Administration & Department Management</h1>
                <p>System configuration, role permissions matrix, user management, and audit logs.</p>
            </div>
        </div>

        <div class="card">
            <h3>Department Master List</h3>
            <div class="table-wrapper" style="margin-top: 12px;">
                <table class="data-table">
                    <thead>
                        <tr><th>Code</th><th>Department Name</th><th>Head of Department</th><th>Faculty</th><th>Students</th></tr>
                    </thead>
                    <tbody>
                        ${appState.departments.map(d => `<tr><td><strong>${d.code}</strong></td><td>${d.name}</td><td>${d.hod}</td><td>${d.facultyCount}</td><td>${d.studentCount}</td></tr>`).join('')}
                    </tbody>
                </table>
            </div>
        </div>
    `;
}

// RIGHT DRAWER HELPERS
function openRightDrawer(title, contentHtml) {
    const drawer = document.getElementById('rightDrawer');
    const titleEl = document.getElementById('drawerTitleText');
    const bodyEl = document.getElementById('drawerBodyContent');

    if (drawer && titleEl && bodyEl) {
        titleEl.innerText = title;
        bodyEl.innerHTML = contentHtml;
        drawer.classList.add('open');
    }
}

function closeRightDrawer() {
    const drawer = document.getElementById('rightDrawer');
    if (drawer) drawer.classList.remove('open');
}

// UNIVERSAL SEARCH MODAL
function openSearchModal() {
    const modal = document.getElementById('searchModal');
    if (modal) {
        modal.classList.remove('hidden');
        document.getElementById('searchInputField').focus();
    }
}

function closeSearchModal() {
    const modal = document.getElementById('searchModal');
    if (modal) modal.classList.add('hidden');
}

function handleLoginSubmit(e) {
    e.preventDefault();
    const roleSelect = document.getElementById('loginRoleSelect').value;
    switchRole(roleSelect);
    document.getElementById('loginPageOverlay').classList.add('hidden');
}

function quickDemoLogin(roleKey) {
    switchRole(roleKey);
    document.getElementById('loginPageOverlay').classList.add('hidden');
}

function inspectDepartment(deptCode) {
    const d = appState.departments.find(x => x.code === deptCode);
    if (!d) return;
    openRightDrawer(`Department Profile — ${d.name}`, `
        <h3>${d.name} (${d.code})</h3>
        <p class="text-muted" style="margin-bottom: 16px;">HOD: ${d.hod}</p>
        <div style="font-size: 13px; display: flex; flex-direction: column; gap: 8px;">
            <div><strong>Faculty Members:</strong> ${d.facultyCount}</div>
            <div><strong>Enrolled Students:</strong> ${d.studentCount}</div>
            <div><strong>Publications (AY 25-26):</strong> ${d.pubs}</div>
            <div><strong>NAAC Readiness Score:</strong> ${d.readiness}%</div>
        </div>
    `);
}
