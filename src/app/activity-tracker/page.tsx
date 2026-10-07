'use client';

import React, { Suspense } from 'react';
import ActivityTrackerDashboard from '@/components/dashboard/ActivityTrackerDashboard';

function ActivityTrackerContent() {
  return (
    <div className="max-w-7xl mx-auto pt-4 pb-16 px-4">
      <ActivityTrackerDashboard />
    </div>
  );
}

export default function ActivityTrackerPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-slate-500">Loading Activity Tracker...</div>}>
      <ActivityTrackerContent />
    </Suspense>
  );
}
