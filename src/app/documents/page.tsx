'use client';

import React, { useState } from 'react';
import {
  Folder,
  FileText,
  Upload,
  HardDrive,
  ChevronRight,
  ChevronDown,
  FileSpreadsheet,
  CheckCircle2,
  Lock,
} from 'lucide-react';

export default function DocumentsPage() {
  // Pre-Categorization State before Upload
  const [category, setCategory] = useState('Research');
  const [subCategory, setSubCategory] = useState('Publication');
  const [dept, setDept] = useState('CSE');
  const [academicYear, setAcademicYear] = useState('2025-26');
  const [uploadModalOpen, setUploadModalOpen] = useState(false);

  // Folder navigation path
  const [currentPath, setCurrentPath] = useState(['Documents', 'Research', 'Computer Science & Engg', 'AY 2025-26']);

  const categories = [
    { title: 'Academic Documents', files: 142, size: '420 MB', color: 'text-blue-600' },
    { title: 'Research & Publications', files: 280, size: '1.2 GB', color: 'text-emerald-600' },
    { title: 'Events & Conferences', files: 98, size: '850 MB', color: 'text-amber-600' },
    { title: 'Faculty Dossiers', files: 246, size: '640 MB', color: 'text-purple-600' },
    { title: 'Student Achievements', files: 180, size: '510 MB', color: 'text-indigo-600' },
    { title: 'NAAC SSR Audit Reports', files: 64, size: '310 MB', color: 'text-rose-600' },
    { title: 'Certificates & Transcripts', files: 320, size: '940 MB', color: 'text-teal-600' },
    { title: 'BoS Curriculum Templates', files: 45, size: '150 MB', color: 'text-cyan-600' },
    { title: 'Institutional Archives', files: 510, size: '4.8 GB', color: 'text-slate-600' },
  ];

  const filesInPath = [
    { name: 'Scopus_Journal_Paper_Quantum_FL.pdf', category: 'Research > Publication', dept: 'CSE', date: '2026-07-15', size: '3.4 MB' },
    { name: 'DST_Grant_Sanction_Order_2025.pdf', category: 'Research > Grant Sanction', dept: 'CSE', date: '2026-06-10', size: '1.8 MB' },
    { name: 'BoS_Curriculum_Minutes_Approval.pdf', category: 'Academic > BoS Minutes', dept: 'CSE', date: '2026-05-22', size: '2.1 MB' },
    { name: 'ICAAR_2026_Conference_Proceedings.pdf', category: 'Events > Proceedings', dept: 'CSE', date: '2026-04-18', size: '14.5 MB' },
  ];

  return (
    <div className="space-y-5">
      {/* HEADER */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 tracking-tight">Institutional Document Repository (Google Drive Style)</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Strict pre-categorized cloud file system for NAAC, NBA & Autonomous University Audits.
          </p>
        </div>
        <button
          onClick={() => setUploadModalOpen(true)}
          className="px-4 py-1.5 bg-blue-600 text-white text-xs font-bold rounded-lg hover:bg-blue-700 shadow-xs flex items-center gap-1.5"
        >
          <Upload className="w-4 h-4" /> Categorized Upload
        </button>
      </div>

      {/* GOOGLE DRIVE BREADCRUMB PATH */}
      <div className="bg-white border border-slate-200 rounded-xl p-3 shadow-xs flex items-center gap-1 text-xs font-bold text-slate-700">
        <HardDrive className="w-4 h-4 text-blue-600 mr-1" />
        {currentPath.map((item, idx) => (
          <React.Fragment key={idx}>
            <span className="hover:text-blue-600 cursor-pointer">{item}</span>
            {idx < currentPath.length - 1 && <ChevronRight className="w-3.5 h-3.5 text-slate-400" />}
          </React.Fragment>
        ))}
      </div>

      {/* CATEGORY FOLDERS GRID */}
      <div>
        <h3 className="font-extrabold text-xs text-slate-900 uppercase tracking-wider mb-3">Master Repository Categories</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {categories.map((c) => (
            <div
              key={c.title}
              onClick={() => setCurrentPath(['Documents', c.title, 'Dept of CSE', 'AY 2025-26'])}
              className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs hover:border-blue-500 cursor-pointer transition-all flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <Folder className={`w-8 h-8 ${c.color}`} />
                <div>
                  <h4 className="font-bold text-xs text-slate-900 leading-tight">{c.title}</h4>
                  <span className="text-[11px] text-slate-500">{c.files} Files • {c.size}</span>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </div>
          ))}
        </div>
      </div>

      {/* CURRENT FOLDER FILES LIST */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
        <h3 className="font-extrabold text-xs text-slate-900 uppercase tracking-wider border-b border-slate-100 pb-3 mb-3">
          Categorized Files in {currentPath.join(' / ')}
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-3 font-semibold">Document Name</th>
                <th className="py-2.5 px-3 font-semibold">Strict Category Tag</th>
                <th className="py-2.5 px-3 font-semibold">Dept</th>
                <th className="py-2.5 px-3 font-semibold">Date Added</th>
                <th className="py-2.5 px-3 font-semibold">Size</th>
                <th className="py-2.5 px-3 font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filesInPath.map((file, idx) => (
                <tr key={idx} className="hover:bg-slate-50">
                  <td className="py-3 px-3 font-bold text-slate-900 flex items-center gap-2">
                    <FileText className="w-4 h-4 text-blue-600" />
                    <span>{file.name}</span>
                  </td>
                  <td className="py-3 px-3">
                    <span className="px-2 py-0.5 bg-blue-50 text-blue-700 font-extrabold text-[10px] rounded border border-blue-200">
                      {file.category}
                    </span>
                  </td>
                  <td className="py-3 px-3 font-semibold text-slate-700">{file.dept}</td>
                  <td className="py-3 px-3 text-slate-500">{file.date}</td>
                  <td className="py-3 px-3 text-slate-600">{file.size}</td>
                  <td className="py-3 px-3">
                    <button className="px-2.5 py-1 bg-slate-100 hover:bg-blue-50 hover:text-blue-600 text-slate-700 font-bold rounded text-xs">
                      Download
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* PRE-CATEGORIZATION UPLOAD MODAL */}
      {uploadModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white w-[540px] max-w-[95vw] rounded-xl shadow-2xl overflow-hidden border border-slate-200 p-6 space-y-4 text-xs">
            <h2 className="font-extrabold text-sm text-slate-900 border-b border-slate-100 pb-2">
              Categorized Document Upload — Select Path First
            </h2>

            <div className="space-y-3">
              <div>
                <label className="font-bold block mb-1">1. Choose Master Category</label>
                <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full border rounded p-2 text-xs bg-slate-50">
                  <option>Research</option>
                  <option>Academic</option>
                  <option>Events</option>
                  <option>Faculty</option>
                  <option>Students</option>
                  <option>Reports</option>
                  <option>Certificates</option>
                  <option>Templates</option>
                  <option>Archives</option>
                </select>
              </div>

              <div>
                <label className="font-bold block mb-1">2. Choose Sub-Category</label>
                <select value={subCategory} onChange={(e) => setSubCategory(e.target.value)} className="w-full border rounded p-2 text-xs bg-slate-50">
                  <option>Publication Journal Paper</option>
                  <option>Conference Paper</option>
                  <option>Grant Sanction Order</option>
                  <option>BoS Meeting Minutes</option>
                  <option>Syllabus Copy</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold block mb-1">3. Department</label>
                  <select value={dept} onChange={(e) => setDept(e.target.value)} className="w-full border rounded p-2 text-xs bg-slate-50">
                    <option>CSE</option>
                    <option>AIDS</option>
                    <option>IT</option>
                    <option>ECE</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold block mb-1">4. Academic Year</label>
                  <select value={academicYear} onChange={(e) => setAcademicYear(e.target.value)} className="w-full border rounded p-2 text-xs bg-slate-50">
                    <option>AY 2025-26</option>
                    <option>AY 2024-25</option>
                  </select>
                </div>
              </div>

              {/* FILE DROPZONE */}
              <div className="border-2 border-dashed border-blue-300 bg-blue-50/50 p-6 rounded-xl text-center">
                <Upload className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                <div className="font-bold text-slate-900">Drag & Drop Files Here or Browse</div>
                <div className="text-[10px] text-slate-500 mt-1">Destination Path: <strong className="text-blue-700">{category} &gt; {subCategory} &gt; {dept} &gt; {academicYear}</strong></div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button onClick={() => setUploadModalOpen(false)} className="px-3 py-1.5 border rounded font-semibold hover:bg-slate-50">
                Cancel
              </button>
              <button
                onClick={() => {
                  alert(`File uploaded & categorized under ${category} > ${subCategory}!`);
                  setUploadModalOpen(false);
                }}
                className="px-4 py-1.5 bg-blue-600 text-white rounded font-bold hover:bg-blue-700"
              >
                Upload & Categorize
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
