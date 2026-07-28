'use client';

import React, { useState, useMemo, useCallback } from 'react';
import {
  Folder,
  FileText,
  Upload,
  HardDrive,
  ChevronRight,
} from 'lucide-react';
import { useToast } from '@/components/common/Toast';

const categories = [
  { title: 'Academic Documents', files: 142, size: '420 MB', color: 'text-blue-600 dark:text-blue-400' },
  { title: 'Research & Publications', files: 280, size: '1.2 GB', color: 'text-emerald-600 dark:text-emerald-400' },
  { title: 'Events & Conferences', files: 98, size: '850 MB', color: 'text-amber-600 dark:text-amber-400' },
  { title: 'Faculty Dossiers', files: 246, size: '640 MB', color: 'text-purple-600 dark:text-purple-400' },
  { title: 'Student Achievements', files: 180, size: '510 MB', color: 'text-indigo-600 dark:text-indigo-400' },
  { title: 'NAAC SSR Audit Reports', files: 64, size: '310 MB', color: 'text-rose-600 dark:text-rose-400' },
  { title: 'Certificates & Transcripts', files: 320, size: '940 MB', color: 'text-teal-600 dark:text-teal-400' },
  { title: 'BoS Curriculum Templates', files: 45, size: '150 MB', color: 'text-cyan-600 dark:text-cyan-400' },
  { title: 'Institutional Archives', files: 510, size: '4.8 GB', color: 'text-slate-600 dark:text-slate-400' },
];

const filesInPath = [
  { name: 'Scopus_Journal_Paper_Quantum_FL.pdf', category: 'Research > Publication', dept: 'CSE', date: '2026-07-15', size: '3.4 MB' },
  { name: 'DST_Grant_Sanction_Order_2025.pdf', category: 'Research > Grant Sanction', dept: 'CSE', date: '2026-06-10', size: '1.8 MB' },
  { name: 'BoS_Curriculum_Minutes_Approval.pdf', category: 'Academic > BoS Minutes', dept: 'CSE', date: '2026-05-22', size: '2.1 MB' },
  { name: 'ICAAR_2026_Conference_Proceedings.pdf', category: 'Events > Proceedings', dept: 'CSE', date: '2026-04-18', size: '14.5 MB' },
];

export default function DocumentsPage() {
  const { showToast } = useToast();
  // Pre-Categorization State before Upload
  const [category, setCategory] = useState('Research');
  const [subCategory, setSubCategory] = useState('Publication');
  const [dept, setDept] = useState('CSE');
  const [academicYear, setAcademicYear] = useState('2025-26');
  const [uploadModalOpen, setUploadModalOpen] = useState(false);

  // Folder navigation path
  const [currentPath, setCurrentPath] = useState(['Documents', 'Research', 'Computer Science & Engg', 'AY 2025-26']);

  const openUploadModal = useCallback(() => setUploadModalOpen(true), []);
  const closeUploadModal = useCallback(() => setUploadModalOpen(false), []);

  const handleCategoryClick = useCallback((title: string) => {
    setCurrentPath(['Documents', title, 'Dept of CSE', 'AY 2025-26']);
  }, []);

  const handleUploadSubmit = useCallback(() => {
    showToast('Document Categorized & Uploaded', 'success', `File saved under ${category} > ${subCategory}`);
    setUploadModalOpen(false);
  }, [category, subCategory, showToast]);

  return (
    <div className="space-y-5">
      {/* HEADER */}
      <div className="flex flex-wrap items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800 gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">Institutional Document Repository (Google Drive Style)</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Strict pre-categorized cloud file system for NAAC, NBA & Autonomous University Audits.
          </p>
        </div>
        <button
          onClick={openUploadModal}
          className="px-4 py-1.5 bg-blue-600 text-white text-xs font-bold rounded-lg hover:bg-blue-700 shadow-xs flex items-center gap-1.5 cursor-pointer"
        >
          <Upload className="w-4 h-4" /> Categorized Upload
        </button>
      </div>

      {/* GOOGLE DRIVE BREADCRUMB PATH */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3 shadow-xs flex items-center gap-1 text-xs font-bold text-slate-700 dark:text-slate-200">
        <HardDrive className="w-4 h-4 text-blue-600 dark:text-blue-400 mr-1" />
        {currentPath.map((item, idx) => (
          <React.Fragment key={idx}>
            <span className="hover:text-blue-600 dark:hover:text-blue-400 cursor-pointer">{item}</span>
            {idx < currentPath.length - 1 && <ChevronRight className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />}
          </React.Fragment>
        ))}
      </div>

      {/* CATEGORY FOLDERS GRID */}
      <div>
        <h3 className="font-extrabold text-xs text-slate-900 dark:text-slate-100 uppercase tracking-wider mb-3">Master Repository Categories</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {categories.map((c) => (
            <div
              key={c.title}
              onClick={() => handleCategoryClick(c.title)}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-xs hover:border-blue-500 cursor-pointer transition-all flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <Folder className={`w-8 h-8 ${c.color}`} />
                <div>
                  <h4 className="font-bold text-xs text-slate-900 dark:text-slate-100 leading-tight">{c.title}</h4>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">{c.files} Files • {c.size}</span>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400 dark:text-slate-500" />
            </div>
          ))}
        </div>
      </div>

      {/* CURRENT FOLDER FILES LIST */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-xs">
        <h3 className="font-extrabold text-xs text-slate-900 dark:text-slate-100 uppercase tracking-wider border-b border-slate-100 dark:border-slate-800 pb-3 mb-3">
          Categorized Files in {currentPath.join(' / ')}
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="py-2.5 px-3 font-semibold">Document Name</th>
                <th className="py-2.5 px-3 font-semibold">Strict Category Tag</th>
                <th className="py-2.5 px-3 font-semibold">Dept</th>
                <th className="py-2.5 px-3 font-semibold">Date Added</th>
                <th className="py-2.5 px-3 font-semibold">Size</th>
                <th className="py-2.5 px-3 font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filesInPath.map((file, idx) => (
                <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                  <td className="py-3 px-3 font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                    <FileText className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                    <span>{file.name}</span>
                  </td>
                  <td className="py-3 px-3">
                    <span className="px-2 py-0.5 bg-blue-50 dark:bg-slate-800 text-blue-700 dark:text-blue-400 font-extrabold text-[10px] rounded border border-blue-200 dark:border-slate-700">
                      {file.category}
                    </span>
                  </td>
                  <td className="py-3 px-3 font-semibold text-slate-700 dark:text-slate-300">{file.dept}</td>
                  <td className="py-3 px-3 text-slate-500 dark:text-slate-400">{file.date}</td>
                  <td className="py-3 px-3 text-slate-600 dark:text-slate-400">{file.size}</td>
                  <td className="py-3 px-3">
                    <button
                      onClick={() => showToast('Downloading Document', 'info', `Downloading ${file.name}`)}
                      className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-slate-700 hover:text-blue-600 dark:hover:text-blue-400 text-slate-700 dark:text-slate-200 font-bold rounded text-xs cursor-pointer"
                    >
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
        <div className="fixed inset-0 z-50 bg-slate-900/60 dark:bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 w-[540px] max-w-[95vw] rounded-xl shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-800 p-6 space-y-4 text-xs">
            <h2 className="font-extrabold text-sm text-slate-900 dark:text-slate-100 border-b border-slate-100 dark:border-slate-800 pb-2">
              Categorized Document Upload — Select Path First
            </h2>

            <div className="space-y-3">
              <div>
                <label className="font-bold block mb-1 text-slate-900 dark:text-slate-100">1. Choose Master Category</label>
                <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full border border-slate-200 dark:border-slate-700 rounded p-2 text-xs bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 cursor-pointer">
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
                <label className="font-bold block mb-1 text-slate-900 dark:text-slate-100">2. Choose Sub-Category</label>
                <select value={subCategory} onChange={(e) => setSubCategory(e.target.value)} className="w-full border border-slate-200 dark:border-slate-700 rounded p-2 text-xs bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 cursor-pointer">
                  <option>Publication Journal Paper</option>
                  <option>Conference Paper</option>
                  <option>Grant Sanction Order</option>
                  <option>BoS Meeting Minutes</option>
                  <option>Syllabus Copy</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold block mb-1 text-slate-900 dark:text-slate-100">3. Department</label>
                  <select value={dept} onChange={(e) => setDept(e.target.value)} className="w-full border border-slate-200 dark:border-slate-700 rounded p-2 text-xs bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 cursor-pointer">
                    <option>CSE</option>
                    <option>AIDS</option>
                    <option>IT</option>
                    <option>ECE</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold block mb-1 text-slate-900 dark:text-slate-100">4. Academic Year</label>
                  <select value={academicYear} onChange={(e) => setAcademicYear(e.target.value)} className="w-full border border-slate-200 dark:border-slate-700 rounded p-2 text-xs bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 cursor-pointer">
                    <option>AY 2025-26</option>
                    <option>AY 2024-25</option>
                  </select>
                </div>
              </div>

              {/* FILE DROPZONE */}
              <div className="border-2 border-dashed border-blue-300 dark:border-slate-700 bg-blue-50/50 dark:bg-slate-800/40 p-6 rounded-xl text-center">
                <Upload className="w-8 h-8 text-blue-600 dark:text-blue-400 mx-auto mb-2" />
                <div className="font-bold text-slate-900 dark:text-slate-100">Drag & Drop Files Here or Browse</div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-1">Destination Path: <strong className="text-blue-700 dark:text-blue-400">{category} &gt; {subCategory} &gt; {dept} &gt; {academicYear}</strong></div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <button onClick={closeUploadModal} className="px-3 py-1.5 border border-slate-200 dark:border-slate-700 rounded font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer">
                Cancel
              </button>
              <button
                onClick={handleUploadSubmit}
                className="px-4 py-1.5 bg-blue-600 text-white rounded font-bold hover:bg-blue-700 cursor-pointer"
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
