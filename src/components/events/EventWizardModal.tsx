'use client';

import React, { useState } from 'react';
import { X, CheckCircle2, Upload, FileText, Sparkles } from 'lucide-react';
import { DetailedEvent, EventDocument } from '@/lib/mockData';
import { ACADEMIC_YEARS, DEPARTMENTS, DEFAULT_CRITERIA } from '@/lib/documentOptions';
import UploadEvidenceModal from '@/components/documents/UploadEvidenceModal';

interface EventWizardModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (newEvent: DetailedEvent) => void;
}

export default function EventWizardModal({ isOpen, onClose, onSave }: EventWizardModalProps) {
  const [step, setStep] = useState(1);

  // Form State
  const [name, setName] = useState('');
  const [type, setType] = useState('Workshop');
  const [dept, setDept] = useState('CSE');
  const [academicYear, setAcademicYear] = useState('2025-26');
  const [semester, setSemester] = useState('Odd');
  const [month, setMonth] = useState('August');
  const [date, setDate] = useState('2026-08-20');
  const [time, setTime] = useState('10:00 AM - 04:00 PM');
  const [venue, setVenue] = useState('Lab 4 (CSE)');

  const [targetAudience, setTargetAudience] = useState<'Student' | 'Faculty' | 'Department' | 'Institution'>('Student');
  const [naacCategory, setNaacCategory] = useState('Criterion 3 (Research & Extension)');
  const [deptCategory, setDeptCategory] = useState('Department Workshop');
  const [activityCategory, setActivityCategory] = useState('Skill Enhancement');
  const [visibility, setVisibility] = useState<'Public' | 'Internal' | 'Restricted'>('Public');

  const [facultyCoordinators, setFacultyCoordinators] = useState('Dr. Arvind Kumar');
  const [studentCoordinators, setStudentCoordinators] = useState('Aman Gupta (4th Yr)');
  const [participantCount, setParticipantCount] = useState(120);
  const [externalGuests, setExternalGuests] = useState('Dr. Ramesh Rao (IIT D)');

  // Documents uploaded
  const [documents, setDocuments] = useState<EventDocument[]>([
    { id: 'DOC-NEW-1', name: 'Event_Official_Brochure.pdf', type: 'Brochure', size: '2.4 MB' }
  ]);
  const [evidenceOpen, setEvidenceOpen] = useState(false);
  const [docTypeSelect, setDocTypeSelect] = useState<'Report' | 'Attendance' | 'Certificate' | 'Brochure' | 'Photos' | 'Videos' | 'Invitation' | 'Budget' | 'Outcome'>('Report');

  if (!isOpen) return null;

  const handleDocUploadSimulated = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const newDoc: EventDocument = {
        id: `DOC-${Date.now()}`,
        name: file.name,
        type: docTypeSelect,
        size: `${(file.size / (1024 * 1024)).toFixed(1)} MB`
      };
      setDocuments([...documents, newDoc]);
    }
  };

  const handleFinish = () => {
    const created: DetailedEvent = {
      id: `EVT-${Date.now()}`,
      name: name || 'New Department Workshop',
      type,
      dept,
      academicYear,
      semester,
      month,
      date,
      time,
      venue,
      targetAudience,
      naacCategory,
      deptCategory,
      activityCategory,
      visibility,
      facultyCoordinators: [facultyCoordinators],
      studentCoordinators: [studentCoordinators],
      participantCount: Number(participantCount),
      externalGuests: [externalGuests],
      budget: '₹1.5 Lakhs',
      documents,
      status: 'Upcoming'
    };

    onSave(created);
    onClose();
  };

  return (
    <>
    <UploadEvidenceModal
      open={evidenceOpen}
      onClose={() => setEvidenceOpen(false)}
      initial={{ year: academicYear, dept, criterion: naacCategory.split(' (')[0] }}
      onStored={({ subCriterion }) => {
        setDocuments(prev => [...prev, {
          id: `DOC-${Date.now()}`,
          name: `NAAC evidence filed under ${subCriterion}`,
          type: docTypeSelect,
          size: 'Repository'
        }]);
      }}
    />
    <div className="fixed inset-0 z-50 bg-slate-900/60 dark:bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 w-[680px] max-w-[95vw] rounded-xl shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-800 flex flex-col max-h-[90vh]">
        {/* WIZARD HEADER */}
        <div className="p-4 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div>
            <h2 className="font-extrabold text-sm text-slate-900 dark:text-slate-100">Add New Event & Achievement — 5-Step Wizard</h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">Step {step} of 5: {step === 1 ? 'Basic Info' : step === 2 ? 'Classification' : step === 3 ? 'Participants' : step === 4 ? 'Categorized Documents' : 'Review & Save'}</p>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* STEP PROGRESS BAR */}
        <div className="flex border-b border-slate-200 dark:border-slate-800 text-[11px] font-bold text-center bg-slate-100/70 dark:bg-slate-800">
          <div className={`flex-1 py-2 ${step >= 1 ? 'bg-blue-600 text-white' : 'text-slate-400 dark:text-slate-500'}`}>1. Basic Info</div>
          <div className={`flex-1 py-2 ${step >= 2 ? 'bg-blue-600 text-white' : 'text-slate-400 dark:text-slate-500'}`}>2. Classification</div>
          <div className={`flex-1 py-2 ${step >= 3 ? 'bg-blue-600 text-white' : 'text-slate-400 dark:text-slate-500'}`}>3. Participants</div>
          <div className={`flex-1 py-2 ${step >= 4 ? 'bg-blue-600 text-white' : 'text-slate-400 dark:text-slate-500'}`}>4. Documents</div>
          <div className={`flex-1 py-2 ${step >= 5 ? 'bg-blue-600 text-white' : 'text-slate-400 dark:text-slate-500'}`}>5. Review</div>
        </div>

        {/* STEP CONTENT BODY */}
        <div className="p-6 overflow-y-auto flex-1 space-y-4 text-xs">
          {step === 1 && (
            <div className="space-y-3">
              <div>
                <label className="font-bold block mb-1 text-slate-900 dark:text-slate-100">Event Name / Title <span className="text-red-500">*</span></label>
                <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. AI & Cloud Architecture Workshop 2026" className="w-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded p-2 text-xs outline-none focus:border-blue-500" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold block mb-1 text-slate-900 dark:text-slate-100">Event Type</label>
                  <select value={type} onChange={(e) => setType(e.target.value)} className="w-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded p-2 text-xs outline-none">
                    <option>Workshop</option>
                    <option>Conference</option>
                    <option>FDP Training</option>
                    <option>Hackathon</option>
                    <option>Guest Lecture</option>
                    <option>Industrial Visit</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold block mb-1 text-slate-900 dark:text-slate-100">Department</label>
                  <select value={dept} onChange={(e) => setDept(e.target.value)} className="w-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded p-2 text-xs outline-none">
                    {DEPARTMENTS.filter(d => d.code !== 'ALL').map(d => <option key={d.code} value={d.code}>{d.name} ({d.code})</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="font-bold block mb-1 text-slate-900 dark:text-slate-100">Academic Year</label>
                  <select value={academicYear} onChange={(e) => setAcademicYear(e.target.value)} className="w-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded p-2 text-xs outline-none">
                    {ACADEMIC_YEARS.map(y => <option key={y}>{y}</option>)}
                  </select>
                </div>
                <div>
                  <label className="font-bold block mb-1 text-slate-900 dark:text-slate-100">Semester</label>
                  <select value={semester} onChange={(e) => setSemester(e.target.value)} className="w-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded p-2 text-xs outline-none">
                    <option>Odd</option>
                    <option>Even</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold block mb-1 text-slate-900 dark:text-slate-100">Month</label>
                  <select value={month} onChange={(e) => setMonth(e.target.value)} className="w-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded p-2 text-xs outline-none">
                    <option>July</option>
                    <option>August</option>
                    <option>September</option>
                    <option>October</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold block mb-1 text-slate-900 dark:text-slate-100">Event Date & Time</label>
                  <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded p-2 text-xs outline-none" />
                </div>
                <div>
                  <label className="font-bold block mb-1 text-slate-900 dark:text-slate-100">Venue Location</label>
                  <input type="text" value={venue} onChange={(e) => setVenue(e.target.value)} className="w-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded p-2 text-xs outline-none" />
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold block mb-1 text-slate-900 dark:text-slate-100">Target Audience</label>
                  <select value={targetAudience} onChange={(e: any) => setTargetAudience(e.target.value)} className="w-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded p-2 text-xs outline-none">
                    <option value="Student">Student Focused</option>
                    <option value="Faculty">Faculty Centric</option>
                    <option value="Department">Departmental</option>
                    <option value="Institution">Institution Level</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold block mb-1 text-slate-900 dark:text-slate-100">NAAC Category</label>
                  <select value={naacCategory} onChange={(e) => setNaacCategory(e.target.value)} className="w-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded p-2 text-xs outline-none">
                    {!DEFAULT_CRITERIA.some(c => `${c.id} (${c.name})` === naacCategory) && <option>{naacCategory}</option>}
                    {DEFAULT_CRITERIA.map(c => <option key={c.id}>{`${c.id} (${c.name})`}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold block mb-1 text-slate-900 dark:text-slate-100">Department Activity Category</label>
                  <input type="text" value={deptCategory} onChange={(e) => setDeptCategory(e.target.value)} className="w-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded p-2 text-xs outline-none" />
                </div>
                <div>
                  <label className="font-bold block mb-1 text-slate-900 dark:text-slate-100">Visibility Level</label>
                  <select value={visibility} onChange={(e: any) => setVisibility(e.target.value)} className="w-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded p-2 text-xs outline-none">
                    <option value="Public">Public (Portal Wide)</option>
                    <option value="Internal">Internal Department Only</option>
                    <option value="Restricted">Restricted Admin Only</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-3">
              <div>
                <label className="font-bold block mb-1 text-slate-900 dark:text-slate-100">Faculty Coordinators</label>
                <input type="text" value={facultyCoordinators} onChange={(e) => setFacultyCoordinators(e.target.value)} placeholder="e.g. Dr. Arvind Kumar, Prof. Nikhil Sen" className="w-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded p-2 text-xs outline-none" />
              </div>
              <div>
                <label className="font-bold block mb-1 text-slate-900 dark:text-slate-100">Student Coordinators</label>
                <input type="text" value={studentCoordinators} onChange={(e) => setStudentCoordinators(e.target.value)} placeholder="e.g. Aman Gupta (4th Yr)" className="w-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded p-2 text-xs outline-none" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold block mb-1 text-slate-900 dark:text-slate-100">Expected Participants Count</label>
                  <input type="number" value={participantCount} onChange={(e) => setParticipantCount(Number(e.target.value))} className="w-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded p-2 text-xs outline-none" />
                </div>
                <div>
                  <label className="font-bold block mb-1 text-slate-900 dark:text-slate-100">External Keynote Guests</label>
                  <input type="text" value={externalGuests} onChange={(e) => setExternalGuests(e.target.value)} className="w-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded p-2 text-xs outline-none" />
                </div>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-4">
              <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 p-3 rounded">
                <label className="font-bold block mb-1 text-slate-900 dark:text-slate-100">Select Document Category Before Uploading:</label>
                <select
                  value={docTypeSelect}
                  onChange={(e: any) => setDocTypeSelect(e.target.value)}
                  className="w-full border border-blue-300 dark:border-slate-600 rounded p-2 text-xs font-semibold bg-white dark:bg-slate-800 text-blue-700 dark:text-blue-400 outline-none"
                >
                  <option value="Report">Report Document</option>
                  <option value="Attendance">Attendance Sheet</option>
                  <option value="Certificate">Certificate Template / Proof</option>
                  <option value="Brochure">Event Brochure / Flyer</option>
                  <option value="Photos">Photo Gallery Archive</option>
                  <option value="Budget">Sanctioned Budget Approval</option>
                  <option value="Outcome">Outcome Summary</option>
                </select>
              </div>

              {/* DRAG AND DROP ZONE */}
              <div className="border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-xl p-6 text-center hover:border-blue-500 bg-slate-50 dark:bg-slate-800/40 cursor-pointer relative">
                <Upload className="w-8 h-8 text-blue-600 dark:text-blue-400 mx-auto mb-2" />
                <div className="font-bold text-slate-900 dark:text-slate-100">Drag & Drop Files Here or Browse Files</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">Files uploaded will be automatically tagged as <strong className="text-blue-600 dark:text-blue-400">{docTypeSelect}</strong></div>
                <input type="file" onChange={handleDocUploadSimulated} className="absolute inset-0 opacity-0 cursor-pointer" />
              </div>

              {/* SAME UPLOAD + AI NAAC MAPPING AS THE DOCUMENT REPOSITORY */}
              <button
                type="button"
                onClick={() => setEvidenceOpen(true)}
                className="w-full flex items-center justify-center gap-2 py-2.5 border border-blue-300 dark:border-blue-800 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 rounded-lg font-bold text-xs hover:bg-blue-100 dark:hover:bg-blue-900/40 transition-colors"
              >
                <Sparkles className="w-4 h-4" /> Upload as NAAC evidence (AI-mapped to the repository)
              </button>

              {/* ATTACHED DOCUMENTS LIST */}
              <div>
                <strong className="block text-slate-900 dark:text-slate-100 mb-2">Categorized Attached Files ({documents.length}):</strong>
                <div className="space-y-2">
                  {documents.map((d) => (
                    <div key={d.id} className="p-2 border border-slate-200 dark:border-slate-800 rounded bg-white dark:bg-slate-800 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                        <div>
                          <div className="font-bold text-slate-900 dark:text-slate-100">{d.name}</div>
                          <div className="text-[10px] text-slate-500 dark:text-slate-400">{d.size}</div>
                        </div>
                      </div>
                      <span className="px-2 py-0.5 bg-blue-50 dark:bg-slate-700 text-blue-700 dark:text-blue-300 font-bold rounded text-[10px] border border-blue-200 dark:border-slate-600">
                        {d.type}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 5 && (
            <div className="space-y-4">
              <div className="bg-blue-50 dark:bg-slate-800/80 border border-blue-200 dark:border-slate-700 rounded-xl p-4 space-y-2 text-xs">
                <h3 className="font-extrabold text-sm text-blue-900 dark:text-blue-300 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-blue-600 dark:text-blue-400" /> Event Summary Preview
                </h3>
                <div className="text-slate-800 dark:text-slate-200"><strong>Event Name:</strong> {name || 'AI & Cloud Architecture Workshop'}</div>
                <div className="text-slate-800 dark:text-slate-200"><strong>Type & Dept:</strong> {type} • Dept of {dept}</div>
                <div className="text-slate-800 dark:text-slate-200"><strong>Academic Year:</strong> AY {academicYear} ({month})</div>
                <div className="text-slate-800 dark:text-slate-200"><strong>NAAC Category:</strong> {naacCategory}</div>
                <div className="text-slate-800 dark:text-slate-200"><strong>Target Audience:</strong> {targetAudience} ({participantCount} Expected)</div>
                <div className="text-slate-800 dark:text-slate-200"><strong>Faculty Coordinators:</strong> {facultyCoordinators}</div>
                <div className="text-slate-800 dark:text-slate-200"><strong>Categorized Files Attached:</strong> {documents.length} File(s) Tagged</div>
              </div>
            </div>
          )}
        </div>

        {/* WIZARD FOOTER CONTROLS */}
        <div className="p-4 bg-slate-50 dark:bg-slate-800/60 border-t border-slate-200 dark:border-slate-800 flex justify-between items-center">
          <button
            onClick={() => setStep(Math.max(1, step - 1))}
            disabled={step === 1}
            className="px-3.5 py-1.5 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold rounded hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 disabled:opacity-40"
          >
            Previous
          </button>
          {step < 5 ? (
            <button
              onClick={() => setStep(step + 1)}
              className="px-4 py-1.5 bg-blue-600 text-white text-xs font-semibold rounded hover:bg-blue-700"
            >
              Next Step →
            </button>
          ) : (
            <button
              onClick={handleFinish}
              className="px-5 py-1.5 bg-emerald-600 text-white text-xs font-bold rounded hover:bg-emerald-700 flex items-center gap-1.5"
            >
              <CheckCircle2 className="w-4 h-4" /> Finalize & Save Event
            </button>
          )}
        </div>
      </div>
    </div>
    </>
  );
}
