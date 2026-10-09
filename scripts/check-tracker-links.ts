import fs from 'fs';
import { ACTIVITY_RECORDS } from '../src/lib/activityTrackerData';
const docs = JSON.parse(fs.readFileSync('data/documents.json', 'utf8'));
let ok = 0;
for (const r of ACTIVITY_RECORDS) {
  const q = r.proofDoc.name.replace(/\.[^/.]+$/, '').toLowerCase();
  const hit = docs.filter((d: any) =>
    d.academicYear === r.academicYear &&
    (d.department.toLowerCase() === r.department.toLowerCase() || d.department === 'ALL') &&
    d.criterion === r.proofDoc.criterion && d.subCriterion.split(' ')[0] === (r.proofDoc.subCriterion||'').split(' ')[0] &&
    [d.name, d.title, d.subCriterion, d.bucketPath, d.uploadedBy].some((x: string) => x.toLowerCase().replace(/[_.-]+/g, ' ').includes(q.replace(/[_.-]+/g, ' '))));
  const exact = docs.find((d: any) => d.name === r.proofDoc.name);
  const ay = (() => { const [y, m] = r.date.split('-').map(Number); const s = m >= 7 ? y : y - 1; return `${s}-${String((s + 1) % 100).padStart(2, '0')}`; })();
  const flags = [
    hit.length ? '' : 'NO-MATCH-VIA-LINK',
    exact ? '' : 'PROOF-FILE-NOT-IN-REPO',
    exact && exact.academicYear !== r.academicYear ? `YEAR(repo ${exact.academicYear})` : '',
    exact && exact.department !== r.department && exact.department !== 'ALL' ? `DEPT(repo ${exact.department})` : '',
    exact && exact.criterion !== r.proofDoc.criterion ? `CRIT(repo ${exact.criterion})` : '',
    ay !== r.academicYear ? `DATE-SAYS-${ay}` : ''
  ].filter(Boolean);
  if (!flags.length) ok++;
  console.log(r.id.padEnd(8), r.academicYear, r.date, r.department.padEnd(5), r.proofDoc.subCriterion?.split(' ')[0].padEnd(6), flags.join(' | ') || 'ok');
}
console.log(`\n${ok}/${ACTIVITY_RECORDS.length} records fully consistent`);
