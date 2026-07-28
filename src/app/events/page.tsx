'use client';

import React, { useState, useMemo, useCallback } from 'react';
import { DETAILED_EVENTS, DetailedEvent } from '@/lib/mockData';
import EventWizardModal from '@/components/events/EventWizardModal';
import {
  Calendar,
  Clock,
  List,
  Grid,
  Building2,
  Plus,
  FileSpreadsheet,
  Download,
  Search,
  ChevronRight,
  ChevronDown,
  Folder,
  FileText,
  Users,
  Award,
} from 'lucide-react';
import { useToast } from '@/components/common/Toast';

export default function EventsPage() {
  const { showToast } = useToast();
  const [viewMode, setViewMode] = useState<'calendar' | 'timeline' | 'list' | 'cards' | 'department'>('cards');
  const [eventsList, setEventsList] = useState<DetailedEvent[]>(DETAILED_EVENTS);
  const [isWizardOpen, setIsWizardOpen] = useState(false);

  // Left Tree Explorer State
  const [expandedYear, setExpandedYear] = useState(true);
  const [selectedDeptFilter, setSelectedDeptFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const handleSaveEvent = useCallback((newEvent: DetailedEvent) => {
    setEventsList((prev) => [newEvent, ...prev]);
    showToast('Event Created Successfully', 'success', `${newEvent.name} has been added to the department events registry.`);
  }, [showToast]);

  const openWizard = useCallback(() => setIsWizardOpen(true), []);
  const closeWizard = useCallback(() => setIsWizardOpen(false), []);

  const filteredEvents = useMemo(() => {
    const query = searchQuery.toLowerCase();
    return eventsList.filter((ev) => {
      const matchesDept = selectedDeptFilter === 'ALL' || ev.dept === selectedDeptFilter;
      const matchesSearch = !query ||
        ev.name.toLowerCase().includes(query) ||
        ev.dept.toLowerCase().includes(query);
      return matchesDept && matchesSearch;
    });
  }, [eventsList, selectedDeptFilter, searchQuery]);

  return (
    <div className="space-y-5">
      {/* TOP HEADER TOOLBAR */}
      <div className="flex flex-wrap items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800 gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">Institutional Event Management System</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Manage academic events, FDPs, workshops, hackathons, and NAAC evidence documentation.
          </p>
        </div>

        {/* QUICK ACTIONS */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => showToast('Import Feature Active', 'info', 'CSV/Excel event import parser ready.')}
            className="px-3 py-1.5 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold rounded hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center gap-1.5 text-slate-700 dark:text-slate-200 cursor-pointer"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" /> Import
          </button>
          <button
            onClick={() => showToast('Events Exported', 'success', 'Exported events as PDF/Excel bundle.')}
            className="px-3 py-1.5 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold rounded hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center gap-1.5 text-slate-700 dark:text-slate-200 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" /> Export
          </button>
          <button
            onClick={openWizard}
            className="px-4 py-1.5 bg-blue-600 text-white text-xs font-bold rounded-lg hover:bg-blue-700 shadow-xs flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Add Event (5-Step Wizard)
          </button>
        </div>
      </div>

      {/* VIEW MODES SELECTOR & TOOLBAR */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3 shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs">
        {/* VIEW SWITCHER */}
        <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-lg border border-slate-200 dark:border-slate-700">
          <button
            onClick={() => setViewMode('cards')}
            className={`px-3 py-1 rounded-md font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
              viewMode === 'cards' ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs' : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            <Grid className="w-3.5 h-3.5" /> Cards
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={`px-3 py-1 rounded-md font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
              viewMode === 'list' ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs' : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            <List className="w-3.5 h-3.5" /> List
          </button>
          <button
            onClick={() => setViewMode('calendar')}
            className={`px-3 py-1 rounded-md font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
              viewMode === 'calendar' ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs' : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" /> Calendar
          </button>
          <button
            onClick={() => setViewMode('timeline')}
            className={`px-3 py-1 rounded-md font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
              viewMode === 'timeline' ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs' : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            <Clock className="w-3.5 h-3.5" /> Timeline
          </button>
          <button
            onClick={() => setViewMode('department')}
            className={`px-3 py-1 rounded-md font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
              viewMode === 'department' ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs' : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            <Building2 className="w-3.5 h-3.5" /> Department View
          </button>
        </div>

        {/* SEARCH & FILTERS */}
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
            <input
              type="text"
              placeholder="Search event name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8 pr-3 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded-lg text-xs w-48 outline-none focus:border-blue-500"
            />
          </div>
          <select
            value={selectedDeptFilter}
            onChange={(e) => setSelectedDeptFilter(e.target.value)}
            className="border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 bg-slate-50 dark:bg-slate-800 font-semibold text-slate-700 dark:text-slate-200 outline-none cursor-pointer"
          >
            <option value="ALL">All Departments</option>
            <option value="CSE">Computer Science (CSE)</option>
            <option value="AIDS">AI & Data Science (AIDS)</option>
            <option value="IT">Information Tech (IT)</option>
            <option value="ECE">Electronics (ECE)</option>
          </select>
        </div>
      </div>

      {/* MAIN TWO-PANEL EXPLORER LAYOUT */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-5 items-start">
        {/* LEFT TREE EXPLORER PANEL */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-xs space-y-3">
          <h3 className="font-extrabold text-xs text-slate-900 dark:text-slate-100 uppercase tracking-wider border-b border-slate-100 dark:border-slate-800 pb-2 flex items-center gap-1.5">
            <Folder className="w-4 h-4 text-blue-600 dark:text-blue-400" /> Events Tree Explorer
          </h3>

          <div className="text-xs space-y-1">
            <div>
              <button
                onClick={() => setExpandedYear(!expandedYear)}
                className="flex items-center gap-1.5 font-bold text-slate-800 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400 w-full text-left py-1 cursor-pointer"
              >
                {expandedYear ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                <Folder className="w-3.5 h-3.5 text-amber-500" /> AY 2025-26
              </button>

              {expandedYear && (
                <div className="pl-5 space-y-1 border-l-2 border-slate-100 dark:border-slate-800 ml-1.5 mt-1">
                  <div className="text-slate-600 dark:text-slate-400 font-semibold py-1">↓ August 2026</div>
                  <div className="pl-3 text-slate-500 dark:text-slate-400 space-y-1">
                    <button onClick={() => setSelectedDeptFilter('CSE')} className="block hover:text-blue-600 dark:hover:text-blue-400 text-left cursor-pointer">
                      • Dept of Computer Science (CSE)
                    </button>
                    <button onClick={() => setSelectedDeptFilter('AIDS')} className="block hover:text-blue-600 dark:hover:text-blue-400 text-left cursor-pointer">
                      • Dept of AI & Data Science
                    </button>
                  </div>

                  <div className="text-slate-600 dark:text-slate-400 font-semibold py-1">↓ July 2026</div>
                  <div className="pl-3 text-slate-500 dark:text-slate-400 space-y-1">
                    <button onClick={() => setSelectedDeptFilter('CSE')} className="block hover:text-blue-600 dark:hover:text-blue-400 text-left cursor-pointer">
                      • FDP & Training Workshops
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* MAIN AREA VIEW CONTENT */}
        <div className="lg:col-span-3 space-y-4">
          {/* CARDS VIEW */}
          {viewMode === 'cards' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredEvents.map((ev) => (
                <div
                  key={ev.id}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-xs hover:border-blue-500 dark:hover:border-blue-500 transition-all flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="px-2 py-0.5 bg-blue-50 dark:bg-slate-800 text-blue-700 dark:text-blue-400 font-extrabold text-[10px] rounded border border-blue-200 dark:border-slate-700">
                        {ev.type} • Dept of {ev.dept}
                      </span>
                      <span className="px-2 py-0.5 bg-emerald-50 dark:bg-slate-800 text-emerald-700 dark:text-emerald-400 font-semibold text-[10px] rounded-full border border-emerald-200 dark:border-slate-700">
                        {ev.status}
                      </span>
                    </div>

                    <h3 className="font-extrabold text-sm text-slate-900 dark:text-slate-100 leading-snug">{ev.name}</h3>

                    <div className="text-xs text-slate-500 dark:text-slate-400 space-y-1 pt-1">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        <span>{ev.date} ({ev.month})</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5 text-slate-400" />
                        <span>Coordinators: {ev.facultyCoordinators.join(', ')}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Award className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                        <span className="font-semibold text-slate-700 dark:text-slate-300">{ev.naacCategory}</span>
                      </div>
                    </div>
                  </div>

                  {/* DOCUMENT PROOFS TAGS */}
                  <div className="pt-4 border-t border-slate-100 dark:border-slate-800 mt-4 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1.5 font-bold text-slate-700 dark:text-slate-300">
                      <FileText className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                      <span>{ev.documents.length} Categorized Docs</span>
                    </div>
                    <button
                      onClick={() => showToast('Inspecting Event Details', 'info', `Loaded full dossier for ${ev.name}`)}
                      className="px-3 py-1 bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-slate-700 hover:text-blue-600 dark:hover:text-blue-400 text-slate-700 dark:text-slate-200 font-bold rounded text-xs cursor-pointer"
                    >
                      Inspect Event
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* LIST VIEW */}
          {viewMode === 'list' && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-xs overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="py-2.5 px-3 font-semibold">Event Name</th>
                    <th className="py-2.5 px-3 font-semibold">Department</th>
                    <th className="py-2.5 px-3 font-semibold">Date & Time</th>
                    <th className="py-2.5 px-3 font-semibold">NAAC Category</th>
                    <th className="py-2.5 px-3 font-semibold">Documents</th>
                    <th className="py-2.5 px-3 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredEvents.map((ev) => (
                    <tr key={ev.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                      <td className="py-3 px-3 font-bold text-slate-900 dark:text-slate-100">{ev.name}</td>
                      <td className="py-3 px-3">
                        <span className="px-2 py-0.5 bg-blue-50 dark:bg-slate-800 text-blue-700 dark:text-blue-400 font-bold rounded text-[11px]">
                          {ev.dept}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-slate-600 dark:text-slate-300">{ev.date}</td>
                      <td className="py-3 px-3 text-slate-700 dark:text-slate-300 font-medium">{ev.naacCategory}</td>
                      <td className="py-3 px-3 font-bold text-blue-600 dark:text-blue-400">{ev.documents.length} Uploads</td>
                      <td className="py-3 px-3">
                        <span className="px-2 py-0.5 bg-emerald-50 dark:bg-slate-800 text-emerald-700 dark:text-emerald-400 font-semibold rounded text-[10px]">
                          {ev.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* CALENDAR VIEW */}
          {viewMode === 'calendar' && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-xs">
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-slate-100 mb-3">Academic Events Calendar — August 2026</h3>
              <div className="grid grid-cols-7 gap-2 text-center text-xs font-bold text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800 pb-2">
                <div>SUN</div><div>MON</div><div>TUE</div><div>WED</div><div>THU</div><div>FRI</div><div>SAT</div>
              </div>
              <div className="grid grid-cols-7 gap-2 pt-2 text-xs">
                {Array.from({ length: 31 }).map((_, i) => (
                  <div key={i} className="min-h-16 border border-slate-200 dark:border-slate-800 rounded p-1 bg-slate-50 dark:bg-slate-800/40 flex flex-col justify-between">
                    <span className="font-bold text-slate-400 dark:text-slate-500">{i + 1}</span>
                    {i + 1 === 14 && (
                      <span className="bg-blue-600 text-white text-[9px] font-bold p-1 rounded leading-tight">
                        ICAAR 2026
                      </span>
                    )}
                    {i + 1 === 20 && (
                      <span className="bg-emerald-600 text-white text-[9px] font-bold p-1 rounded leading-tight">
                        DevOps FDP
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TIMELINE VIEW */}
          {viewMode === 'timeline' && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-xs space-y-4">
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-slate-100">Academic Year Event Timeline</h3>
              <div className="border-l-2 border-blue-600 dark:border-blue-400 pl-4 space-y-4 text-xs">
                {filteredEvents.map((ev) => (
                  <div key={ev.id} className="relative">
                    <div className="w-2.5 h-2.5 rounded-full bg-blue-600 dark:bg-blue-400 absolute -left-[21px] top-1" />
                    <div className="font-bold text-slate-900 dark:text-slate-100">{ev.date} — {ev.name}</div>
                    <div className="text-slate-500 dark:text-slate-400">{ev.dept} • {ev.naacCategory}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* DEPARTMENT VIEW */}
          {viewMode === 'department' && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-xs">
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-slate-100 mb-3">Department Event Distribution</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Grouped by 12 Academic Departments.</p>
            </div>
          )}
        </div>
      </div>

      {/* 5-STEP EVENT WIZARD MODAL */}
      <EventWizardModal
        isOpen={isWizardOpen}
        onClose={closeWizard}
        onSave={handleSaveEvent}
      />
    </div>
  );
}
