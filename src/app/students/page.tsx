'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { getStudents, StudentAchievement } from '@/lib/api';
import { Trophy, Folder, Search, Plus, FileText, Image as ImageIcon, CheckCircle2, ChevronRight, ChevronDown, User, FileBadge } from 'lucide-react';

const MOCK_ACHIEVEMENTS: StudentAchievement[] = [
  {
    id: 'ACH-2041',
    student: 'Aman Gupta (CSE, 4th Year)',
    type: 'National Hackathon',
    competition: 'Smart India Hackathon 2024',
    level: 'National Level',
    year: '2024-25',
    dept: 'CSE',
    mentor: 'Dr. Rajesh Sharma',
    status: 'Verified',
    documents: [
      { name: 'SIH_Winner_Certificate.pdf', type: 'Certificate' },
      { name: 'Team_Photo_Stage.jpg', type: 'Photo' },
      { name: 'Project_Code_Report.pdf', type: 'Report' }
    ]
  },
  {
    id: 'ACH-2042',
    student: 'Sneha Reddy (AIDS, 3rd Year)',
    type: 'Placement',
    competition: 'Microsoft IDC On-Campus',
    level: 'Tier-1 Company',
    year: '2024-25',
    dept: 'AIDS',
    mentor: 'Dr. Priya Nair',
    status: 'Verified',
    documents: [
      { name: 'Microsoft_Offer_Letter.pdf', type: 'Offer Letter' },
      { name: 'TPO_Verification.pdf', type: 'Verification' }
    ]
  },
  {
    id: 'ACH-2043',
    student: 'Karan Singh (ME, 4th Year)',
    type: 'Sports',
    competition: 'Inter-University Athletics',
    level: 'State Level',
    year: '2023-24',
    dept: 'ME',
    mentor: 'Prof. Anil Desai',
    status: 'Pending Verification',
    documents: [
      { name: 'Gold_Medal_Certificate.pdf', type: 'Certificate' },
      { name: 'Event_Photos.zip', type: 'Photo' }
    ]
  }
];

export default function StudentsPage() {
  const [browseMode, setBrowseMode] = useState<'Year' | 'Department' | 'Type'>('Year');
  const [selectedFilter, setSelectedFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedRecord, setExpandedRecord] = useState<string | null>(null);
  const [achievementsList, setAchievementsList] = useState<StudentAchievement[]>(MOCK_ACHIEVEMENTS);

  useEffect(() => {
    getStudents().then((data) => {
      if (Array.isArray(data) && data.length > 0) {
        setAchievementsList(data);
      }
    }).catch(console.error);
  }, []);

  const filterOptions = useMemo(() => {
    if (browseMode === 'Year') return ['2024-25', '2023-24', '2022-23'];
    if (browseMode === 'Department') return ['CSE', 'AIDS', 'IT', 'ECE', 'ME'];
    if (browseMode === 'Type') return ['National Hackathon', 'Placement', 'Sports', 'Cultural'];
    return [];
  }, [browseMode]);

  const filteredData = useMemo(() => {
    const query = searchQuery.toLowerCase();
    return achievementsList.filter((item) => {
      let matchesFilter = true;
      if (selectedFilter !== 'ALL') {
        if (browseMode === 'Year') matchesFilter = item.year === selectedFilter;
        if (browseMode === 'Department') matchesFilter = item.dept === selectedFilter;
        if (browseMode === 'Type') matchesFilter = item.type === selectedFilter;
      }
      const matchesSearch = !query || 
        item.student.toLowerCase().includes(query) || 
        item.competition.toLowerCase().includes(query);
      return matchesFilter && matchesSearch;
    });
  }, [browseMode, selectedFilter, searchQuery]);

  return (
    <div className="space-y-5">
      {/* TOP HEADER */}
      <div className="flex flex-wrap items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800 gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">Student Achievements & Placements Explorer</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Browse through NAAC evidence for student progression, competitive exams, sports, and placements.
          </p>
        </div>
        <button className="px-4 py-1.5 bg-blue-600 text-white text-xs font-bold rounded-lg hover:bg-blue-700 shadow-xs flex items-center gap-1.5 cursor-pointer">
          <Plus className="w-4 h-4" /> Add Record
        </button>
      </div>

      {/* BROWSE BY TABS */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3 shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2">
          <span className="font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider text-[11px] pr-2">Browse By:</span>
          {(['Year', 'Department', 'Type'] as const).map((mode) => (
            <button
              key={mode}
              onClick={() => { setBrowseMode(mode); setSelectedFilter('ALL'); }}
              className={`px-3 py-1 rounded-md font-semibold transition-all cursor-pointer ${
                browseMode === mode
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              Browse by {mode}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
            <input
              type="text"
              placeholder="Search student or event..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8 pr-3 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded-lg text-xs w-48 outline-none focus:border-blue-500"
            />
          </div>
        </div>
      </div>

      {/* TWO-PANEL EXPLORER */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-5 items-start">
        
        {/* LEFT TREE EXPLORER */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-xs space-y-3">
          <h3 className="font-extrabold text-xs text-slate-900 dark:text-slate-100 uppercase tracking-wider border-b border-slate-100 dark:border-slate-800 pb-2 flex items-center gap-1.5">
            <Folder className="w-4 h-4 text-blue-600 dark:text-blue-400" /> Hierarchy ({browseMode})
          </h3>

          <div className="text-xs space-y-1">
            <button
              onClick={() => setSelectedFilter('ALL')}
              className={`w-full text-left px-2.5 py-1.5 rounded font-bold cursor-pointer ${
                selectedFilter === 'ALL' ? 'bg-blue-50 dark:bg-slate-800 text-blue-600 dark:text-blue-400' : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              📁 All Records
            </button>
            {filterOptions.map((opt) => (
              <button
                key={opt}
                onClick={() => setSelectedFilter(opt)}
                className={`w-full text-left px-4 py-1.5 rounded text-xs font-semibold cursor-pointer ${
                  selectedFilter === opt ? 'bg-blue-50 dark:bg-slate-800 text-blue-600 dark:text-blue-400' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                • {opt}
              </button>
            ))}
          </div>
        </div>

        {/* RIGHT MAIN RECORDS */}
        <div className="lg:col-span-3 space-y-3">
          {filteredData.map(record => {
            const isExpanded = expandedRecord === record.id;
            return (
              <div key={record.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xs overflow-hidden transition-all">
                {/* RECORD HEADER */}
                <div 
                  onClick={() => setExpandedRecord(isExpanded ? null : record.id)}
                  className="p-4 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50 flex items-center justify-between"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-blue-50 dark:bg-slate-800 flex items-center justify-center">
                      <Trophy className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                    </div>
                    <div>
                      <h4 className="font-extrabold text-sm text-slate-900 dark:text-slate-100">{record.competition}</h4>
                      <p className="text-xs text-slate-500 font-semibold">{record.student}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    {record.status === 'Verified' ? (
                      <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-900/30 px-2 py-0.5 rounded">
                        <CheckCircle2 className="w-3 h-3" /> VERIFIED
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-[10px] font-bold text-amber-600 bg-amber-50 dark:bg-amber-900/30 px-2 py-0.5 rounded">
                        PENDING
                      </span>
                    )}
                    {isExpanded ? <ChevronDown className="w-5 h-5 text-slate-400" /> : <ChevronRight className="w-5 h-5 text-slate-400" />}
                  </div>
                </div>

                {/* RECORD DETAILS (EXPANDED) */}
                {isExpanded && (
                  <div className="p-4 pt-0 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/30">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 py-4 text-xs">
                      <div>
                        <span className="block text-slate-500 font-bold uppercase tracking-wider text-[10px]">Level / Type</span>
                        <span className="font-semibold text-slate-900 dark:text-slate-100">{record.level} • {record.type}</span>
                      </div>
                      <div>
                        <span className="block text-slate-500 font-bold uppercase tracking-wider text-[10px]">Academic Year</span>
                        <span className="font-semibold text-slate-900 dark:text-slate-100">{record.year}</span>
                      </div>
                      <div>
                        <span className="block text-slate-500 font-bold uppercase tracking-wider text-[10px]">Department</span>
                        <span className="font-semibold text-slate-900 dark:text-slate-100">{record.dept}</span>
                      </div>
                      <div>
                        <span className="block text-slate-500 font-bold uppercase tracking-wider text-[10px]">Faculty Mentor</span>
                        <span className="flex items-center gap-1 font-semibold text-blue-600"><User className="w-3 h-3" /> {record.mentor}</span>
                      </div>
                    </div>

                    {/* EVIDENCE DOCUMENTS */}
                    <div className="pt-2">
                      <span className="block text-slate-500 font-bold uppercase tracking-wider text-[10px] mb-2">Attached Evidence Documents</span>
                      <div className="flex flex-wrap gap-2">
                        {record.documents.map((doc: { name: string; type: string }, idx: number) => (
                          <div key={idx} className="flex items-center gap-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-1.5 rounded-lg hover:border-blue-400 cursor-pointer shadow-sm">
                            {doc.type === 'Certificate' || doc.type === 'Offer Letter' ? <FileBadge className="w-4 h-4 text-emerald-500" /> : 
                             doc.type === 'Photo' ? <ImageIcon className="w-4 h-4 text-amber-500" /> : 
                             <FileText className="w-4 h-4 text-blue-500" />}
                            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">{doc.name}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
