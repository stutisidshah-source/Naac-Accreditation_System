-- ==============================================================================
-- ACADEMIX NAAC 360™ — COMPLETE SUPABASE POSTGRESQL SCHEMA
-- Ready for 1-Click Run in Supabase SQL Editor (https://supabase.com/dashboard)
-- ==============================================================================

-- 1. DOCUMENTS & EVIDENCE REPOSITORY TABLE
CREATE TABLE IF NOT EXISTS public.documents (
    id VARCHAR(100) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    title VARCHAR(255) NOT NULL,
    academic_year VARCHAR(50) NOT NULL,
    department VARCHAR(50) NOT NULL,
    criterion VARCHAR(50) NOT NULL,
    sub_criterion VARCHAR(255) NOT NULL,
    bucket_path TEXT NOT NULL,
    file_url TEXT,
    size VARCHAR(50),
    file_type VARCHAR(50),
    uploaded_at TIMESTAMPTZ DEFAULT NOW(),
    uploaded_by VARCHAR(255),
    status VARCHAR(50) DEFAULT 'Verified' CHECK (status IN ('Verified', 'Pending Audit', 'Needs Review', 'Approved', 'Rejected')),
    metadata JSONB DEFAULT '{}'::jsonb
);

ALTER TABLE public.documents ADD COLUMN IF NOT EXISTS file_url TEXT;

CREATE INDEX IF NOT EXISTS idx_documents_dept ON public.documents(department);
CREATE INDEX IF NOT EXISTS idx_documents_year ON public.documents(academic_year);
CREATE INDEX IF NOT EXISTS idx_documents_criterion ON public.documents(criterion);

-- 2. FACULTY DIRECTORY TABLE
CREATE TABLE IF NOT EXISTS public.faculty (
    id VARCHAR(100) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    dept VARCHAR(50) NOT NULL,
    designation VARCHAR(100),
    email VARCHAR(255),
    phone VARCHAR(50),
    cabin VARCHAR(50),
    exp VARCHAR(50),
    qualification VARCHAR(100),
    subjects TEXT,
    pubs_count INT DEFAULT 0,
    h_index INT DEFAULT 0,
    grants VARCHAR(100),
    status VARCHAR(50) DEFAULT 'Active',
    avatar TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_faculty_dept ON public.faculty(dept);

-- 3. RESEARCH PUBLICATIONS TABLE (CRITERION 3)
CREATE TABLE IF NOT EXISTS public.research_publications (
    id VARCHAR(100) PRIMARY KEY,
    title TEXT NOT NULL,
    authors TEXT NOT NULL,
    journal TEXT NOT NULL,
    index VARCHAR(100),
    citations INT DEFAULT 0,
    year VARCHAR(20),
    dept VARCHAR(50),
    type VARCHAR(50) CHECK (type IN ('Journal', 'Conference', 'Book Chapter', 'Patent')),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_pubs_dept ON public.research_publications(dept);
CREATE INDEX IF NOT EXISTS idx_pubs_year ON public.research_publications(year);

-- 4. DETAILED EVENTS TABLE
CREATE TABLE IF NOT EXISTS public.events (
    id VARCHAR(100) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    type VARCHAR(100),
    dept VARCHAR(50),
    academic_year VARCHAR(50),
    semester VARCHAR(50),
    month VARCHAR(50),
    date VARCHAR(50),
    time VARCHAR(50),
    venue VARCHAR(255),
    target_audience VARCHAR(50),
    naac_category VARCHAR(100),
    participant_count INT DEFAULT 0,
    budget VARCHAR(50),
    status VARCHAR(50),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_events_dept ON public.events(dept);
CREATE INDEX IF NOT EXISTS idx_events_year ON public.events(academic_year);

-- 5. APPROVAL AUDIT LOG TABLE (MULTI-TIER GOVERNANCE)
CREATE TABLE IF NOT EXISTS public.approval_audit_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    evidence_id VARCHAR(100),
    action_by VARCHAR(255) NOT NULL,
    action VARCHAR(100) NOT NULL,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================
ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.faculty ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.research_publications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.approval_audit_log ENABLE ROW LEVEL SECURITY;

-- Allow public read & authenticated/anon writes for portal operation
DO $$ BEGIN
    CREATE POLICY "Allow public read documents" ON public.documents FOR SELECT USING (true);
    CREATE POLICY "Allow public insert documents" ON public.documents FOR INSERT WITH CHECK (true);
    CREATE POLICY "Allow public update documents" ON public.documents FOR UPDATE USING (true);
    CREATE POLICY "Allow public delete documents" ON public.documents FOR DELETE USING (true);

    CREATE POLICY "Allow public read faculty" ON public.faculty FOR SELECT USING (true);
    CREATE POLICY "Allow public insert faculty" ON public.faculty FOR INSERT WITH CHECK (true);

    CREATE POLICY "Allow public read publications" ON public.research_publications FOR SELECT USING (true);
    CREATE POLICY "Allow public insert publications" ON public.research_publications FOR INSERT WITH CHECK (true);

    CREATE POLICY "Allow public read events" ON public.events FOR SELECT USING (true);
    CREATE POLICY "Allow public insert events" ON public.events FOR INSERT WITH CHECK (true);

    CREATE POLICY "Allow public read audit" ON public.approval_audit_log FOR SELECT USING (true);
    CREATE POLICY "Allow public insert audit" ON public.approval_audit_log FOR INSERT WITH CHECK (true);
EXCEPTION
    WHEN duplicate_object THEN NULL;
END $$;

-- ==============================================================================
-- INITIAL SEED DATA (POPULATES REALISTIC AUDIT EVIDENCE)
-- ==============================================================================
INSERT INTO public.documents (id, name, title, academic_year, department, criterion, sub_criterion, bucket_path, size, file_type, uploaded_at, uploaded_by, status)
VALUES
('DOC-BKT-101', 'IEEE_Transactions_Quantum_Federated_Learning.pdf', 'Quantum Federated Learning for Decentralized Medical Imaging', '2025-26', 'CSE', 'Criterion 3', '3.3.1 Scopus & SCI Journal Publications', '2025-26/CSE/Criterion-3/3.3.1/IEEE_Transactions_Quantum_Federated_Learning.pdf', '3.4 MB', 'PDF', '2026-08-15', 'Dr. Arvind Kumar (HOD CSE)', 'Verified'),
('DOC-BKT-102', 'DST_SERB_Research_Grant_Sanction_Order.pdf', 'DST-SERB Extramural Grant Sanction Order (₹48.5 Lakhs)', '2025-26', 'CSE', 'Criterion 3', '3.1.1 Extramural Research Grants & Sponsoring Agencies', '2025-26/CSE/Criterion-3/3.1.1/DST_SERB_Research_Grant_Sanction_Order.pdf', '1.8 MB', 'PDF', '2026-07-22', 'Dr. Rajesh Sharma', 'Verified'),
('DOC-BKT-103', 'BoS_Computer_Science_Curriculum_Revision_2025.pdf', 'Board of Studies (BoS) Meeting Minutes & Syllabus Revision', '2025-26', 'CSE', 'Criterion 1', '1.1.1 Curriculum Design & Development', '2025-26/CSE/Criterion-1/1.1.1/BoS_Computer_Science_Curriculum_Revision_2025.pdf', '2.1 MB', 'PDF', '2026-06-18', 'Prof. Nikhil Sen', 'Verified'),
('DOC-BKT-104', 'Microsoft_Campus_Placement_Offer_Letters_Batch.pdf', 'Microsoft Tier-1 Campus Placement Offers (₹44 LPA)', '2025-26', 'AIDS', 'Criterion 5', '5.2.1 Campus Placements & Higher Education Progression', '2025-26/AIDS/Criterion-5/5.2.1/Microsoft_Campus_Placement_Offer_Letters_Batch.pdf', '5.2 MB', 'PDF', '2026-08-02', 'Dr. Priya Nair (HOD AIDS)', 'Verified'),
('DOC-BKT-105', 'Smart_India_Hackathon_National_Winners_Certificate.pdf', 'SIH 2024 1st Prize Certificate & Citation Proof', '2024-25', 'CSE', 'Criterion 5', '5.3.1 Sports & Cultural Inter-University Recognitions', '2024-25/CSE/Criterion-5/5.3.1/Smart_India_Hackathon_National_Winners_Certificate.pdf', '4.8 MB', 'PDF', '2025-01-14', 'Prof. Aditi Verma', 'Verified'),
('DOC-BKT-106', 'Campus_Green_Audit_Environmental_Clearance_2025.pdf', 'Institutional Carbon Footprint & Green Audit Report', '2025-26', 'ALL', 'Criterion 7', '7.1.2 Environmental Sustainability & Green Audit Report', '2025-26/ALL/Criterion-7/7.1.2/Campus_Green_Audit_Environmental_Clearance_2025.pdf', '6.5 MB', 'PDF', '2026-05-10', 'Dr. V. K. Murthy (IQAC Coordinator)', 'Verified'),
('DOC-BKT-107', 'DELNET_IEEE_EJournals_Annual_Subscription_Invoice.pdf', 'Central Library DELNET & IEEE Xplore Subscription Invoices', '2025-26', 'ALL', 'Criterion 4', '4.2.2 Library ILMS, E-Journal Subscriptions (DELNET, IEEE)', '2025-26/ALL/Criterion-4/4.2.2/DELNET_IEEE_EJournals_Annual_Subscription_Invoice.pdf', '1.2 MB', 'PDF', '2026-04-12', 'Central Library Chief Librarian', 'Verified')
ON CONFLICT (id) DO NOTHING;

-- ==============================================================================
-- 6. SUPABASE STORAGE BUCKET CONFIGURATION (PHYSICAL FILE STORAGE)
-- ==============================================================================

-- Create the naac-documents storage bucket if it does not exist
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'naac-documents',
    'naac-documents',
    true,
    52428800, -- 50 MB
    ARRAY['application/pdf', 'image/png', 'image/jpeg', 'image/webp', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
)
ON CONFLICT (id) DO UPDATE SET public = true;

-- Storage RLS Policies: Allow public read and upload into naac-documents bucket
DO $$ BEGIN
    DROP POLICY IF EXISTS "Public can view naac-documents" ON storage.objects;
    CREATE POLICY "Public can view naac-documents"
    ON storage.objects FOR SELECT
    USING (bucket_id = 'naac-documents');

    DROP POLICY IF EXISTS "Public can upload naac-documents" ON storage.objects;
    CREATE POLICY "Public can upload naac-documents"
    ON storage.objects FOR INSERT
    WITH CHECK (bucket_id = 'naac-documents');

    DROP POLICY IF EXISTS "Public can update naac-documents" ON storage.objects;
    CREATE POLICY "Public can update naac-documents"
    ON storage.objects FOR UPDATE
    USING (bucket_id = 'naac-documents');

    DROP POLICY IF EXISTS "Public can delete naac-documents" ON storage.objects;
    CREATE POLICY "Public can delete naac-documents"
    ON storage.objects FOR DELETE
    USING (bucket_id = 'naac-documents');
EXCEPTION
    WHEN duplicate_object THEN NULL;
END $$;

-- ==============================================================================
-- 7. DYNAMIC NAAC REGULATORY FRAMEWORK & TAXONOMY (CLOUD ADAPTATION)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.naac_framework_config (
    id VARCHAR(50) PRIMARY KEY,
    framework_name VARCHAR(255) NOT NULL,
    version VARCHAR(50) NOT NULL,
    institution_type VARCHAR(100) DEFAULT 'Autonomous College',
    is_active BOOLEAN DEFAULT true,
    total_weightage INT DEFAULT 1000,
    criteria_weights JSONB NOT NULL,
    taxonomy JSONB NOT NULL,
    last_synced_at TIMESTAMPTZ DEFAULT NOW(),
    updated_by VARCHAR(255) DEFAULT 'System Cloud Sync'
);

ALTER TABLE public.naac_framework_config ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
    CREATE POLICY "Allow public read naac_framework" ON public.naac_framework_config FOR SELECT USING (true);
    CREATE POLICY "Allow public insert naac_framework" ON public.naac_framework_config FOR INSERT WITH CHECK (true);
    CREATE POLICY "Allow public update naac_framework" ON public.naac_framework_config FOR UPDATE USING (true);
EXCEPTION
    WHEN duplicate_object THEN NULL;
END $$;

INSERT INTO public.naac_framework_config (
    id,
    framework_name,
    version,
    institution_type,
    is_active,
    total_weightage,
    criteria_weights,
    taxonomy,
    updated_by
)
VALUES (
    'autonomous-2022',
    'NAAC Manual for Autonomous Colleges (NEP-2020 Aligned)',
    '2022.12',
    'Autonomous College',
    true,
    1000,
    '{
        "Criterion 1": 150,
        "Criterion 2": 300,
        "Criterion 3": 150,
        "Criterion 4": 100,
        "Criterion 5": 100,
        "Criterion 6": 100,
        "Criterion 7": 100
    }'::jsonb,
    '[]'::jsonb,
    'IQAC Director'
)
ON CONFLICT (id) DO UPDATE SET
    total_weightage = EXCLUDED.total_weightage,
    criteria_weights = EXCLUDED.criteria_weights,
    last_synced_at = NOW();


