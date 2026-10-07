'use client';

import React, { useState, useMemo, useCallback } from 'react';
import { DETAILED_EVENTS, DetailedEvent } from '@/lib/mockData';
import EventWizardModal from '@/components/events/EventWizardModal';
import {
  Calendar, Clock, List, FileSpreadsheet, Download, Plus, Search, 
  ChevronRight, ChevronDown, Folder, FileText, Users, Award
} from 'lucide-react';
import { useToast } from '@/components/common/Toast';
import { getEvents, createEvent } from '@/lib/api';

export default function EventsPage() {
  const { showToast } = useToast();
  const [viewMode, setViewMode] = useState<'list' | 'timeline' | 'calendar'>('list');
  const [eventsList, setEventsList] = useState<DetailedEvent[]>(DETAILED_EVENTS);
  const [isWizardOpen, setIsWizardOpen] = useState(false);

  // Load events from backend API
  React.useEffect(() => {
    getEvents().then((data) => {
      if (data && data.length > 0) {
        setEventsList(data);
      }
    }).catch(console.error);
  }, []);

  // Left Tree Explorer State
  const [expandedNodes, setExpandedNodes] = useState<Record<string, boolean>>({
    'ay-25-26': true,
    'aug-26': true,
    'type-fdp': true
  });
  const [selectedDeptFilter, setSelectedDeptFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const toggleNode = (nodeId: string) => {
    setExpandedNodes(prev => ({ ...prev, [nodeId]: !prev[nodeId] }));
  };

  const handleSaveEvent = useCallback(async (newEvent: DetailedEvent) => {
    try {
      const saved = await createEvent(newEvent);
      setEventsList((prev) => [saved || newEvent, ...prev]);
      showToast('Event Created', 'success', `${newEvent.name} synchronized with backend.`);
    } catch (err) {
      setEventsList((prev) => [newEvent, ...prev]);
      showToast('Event Created (Local)', 'info', `${newEvent.name} stored in memory.`);
    }
  }, [showToast]);

  const filteredEvents = useMemo(() => {
    const query = searchQuery.toLowerCase();
    return eventsList.filter((ev) => {
      const matchesDept = selectedDeptFilter === 'ALL' || ev.dept === selectedDeptFilter;
      const matchesSearch = !query || ev.name.toLowerCase().includes(query);
      return matchesDept && matchesSearch;
    });
  }, [eventsList, selectedDeptFilter, searchQuery]);

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">Events & Workshops Registry</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Manage academic events and NAAC evidence documentation.</p>
        </div>
        <div className="flex items-center gap-2">
          <button className="px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-semibold rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors flex items-center gap-2 text-slate-700 dark:text-slate-300">
            <Download className="w-4 h-4" /> Export
          </button>
          <button
            onClick={() => setIsWizardOpen(true)}
            className="px-4 py-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-sm font-bold rounded-lg hover:bg-slate-800 dark:hover:bg-slate-100 transition-colors flex items-center gap-2 shadow-sm"
          >
            <Plus className="w-4 h-4" /> Add Event
          </button>
        </div>
      </div>

      {/* TWO-PANEL EXPLORER LAYOUT */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        
        {/* LEFT TREE EXPLORER */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm sticky top-20">
          
          <div className="relative mb-5">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search event name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 rounded-lg text-sm outline-none focus:border-blue-500 transition-all"
            />
          </div>

          <h3 className="font-bold text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">
            Explorer
          </h3>

          <div className="text-sm space-y-1 font-medium text-slate-700 dark:text-slate-300">
            {/* YEAR NODE */}
            <div>
              <button onClick={() => toggleNode('ay-25-26')} className="flex items-center gap-1.5 w-full text-left py-1.5 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                {expandedNodes['ay-25-26'] ? <ChevronDown className="w-4 h-4 text-slate-400" /> : <ChevronRight className="w-4 h-4 text-slate-400" />}
                <Folder className="w-4 h-4 text-slate-400" /> AY 2025-26
              </button>

              {expandedNodes['ay-25-26'] && (
                <div className="pl-6 space-y-1 border-l border-slate-100 dark:border-slate-800 ml-2 mt-1">
                  
                  {/* MONTH NODE */}
                  <button onClick={() => toggleNode('aug-26')} className="flex items-center gap-1.5 w-full text-left py-1.5 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                    {expandedNodes['aug-26'] ? <ChevronDown className="w-4 h-4 text-slate-400" /> : <ChevronRight className="w-4 h-4 text-slate-400" />}
                    <Folder className="w-4 h-4 text-slate-400" /> August 2026
                  </button>

                  {expandedNodes['aug-26'] && (
                    <div className="pl-6 space-y-1 border-l border-slate-100 dark:border-slate-800 ml-2 mt-1">
                      
                      {/* TYPE NODE */}
                      <button onClick={() => toggleNode('type-fdp')} className="flex items-center gap-1.5 w-full text-left py-1.5 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                        {expandedNodes['type-fdp'] ? <ChevronDown className="w-4 h-4 text-slate-400" /> : <ChevronRight className="w-4 h-4 text-slate-400" />}
                        <Folder className="w-4 h-4 text-slate-400" /> FDPs & Workshops
                      </button>

                      {expandedNodes['type-fdp'] && (
                        <div className="pl-6 space-y-1 border-l border-slate-100 dark:border-slate-800 ml-2 mt-1">
                          
                          {/* DEPT NODES */}
                          <button 
                            onClick={() => setSelectedDeptFilter('CSE')} 
                            className={`block w-full text-left py-1.5 transition-colors ${selectedDeptFilter === 'CSE' ? 'text-blue-600 font-bold' : 'hover:text-blue-600 dark:hover:text-blue-400'}`}
                          >
                            Computer Science (CSE)
                          </button>
                          <button 
                            onClick={() => setSelectedDeptFilter('AIDS')} 
                            className={`block w-full text-left py-1.5 transition-colors ${selectedDeptFilter === 'AIDS' ? 'text-blue-600 font-bold' : 'hover:text-blue-600 dark:hover:text-blue-400'}`}
                          >
                            AI & Data Science
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                  
                </div>
              )}
            </div>
            
            <button 
              onClick={() => setSelectedDeptFilter('ALL')} 
              className={`flex items-center gap-1.5 w-full text-left py-1.5 mt-2 transition-colors ${selectedDeptFilter === 'ALL' ? 'text-blue-600 font-bold' : 'hover:text-blue-600'}`}
            >
              <FileSpreadsheet className="w-4 h-4 text-slate-400" /> View All Events
            </button>
          </div>
        </div>

        {/* RIGHT CONTENT PANEL */}
        <div className="lg:col-span-3 flex flex-col gap-4">
          
          {/* VIEW SWITCHER */}
          <div className="flex items-center gap-2 p-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg w-max border border-slate-200 dark:border-slate-700">
            <button
              onClick={() => setViewMode('list')}
              className={`px-4 py-1.5 rounded-md font-semibold text-sm flex items-center gap-2 transition-colors ${viewMode === 'list' ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm' : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-100'}`}
            >
              <List className="w-4 h-4" /> List
            </button>
            <button
              onClick={() => setViewMode('timeline')}
              className={`px-4 py-1.5 rounded-md font-semibold text-sm flex items-center gap-2 transition-colors ${viewMode === 'timeline' ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm' : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-100'}`}
            >
              <Clock className="w-4 h-4" /> Timeline
            </button>
            <button
              onClick={() => setViewMode('calendar')}
              className={`px-4 py-1.5 rounded-md font-semibold text-sm flex items-center gap-2 transition-colors ${viewMode === 'calendar' ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm' : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-100'}`}
            >
              <Calendar className="w-4 h-4" /> Calendar
            </button>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-sm">
            {/* LIST VIEW */}
            {viewMode === 'list' && (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                    <tr>
                      <th className="py-4 px-6 font-semibold">Event Name</th>
                      <th className="py-4 px-6 font-semibold">Date & Dept</th>
                      <th className="py-4 px-6 font-semibold">NAAC Category</th>
                      <th className="py-4 px-6 font-semibold text-right">Proofs</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50">
                    {filteredEvents.map((ev) => (
                      <tr key={ev.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                        <td className="py-4 px-6">
                          <div className="font-bold text-slate-900 dark:text-slate-100">{ev.name}</div>
                          <div className="text-xs text-slate-500 mt-1 flex items-center gap-2">
                            <span className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 rounded font-medium">{ev.type}</span>
                            <span className={ev.status === 'Completed' ? 'text-emerald-600' : 'text-amber-600'}>{ev.status}</span>
                          </div>
                        </td>
                        <td className="py-4 px-6">
                          <div className="text-slate-900 dark:text-slate-100 font-medium">{ev.date}</div>
                          <div className="text-xs text-slate-500 mt-1">{ev.dept}</div>
                        </td>
                        <td className="py-4 px-6 text-slate-600 dark:text-slate-300 font-medium">{ev.naacCategory}</td>
                        <td className="py-4 px-6 text-right">
                          <button className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded font-semibold text-xs transition-colors">
                            <FileText className="w-3.5 h-3.5" /> {ev.documents.length} Docs
                          </button>
                        </td>
                      </tr>
                    ))}
                    {filteredEvents.length === 0 && (
                      <tr>
                        <td colSpan={4} className="py-12 text-center text-slate-500">
                          No events found matching your current filter.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {/* TIMELINE VIEW */}
            {viewMode === 'timeline' && (
              <div className="p-8">
                <div className="relative border-l-2 border-slate-200 dark:border-slate-800 ml-4 space-y-8">
                  {filteredEvents.map((ev) => (
                    <div key={ev.id} className="relative pl-6">
                      <div className="absolute -left-[9px] top-1.5 w-4 h-4 bg-white dark:bg-slate-900 border-4 border-blue-600 rounded-full" />
                      <div className="font-bold text-slate-900 dark:text-slate-100 text-base">{ev.name}</div>
                      <div className="text-sm font-medium text-blue-600 dark:text-blue-400 mt-1">{ev.date}</div>
                      <div className="text-sm text-slate-500 mt-1">{ev.dept} • {ev.naacCategory}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* CALENDAR VIEW */}
            {viewMode === 'calendar' && (
              <div className="p-6">
                <div className="grid grid-cols-7 gap-px bg-slate-200 dark:bg-slate-800 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800">
                  {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
                    <div key={d} className="bg-slate-50 dark:bg-slate-900 p-3 text-center text-xs font-bold uppercase tracking-wider text-slate-500">
                      {d}
                    </div>
                  ))}
                  {Array.from({ length: 35 }).map((_, i) => (
                    <div key={i} className="bg-white dark:bg-slate-950 p-2 min-h-[100px] border-t border-slate-100 dark:border-slate-800/50">
                      <span className="text-xs font-semibold text-slate-400">{i + 1 <= 31 ? i + 1 : ''}</span>
                      {i + 1 === 14 && (
                        <div className="mt-1 p-1.5 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 border border-blue-100 dark:border-blue-900/50 rounded text-[10px] font-bold leading-tight">
                          ICAAR 2026
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>
        </div>
      </div>

      <EventWizardModal isOpen={isWizardOpen} onClose={() => setIsWizardOpen(false)} onSave={handleSaveEvent} />
    </div>
  );
}
