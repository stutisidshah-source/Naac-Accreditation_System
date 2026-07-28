import React from 'react';

export default function Footer() {
  return (
    <footer className="bg-white border-t border-slate-200 px-6 py-3 flex items-center justify-between text-xs text-slate-500">
      <div>© 2026 Apex Institute of Technology & Engineering • All Rights Reserved</div>
      <div className="flex items-center gap-2">
        <span className="inline-block w-2 h-2 rounded-full bg-emerald-500" />
        <span>ERP System Status: <strong className="text-emerald-600">All Systems Operational</strong> | DB v4.2</span>
      </div>
    </footer>
  );
}
