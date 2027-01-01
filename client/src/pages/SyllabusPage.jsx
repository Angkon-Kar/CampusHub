// client/src/pages/SyllabusPage.jsx
// Syllabus tracker: pick a department and semester, tick topics as you finish them.
// Everything (selection, ticks, your own topics) is saved in this browser only.
// Single source of truth: granular sub-topics (detailedChecked) drive both views.
import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ChevronDown,
  Plus,
  X,
  ImageDown,
  RotateCcw,
  ShieldCheck,
  ListChecks,
  Loader2,
  Info,
  LayoutList,
  BookOpen,
  Search,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { Modal } from '../components/Modal';
import { EmptyState } from '../components/EmptyState';
import { renderSyllabusReport, downloadCanvas } from '../utils/reportImage';
import { DEPARTMENTS_WITH_SYLLABUS, SEMESTER_COUNT, getSemesterCourses, semesterLabel } from '../constants/syllabusData';

const STORAGE_KEY = 'campushub:syllabus:v1';

const makeInitialData = () => ({
  selection: { department: '', semester: 0 },
  checked: {}, // legacy v1 category ticks (kept untouched as backup after migration)
  detailedChecked: {}, // SINGLE SOURCE OF TRUTH: { "CSE-2": { "CSE-2202": [subTopicId, ...] } }
  custom: {}, // your own topics: { "CSE-2": { "CSE-2202": ["Topic", ...] } }
  focus: {}, // { "CSE-2": ["CSE-2202", ...] } courses you picked for the next exam
  migratedV3: false,
});

const percentOf = (done, total) => (total > 0 ? Math.round((done / total) * 100) : 0);
const barColor = (percent) => (percent >= 70 ? 'bg-emerald-500' : percent >= 40 ? 'bg-amber-500' : 'bg-rose-500');
const textColor = (percent) => (percent >= 70 ? 'text-emerald-600' : percent >= 40 ? 'text-amber-600' : 'text-rose-600');

// Split comma / " & " items without breaking anything inside parentheses (...)
const splitOutsideParens = (text) => {
  const parts = [];
  let buf = '';
  let depth = 0;

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (ch === '(') {
      depth += 1;
      buf += ch;
    } else if (ch === ')') {
      depth = Math.max(0, depth - 1);
      buf += ch;
    } else if (depth === 0 && ch === ',') {
      const part = buf.trim();
      if (part) parts.push(part);
      buf = '';
    } else if (depth === 0 && text.slice(i, i + 3) === ' & ') {
      const part = buf.trim();
      if (part) parts.push(part);
      buf = '';
      i += 2;
    } else {
      buf += ch;
    }
  }

  const last = buf.trim();
  if (last) parts.push(last);
  return parts;
};

// Parse "Unit Title: Sub1, Sub2 & Sub3" into { title, items: ['Sub1', 'Sub2', 'Sub3'] }
const parseTopicGroup = (raw) => {
  const idx = raw.indexOf(': ');
  if (idx > 0 && idx < 80) {
    const title = raw.slice(0, idx).trim();
    const rest = raw.slice(idx + 2).trim();
    const items = splitOutsideParens(rest);
    if (items.length > 0) return { title, items };
  }
  const items = splitOutsideParens(raw);
  return { title: null, items: items.length > 0 ? items : [raw.trim()] };
};

// Build unique keys for granular sub-topics so identical names in different units don't clash
const buildDetailedGroups = (courseTopics, customTopics = []) => {
  const groups = courseTopics.map((raw) => {
    const { title, items } = parseTopicGroup(raw);
    const groupKey = title || raw.slice(0, 32);
    return {
      key: groupKey,
      raw,
      title,
      isCustom: false,
      items: items.map((label, idx) => ({
        id: `${groupKey}::${label}::${idx}`,
        label,
        isCustom: false,
      })),
    };
  });

  if (customTopics.length > 0) {
    groups.push({
      key: '__custom__',
      raw: null,
      title: 'Your added topics',
      isCustom: true,
      items: customTopics.map((label) => ({
        id: `__custom__::${label}`,
        label,
        isCustom: true,
      })),
    });
  }

  return groups;
};

// Checkbox that supports the visual indeterminate (partial) state
const TriCheckbox = ({ checked, indeterminate, onChange, className = '' }) => {
  const ref = useRef(null);
  useEffect(() => {
    if (ref.current) ref.current.indeterminate = Boolean(indeterminate && !checked);
  }, [indeterminate, checked]);
  return <input ref={ref} type="checkbox" checked={checked} onChange={onChange} className={className} />;
};

const ProgressBar = ({ percent, label }) => (
  <div
    className="h-2 rounded-full bg-slate-100 overflow-hidden"
    role="progressbar"
    aria-valuenow={percent}
    aria-valuemin={0}
    aria-valuemax={100}
    aria-label={label}
  >
    <div className={`h-full rounded-full transition-all duration-500 ${barColor(percent)}`} style={{ width: `${percent}%` }} />
  </div>
);

const Chip = ({ active, onClick, children }) => (
  <button
    type="button"
    onClick={onClick}
    aria-pressed={active}
    className={`shrink-0 px-4 py-2 rounded-full text-sm font-medium border transition cursor-pointer ${
      active ? 'bg-slate-900 border-slate-900 text-white shadow-sm' : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50'
    }`}
  >
    {children}
  </button>
);

const CourseCard = ({
  course,
  groups,
  allItemIds,
  doneIds,
  isOpen,
  inFocus,
  onToggleOpen,
  onToggleMany,
  onToggleItem,
  onSetAll,
  onToggleFocus,
  onAddCustom,
  onRemoveCustom,
}) => {
  const [draft, setDraft] = useState('');
  const total = allItemIds.length;
  const done = allItemIds.filter((id) => doneIds.includes(id)).length;
  const percent = percentOf(done, total);

  const submitCustom = (e) => {
    e.preventDefault();
    if (onAddCustom(draft)) setDraft('');
  };

  return (
    <section className="card overflow-hidden">
      <button
        type="button"
        onClick={onToggleOpen}
        aria-expanded={isOpen}
        className="w-full text-left p-4 sm:p-5 flex items-start gap-3 cursor-pointer hover:bg-slate-50/60 transition"
      >
        <div className="min-w-0 flex-1 space-y-2.5">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <span className="chip font-mono">{course.code}</span>
            <h3 className="font-bold text-slate-900 leading-snug">{course.name}</h3>
            <span className="text-xs text-slate-400">{course.credit} cr</span>
          </div>
          <ProgressBar percent={percent} label={`${course.name} progress`} />
          <p className="text-xs text-slate-500">
            {done} of {total} topics done
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className={`text-lg font-extrabold ${textColor(percent)}`}>{percent}%</span>
          <ChevronDown size={18} className={`text-slate-400 transition ${isOpen ? 'rotate-180' : ''}`} />
        </div>
      </button>

      {isOpen && (
        <div className="px-4 sm:px-5 pb-5 border-t border-slate-100 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 pt-4">
            <label className="inline-flex items-center gap-2 text-sm text-slate-600 cursor-pointer">
              <input type="checkbox" checked={inFocus} onChange={onToggleFocus} className="w-4 h-4 rounded border-slate-300 accent-indigo-600" />
              Include in my exam focus
            </label>
            <div className="flex gap-2">
              <button type="button" onClick={() => onSetAll(true)} className="btn-secondary !py-1.5 !text-xs">
                Mark all done
              </button>
              <button type="button" onClick={() => onSetAll(false)} className="btn-secondary !py-1.5 !text-xs">
                Clear
              </button>
            </div>
          </div>

          <ul className="space-y-1.5">
            {groups.map((group) => {
              if (group.isCustom) {
                return group.items.map((item) => {
                  const checked = doneIds.includes(item.id);
                  return (
                    <li key={item.id} className="flex items-center gap-2">
                      <label
                        className={`flex-1 min-w-0 flex items-start gap-3 px-3 py-2.5 rounded-xl border cursor-pointer transition ${
                          checked ? 'bg-emerald-50/60 border-emerald-200' : 'bg-white border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => onToggleItem(item.id)}
                          className="mt-0.5 w-4 h-4 shrink-0 rounded border-slate-300 accent-emerald-600"
                        />
                        <span className={`text-sm leading-snug break-words ${checked ? 'text-slate-500 line-through' : 'text-slate-800'}`}>
                          {item.label}
                          <span className="ml-2 chip !py-0 !text-[10px] align-middle">yours</span>
                        </span>
                      </label>
                      <button
                        type="button"
                        onClick={() => onRemoveCustom(item.label)}
                        aria-label={`Remove your topic ${item.label}`}
                        className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                      >
                        <X size={15} />
                      </button>
                    </li>
                  );
                });
              }

              const childIds = group.items.map((item) => item.id);
              const groupDone = childIds.filter((id) => doneIds.includes(id)).length;
              const groupTotal = childIds.length;
              const allDone = groupTotal > 0 && groupDone === groupTotal;
              const partial = groupDone > 0 && groupDone < groupTotal;

              return (
                <li key={group.key}>
                  <label
                    className={`flex items-start gap-3 px-3 py-2.5 rounded-xl border cursor-pointer transition ${
                      allDone
                        ? 'bg-emerald-50/60 border-emerald-200'
                        : partial
                          ? 'bg-amber-50/40 border-amber-200'
                          : 'bg-white border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <TriCheckbox
                      checked={allDone}
                      indeterminate={partial}
                      onChange={() => onToggleMany(childIds, !allDone)}
                      className="mt-0.5 w-4 h-4 shrink-0 rounded border-slate-300 accent-emerald-600"
                    />
                    <div className="min-w-0 flex-1 flex items-start justify-between gap-2">
                      <span className={`text-sm leading-snug break-words ${allDone ? 'text-slate-500 line-through' : 'text-slate-800'}`}>
                        {group.raw}
                      </span>
                      {groupTotal > 1 && (
                        <span
                          className={`shrink-0 text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                            allDone
                              ? 'bg-emerald-100 text-emerald-700'
                              : partial
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          {groupDone}/{groupTotal}
                        </span>
                      )}
                    </div>
                  </label>
                </li>
              );
            })}
          </ul>

          <form onSubmit={submitCustom} className="flex gap-2">
            <input
              type="text"
              value={draft}
              maxLength={80}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Add your own topic (your teacher may differ from this list)"
              aria-label={`Add a topic to ${course.name}`}
              className="input !py-2"
            />
            <button type="submit" className="btn-secondary !px-3" aria-label="Add topic">
              <Plus size={16} />
            </button>
          </form>
        </div>
      )}
    </section>
  );
};

const DetailedCourseCard = ({
  course,
  groups,
  allItemIds,
  doneIds,
  isOpen,
  inFocus,
  searchQuery,
  onToggleOpen,
  onToggleItem,
  onSetAll,
  onToggleFocus,
  onAddCustom,
  onRemoveCustom,
}) => {
  const [draft, setDraft] = useState('');
  const total = allItemIds.length;
  const done = allItemIds.filter((id) => doneIds.includes(id)).length;
  const percent = percentOf(done, total);

  const visibleGroups = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return groups;
    return groups
      .map((group) => {
        const titleMatches = group.title?.toLowerCase().includes(q) || course.code.toLowerCase().includes(q) || course.name.toLowerCase().includes(q);
        const filteredItems = titleMatches ? group.items : group.items.filter((item) => item.label.toLowerCase().includes(q));
        return filteredItems.length > 0 ? { ...group, items: filteredItems } : null;
      })
      .filter(Boolean);
  }, [groups, searchQuery, course.code, course.name]);

  const submitCustom = (e) => {
    e.preventDefault();
    if (onAddCustom(draft)) setDraft('');
  };

  return (
    <section className="card overflow-hidden">
      <button
        type="button"
        onClick={onToggleOpen}
        aria-expanded={isOpen}
        className="w-full text-left p-4 sm:p-5 flex items-start gap-3 cursor-pointer hover:bg-slate-50/60 transition"
      >
        <div className="min-w-0 flex-1 space-y-2.5">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <span className="chip font-mono">{course.code}</span>
            <h3 className="font-bold text-slate-900 leading-snug">{course.name}</h3>
            <span className="text-xs text-slate-400">{course.credit} cr</span>
          </div>
          <ProgressBar percent={percent} label={`${course.name} detailed progress`} />
          <p className="text-xs text-slate-500">
            {done} of {total} topics done &middot; {groups.length} section{groups.length === 1 ? '' : 's'}
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className={`text-lg font-extrabold ${textColor(percent)}`}>{percent}%</span>
          <ChevronDown size={18} className={`text-slate-400 transition ${isOpen ? 'rotate-180' : ''}`} />
        </div>
      </button>

      {isOpen && (
        <div className="px-4 sm:px-5 pb-5 border-t border-slate-100 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 pt-4">
            <label className="inline-flex items-center gap-2 text-sm text-slate-600 cursor-pointer">
              <input type="checkbox" checked={inFocus} onChange={onToggleFocus} className="w-4 h-4 rounded border-slate-300 accent-indigo-600" />
              Include in my exam focus
            </label>
            <div className="flex gap-2">
              <button type="button" onClick={() => onSetAll(true)} className="btn-secondary !py-1.5 !text-xs">
                Mark all done
              </button>
              <button type="button" onClick={() => onSetAll(false)} className="btn-secondary !py-1.5 !text-xs">
                Clear
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {visibleGroups.map((group) => {
              const groupDone = group.items.filter((item) => doneIds.includes(item.id)).length;
              return (
                <div key={group.key} className="space-y-2">
                  {group.title && (
                    <div className="flex items-center justify-between gap-2 px-1">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">{group.title}</h4>
                      <span className="text-xs font-semibold text-slate-400">
                        {groupDone}/{group.items.length}
                      </span>
                    </div>
                  )}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    {group.items.map((item) => {
                      const checked = doneIds.includes(item.id);
                      return (
                        <div key={item.id} className="flex items-center gap-1.5">
                          <label
                            className={`flex-1 min-w-0 flex items-start gap-2.5 px-3 py-2 rounded-xl border cursor-pointer transition ${
                              checked ? 'bg-emerald-50/60 border-emerald-200' : 'bg-white border-slate-200 hover:border-slate-300'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => onToggleItem(item.id)}
                              className="mt-0.5 w-4 h-4 shrink-0 rounded border-slate-300 accent-emerald-600"
                            />
                            <span className={`text-sm leading-snug break-words ${checked ? 'text-slate-500 line-through' : 'text-slate-800'}`}>
                              {item.label}
                              {item.isCustom && <span className="ml-1.5 chip !py-0 !text-[10px] align-middle">yours</span>}
                            </span>
                          </label>
                          {item.isCustom && (
                            <button
                              type="button"
                              onClick={() => onRemoveCustom(item.label)}
                              aria-label={`Remove your topic ${item.label}`}
                              className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer shrink-0"
                            >
                              <X size={14} />
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          <form onSubmit={submitCustom} className="flex gap-2">
            <input
              type="text"
              value={draft}
              maxLength={80}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Add your own sub-topic (e.g. Dijkstra, A* Search)"
              aria-label={`Add a topic to ${course.name}`}
              className="input !py-2"
            />
            <button type="submit" className="btn-secondary !px-3" aria-label="Add topic">
              <Plus size={16} />
            </button>
          </form>
        </div>
      )}
    </section>
  );
};

export const SyllabusPage = () => {
  const [data, setData] = useLocalStorage(STORAGE_KEY, makeInitialData);
  const [openCodes, setOpenCodes] = useState([]);
  const [viewMode, setViewMode] = useState('courses'); // 'courses' | 'topics'
  const [topicSearch, setTopicSearch] = useState('');
  const [resetOpen, setResetOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  // One-time safe migration: convert legacy category ticks (`data.checked`)
  // into granular sub-topic ticks (`data.detailedChecked`) so nobody loses progress.
  // Legacy `data.checked` is kept untouched as a backup.
  useEffect(() => {
    if (data.migratedV3) return;

    setData((prev) => {
      if (prev.migratedV3) return prev;

      const legacyChecked = prev.checked ?? {};
      const nextDetailed = { ...(prev.detailedChecked ?? {}) };

      Object.entries(legacyChecked).forEach(([semKey, coursesMap]) => {
        const dashIdx = semKey.lastIndexOf('-');
        if (dashIdx <= 0) return;
        const dept = semKey.slice(0, dashIdx);
        const sem = Number(semKey.slice(dashIdx + 1));
        if (!dept || !sem) return;

        const semCourses = getSemesterCourses(dept, sem);
        const courseByCode = Object.fromEntries(semCourses.map((c) => [c.code, c]));
        const nextSemMap = { ...(nextDetailed[semKey] ?? {}) };

        Object.entries(coursesMap ?? {}).forEach(([code, tickedList]) => {
          if (!Array.isArray(tickedList) || tickedList.length === 0) return;
          const courseObj = courseByCode[code];
          const customTopics = prev.custom?.[semKey]?.[code] ?? [];
          const groups = buildDetailedGroups(courseObj?.topics ?? [], customTopics);
          const merged = new Set(nextSemMap[code] ?? []);

          tickedList.forEach((legacyLabel) => {
            const matchedGroup = groups.find((g) => !g.isCustom && g.raw === legacyLabel);
            if (matchedGroup) {
              matchedGroup.items.forEach((item) => merged.add(item.id));
            } else if (customTopics.includes(legacyLabel)) {
              merged.add(`__custom__::${legacyLabel}`);
            }
          });

          nextSemMap[code] = Array.from(merged);
        });

        nextDetailed[semKey] = nextSemMap;
      });

      return { ...prev, detailedChecked: nextDetailed, migratedV3: true };
    });
  }, [data.migratedV3, setData]);

  const { department, semester } = data.selection;
  const hasSelection = Boolean(department) && semester > 0;
  const semKey = `${department}-${semester}`;

  const select = (changes) => {
    setOpenCodes([]);
    setTopicSearch('');
    setData((prev) => ({ ...prev, selection: { ...prev.selection, ...changes } }));
  };

  // Single source of truth: every course computes progress from `detailedChecked`
  const courses = useMemo(() => {
    if (!hasSelection) return [];
    return getSemesterCourses(department, semester).map((course) => {
      const own = data.custom?.[semKey]?.[course.code] ?? [];
      const groups = buildDetailedGroups(course.topics, own);
      const allItemIds = groups.flatMap((g) => g.items.map((item) => item.id));
      const doneIds = data.detailedChecked?.[semKey]?.[course.code] ?? [];
      const done = allItemIds.filter((id) => doneIds.includes(id)).length;
      const total = allItemIds.length;
      const existingLabels = [...course.topics, ...own];

      return {
        course,
        groups,
        allItemIds,
        doneIds,
        done,
        total,
        percent: percentOf(done, total),
        existingLabels,
      };
    });
  }, [hasSelection, department, semester, semKey, data.custom, data.detailedChecked]);

  const overall = useMemo(() => {
    const done = courses.reduce((sum, c) => sum + c.done, 0);
    const total = courses.reduce((sum, c) => sum + c.total, 0);
    return { done, total, percent: percentOf(done, total) };
  }, [courses]);

  const focusCodes = useMemo(() => data.focus?.[semKey] ?? [], [data.focus, semKey]);
  const focusStats = useMemo(() => {
    const picked = courses.filter(({ course }) => focusCodes.includes(course.code));
    const done = picked.reduce((sum, c) => sum + c.done, 0);
    const total = picked.reduce((sum, c) => sum + c.total, 0);
    return { count: picked.length, done, total, percent: percentOf(done, total) };
  }, [courses, focusCodes]);

  const isDetailed = viewMode === 'topics';

  const filteredDetailedCourses = useMemo(() => {
    const q = topicSearch.trim().toLowerCase();
    if (!q) return courses;
    return courses.filter(({ course, groups }) => {
      if (course.code.toLowerCase().includes(q) || course.name.toLowerCase().includes(q)) return true;
      return groups.some(
        (g) => g.title?.toLowerCase().includes(q) || g.items.some((item) => item.label.toLowerCase().includes(q))
      );
    });
  }, [courses, topicSearch]);

  // ---- updates (immutable, so React and localStorage both see the change)
  const updateNested = (field, code, updater) =>
    setData((prev) => ({
      ...prev,
      [field]: {
        ...(prev[field] ?? {}),
        [semKey]: { ...(prev[field]?.[semKey] ?? {}), [code]: updater(prev[field]?.[semKey]?.[code] ?? []) },
      },
    }));

  const toggleItem = (code, id) =>
    updateNested('detailedChecked', code, (list) => (list.includes(id) ? list.filter((item) => item !== id) : [...list, id]));

  const toggleMany = (code, ids, shouldCheck) =>
    updateNested('detailedChecked', code, (list) => {
      const set = new Set(list);
      ids.forEach((id) => {
        if (shouldCheck) set.add(id);
        else set.delete(id);
      });
      return Array.from(set);
    });

  const setAll = (code, allItemIds, value) => updateNested('detailedChecked', code, () => (value ? allItemIds : []));

  const addCustom = (code, rawText, existingLabels) => {
    const text = rawText.trim().slice(0, 80);
    if (!text) return false;
    if (existingLabels.some((label) => label.toLowerCase() === text.toLowerCase())) {
      toast.error('This topic is already in the list.');
      return false;
    }
    updateNested('custom', code, (list) => [...list, text]);
    return true;
  };

  const removeCustom = (code, topic) => {
    updateNested('custom', code, (list) => list.filter((item) => item !== topic));
    updateNested('detailedChecked', code, (list) => list.filter((id) => id !== `__custom__::${topic}`));
  };

  const toggleFocus = (code) =>
    setData((prev) => {
      const current = prev.focus?.[semKey] ?? [];
      return { ...prev, focus: { ...(prev.focus ?? {}), [semKey]: current.includes(code) ? current.filter((c) => c !== code) : [...current, code] } };
    });

  const toggleOpen = (code) => setOpenCodes((prev) => (prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]));

  const resetProgress = () => {
    setData((prev) => ({ ...prev, detailedChecked: { ...(prev.detailedChecked ?? {}), [semKey]: {} } }));
    setResetOpen(false);
    toast.success('Progress for this semester was cleared.');
  };

  const saveImage = async () => {
    setBusy(true);
    try {
      const canvas = await renderSyllabusReport({
        department,
        semesterLabel: semesterLabel(semester),
        overall,
        focus: focusStats.count > 0 ? focusStats : null,
        courses: courses.map(({ course, done, total, percent }) => ({
          code: course.code,
          name: course.name,
          done,
          total,
          percent,
        })),
      });
      await downloadCanvas(canvas, `syllabus-${department}-semester-${semester}.png`);
      toast.success('Progress image saved.');
    } catch (error) {
      toast.error(error.message || 'Could not create the image.');
    } finally {
      setBusy(false);
    }
  };

  const allExpanded = courses.length > 0 && openCodes.length === courses.length;

  return (
    <div>
      <section className="relative overflow-hidden border-b border-slate-200/70 bg-gradient-to-b from-white via-white to-indigo-50/40">
        <div className="bg-dots absolute inset-0" aria-hidden="true" />
        <div className="relative max-w-5xl mx-auto px-4 sm:px-6 pt-10 pb-8 sm:pt-14 sm:pb-10">
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">Syllabus Tracker</h1>
            <p className="mt-3 text-slate-500 max-w-2xl leading-relaxed">
              Choose your department and semester, then tick each topic when you finish it. See how much of every course, and of the whole
              semester, is covered before the exam.
            </p>
            <p className="mt-3 inline-flex items-center gap-2 text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-full px-3 py-1.5">
              <ShieldCheck size={14} /> Saved only in this browser. Nothing is sent to any server.
            </p>
          </motion.div>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {/* Pickers */}
        <div className="card p-4 sm:p-5 space-y-4">
          <div>
            <p className="text-sm font-medium text-slate-700 mb-2">1. Department</p>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Department">
              {DEPARTMENTS_WITH_SYLLABUS.map((item) => (
                <Chip key={item} active={department === item} onClick={() => select({ department: item })}>
                  {item}
                </Chip>
              ))}
            </div>
          </div>
          <div>
            <p className="text-sm font-medium text-slate-700 mb-2">2. Semester</p>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Semester">
              {Array.from({ length: SEMESTER_COUNT }, (_, i) => i + 1).map((item) => (
                <Chip key={item} active={semester === item} onClick={() => select({ semester: item })}>
                  Semester {item}
                </Chip>
              ))}
            </div>
          </div>
        </div>

        {!hasSelection && (
          <EmptyState variant="search" title="Pick a department and a semester" text="The syllabus for your choice appears here. Your choice and your ticks are remembered on this device." />
        )}

        {hasSelection && (
          <>
            <div role="note" className="flex items-start gap-2.5 p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-sm text-amber-900">
              <Info size={17} className="mt-0.5 shrink-0" />
              <p>
                This is a starter list of typical topics. Your teacher or college may use a different one, so check the official syllabus and
                use &quot;Add your own topic&quot; inside any course.
              </p>
            </div>

            {/* Overall progress (always identical across both views) */}
            <section className="card p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-sm text-slate-500">
                    {department} &middot; {semesterLabel(semester)}
                  </p>
                  <p className="mt-1 text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900">
                    <span className={textColor(overall.percent)}>{overall.percent}%</span>
                    <span className="text-base sm:text-lg font-semibold text-slate-400 ml-2">of the semester covered</span>
                  </p>
                  <p className="text-sm text-slate-500 mt-1">
                    {overall.done} of {overall.total} topics in {courses.length} courses
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={saveImage} disabled={busy} className="btn-primary">
                    {busy ? <Loader2 size={16} className="animate-spin" /> : <ImageDown size={16} />} Save as image
                  </button>
                  <button type="button" onClick={() => setResetOpen(true)} className="btn-secondary">
                    <RotateCcw size={15} /> Reset ticks
                  </button>
                </div>
              </div>
              <ProgressBar percent={overall.percent} label="Whole semester progress" />

              {focusStats.count > 0 && (
                <div className="rounded-xl bg-indigo-50/60 border border-indigo-100 px-4 py-3 flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm text-indigo-900 inline-flex items-center gap-2">
                    <ListChecks size={16} /> Exam focus: {focusStats.count} course{focusStats.count === 1 ? '' : 's'} selected
                  </p>
                  <p className="text-sm font-bold text-indigo-700">
                    {focusStats.percent}% covered ({focusStats.done}/{focusStats.total} topics)
                  </p>
                </div>
              )}
            </section>

            {/* View mode toggle */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div
                role="tablist"
                aria-label="Syllabus view mode"
                className="inline-flex p-1 rounded-xl bg-slate-100 border border-slate-200/80"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={viewMode === 'courses'}
                  onClick={() => setViewMode('courses')}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-semibold transition cursor-pointer ${
                    viewMode === 'courses'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <BookOpen size={15} />
                  By category
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={viewMode === 'topics'}
                  onClick={() => setViewMode('topics')}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-semibold transition cursor-pointer ${
                    viewMode === 'topics'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <LayoutList size={15} />
                  In details by topics
                </button>
              </div>

              <button
                type="button"
                onClick={() => setOpenCodes(allExpanded ? [] : courses.map(({ course }) => course.code))}
                className="btn-secondary !py-1.5 !text-xs"
              >
                {allExpanded ? 'Collapse all' : 'Expand all'}
              </button>
            </div>

            {viewMode === 'courses' ? (
              /* Courses (category-wise accordion synced to sub-topics) */
              <div className="space-y-4">
                {courses.map(({ course, groups, allItemIds, doneIds, existingLabels }) => (
                  <CourseCard
                    key={course.code}
                    course={course}
                    groups={groups}
                    allItemIds={allItemIds}
                    doneIds={doneIds}
                    isOpen={openCodes.includes(course.code)}
                    inFocus={focusCodes.includes(course.code)}
                    onToggleOpen={() => toggleOpen(course.code)}
                    onToggleMany={(ids, shouldCheck) => toggleMany(course.code, ids, shouldCheck)}
                    onToggleItem={(id) => toggleItem(course.code, id)}
                    onSetAll={(value) => setAll(course.code, allItemIds, value)}
                    onToggleFocus={() => toggleFocus(course.code)}
                    onAddCustom={(text) => addCustom(course.code, text, existingLabels)}
                    onRemoveCustom={(topic) => removeCustom(course.code, topic)}
                  />
                ))}
              </div>
            ) : (
              /* Courses with granular sub-topics split out individually */
              <div className="space-y-4">
                <div className="relative max-w-md">
                  <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                  <input
                    type="search"
                    value={topicSearch}
                    onChange={(e) => setTopicSearch(e.target.value)}
                    placeholder="Find a topic (e.g. BFS, Kruskal, Dijkstra, SQL)..."
                    aria-label="Search detailed topics"
                    className="input !py-2 !pl-10 w-full bg-white"
                  />
                </div>

                {filteredDetailedCourses.length === 0 ? (
                  <div className="card p-8 text-center text-sm text-slate-500">
                    No sub-topics match &quot;{topicSearch}&quot;.
                  </div>
                ) : (
                  filteredDetailedCourses.map(({ course, groups, allItemIds, doneIds, existingLabels }) => (
                    <DetailedCourseCard
                      key={course.code}
                      course={course}
                      groups={groups}
                      allItemIds={allItemIds}
                      doneIds={doneIds}
                      isOpen={Boolean(topicSearch.trim()) || openCodes.includes(course.code)}
                      inFocus={focusCodes.includes(course.code)}
                      searchQuery={topicSearch}
                      onToggleOpen={() => toggleOpen(course.code)}
                      onToggleItem={(id) => toggleItem(course.code, id)}
                      onSetAll={(value) => setAll(course.code, allItemIds, value)}
                      onToggleFocus={() => toggleFocus(course.code)}
                      onAddCustom={(text) => addCustom(course.code, text, existingLabels)}
                      onRemoveCustom={(topic) => removeCustom(course.code, topic)}
                    />
                  ))
                )}
              </div>
            )}
          </>
        )}
      </div>

      <Modal isOpen={resetOpen} onClose={() => setResetOpen(false)} title="Reset this semester?" size="sm">
        <div className="space-y-5">
          <p className="text-sm text-slate-600">
            All ticks for {department} semester {semester} will be cleared in both views. Your own topics and exam focus choices stay.
          </p>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setResetOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="button" onClick={resetProgress} className="btn-danger">
              Clear ticks
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};