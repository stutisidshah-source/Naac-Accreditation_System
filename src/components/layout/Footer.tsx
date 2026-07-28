import React, { memo } from 'react';

const Footer = memo(function Footer() {
  return (
    <footer className="bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 px-6 py-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 mt-auto transition-colors">
      <div>© 2026 NAAC Accreditation Portal • All Rights Reserved</div>
      <div className="flex items-center gap-2">
        <span className="inline-block w-2 h-2 rounded-full bg-emerald-500" />
        <span>ERP System Status: <strong className="text-emerald-600 dark:text-emerald-400">All Systems Operational</strong> | DB v4.2</span>
      </div>
    </footer>
  );
});

export default Footer;
