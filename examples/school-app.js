/**
 * Cafffe UI (v1.1) — School Management Admin Panel Controller
 * Pure zero-dependency ES Module supporting both native Persian (fa / RTL)
 * and English (en / LTR) from a single clean codebase.
 */

import {
  initCafffe,
  renderIconSVG,
  sortTableRows,
  validateFormValues,
} from '../src/cafffe.js';

const IS_FA = document.documentElement.lang.toLowerCase().startsWith('fa');

const cafffe = initCafffe({
  roast: { initialRoast: 'dark', warmth: 0, steam: 0.72 },
  atmosphere: { rain: false, foliage: false, breath: false },
  acoustics: { ambienceVolume: 0.35, foleyVolume: 0.45 },
});

const COPY = IS_FA
  ? {
      locale: 'fa',
      grades: { '10': 'دهم', '11': 'یازدهم', '12': 'دوازدهم' },
      tracks: { math: 'ریاضی و فیزیک', science: 'علوم تجربی', humanities: 'ادبیات و علوم انسانی' },
      statuses: {
        active: { label: 'فعال', tone: 'sprout' },
        honors: { label: 'ممتاز', tone: 'honey' },
        review: { label: 'نیاز به مشاوره', tone: 'berry' },
      },
      actions: {
        menuAria: 'اقدامات دانش‌آموز',
        toggleStatus: 'تغییر وضعیت تحصیلی',
        viewNote: 'مشاهده یادداشت مشاور',
        remove: 'حذف از فهرست',
      },
      empty: {
        title: 'هیچ دانش‌آموزی یافت نشد',
        desc: 'عبارت جستجو یا فیلتر پایه را تغییر دهید یا دانش‌آموز جدیدی ثبت کنید.',
        cta: 'پاک کردن فیلترها',
      },
      error: {
        title: 'خطا در همگام‌سازی دفتر ثبت‌نام',
        desc: 'ارتباط با سرور مدرسه برقرار نشد. اطلاعات محلی شما محفوظ است و می‌توانید دوباره تلاش کنید.',
        cta: 'تلاش دوباره',
      },
      toasts: {
        addedTitle: 'دانش‌آموز جدید ثبت شد',
        addedDesc: (name) => `${name} با موفقیت به دفتر دبیرستان اضافه شد.`,
        statusTitle: 'وضعیت به‌روزرسانی شد',
        statusDesc: (name, st) => `وضعیت ${name} به «${st}» تغییر یافت.`,
        removedTitle: 'رکورد حذف شد',
        removedDesc: (name) => `${name} از فهرست این ترم حذف شد.`,
        noteTitle: (name) => `یادداشت مشاور — ${name}`,
        audioOnTitle: 'صدای باران کافه روشن شد',
        audioOnDesc: 'نویز براونی ۱/f² با فیلتر ۳۴۰ هرتز به‌صورت زنده تولید می‌شود.',
      },
      audioLabelOn: 'صدای باران روشن',
      audioLabelOff: 'صدای باران خاموش',
      validation: {
        fullName: 'نام و نام خانوادگی (حداقل ۳ حرف)',
        gpa: 'معدل معتبر بین ۰ تا ۲۰ وارد کنید',
        grade: 'پایه تحصیلی را انتخاب کنید',
        track: 'رشته تحصیلی را انتخاب کنید',
        notes: 'یادداشت کوتاه مشاور (حداقل ۶ حرف)',
      },
      rowCount: (n) => `${n} دانش‌آموز`,
    }
  : {
      locale: 'en',
      grades: { '10': 'Grade 10', '11': 'Grade 11', '12': 'Grade 12' },
      tracks: { math: 'Mathematics & Physics', science: 'Natural Sciences', humanities: 'Literature & Humanities' },
      statuses: {
        active: { label: 'Active', tone: 'sprout' },
        honors: { label: 'Honors', tone: 'honey' },
        review: { label: 'Advisor Review', tone: 'berry' },
      },
      actions: {
        menuAria: 'Student actions',
        toggleStatus: 'Cycle Academic Status',
        viewNote: 'View Advisor Note',
        remove: 'Remove from Roster',
      },
      empty: {
        title: 'No matching students',
        desc: 'Adjust your search query or grade filter, or enroll a new student in the academy.',
        cta: 'Reset Filters',
      },
      error: {
        title: 'Could not sync enrollment ledger',
        desc: 'Temporary network interruption while syncing term data. Your local roster remains intact.',
        cta: 'Retry Sync',
      },
      toasts: {
        addedTitle: 'Student Enrolled',
        addedDesc: (name) => `${name} has been added to the active semester ledger.`,
        statusTitle: 'Status Updated',
        statusDesc: (name, st) => `${name} is now marked as ${st}.`,
        removedTitle: 'Student Removed',
        removedDesc: (name) => `${name} was removed from the current semester view.`,
        noteTitle: (name) => `Advisor Note — ${name}`,
        audioOnTitle: 'Brownian Rain Active',
        audioOnDesc: 'Real-time 1/f² Brownian rain audio synthesized via Web Audio API.',
      },
      audioLabelOn: 'Rain Audio On',
      audioLabelOff: 'Rain Audio Off',
      validation: {
        fullName: 'Enter full name (at least 3 characters)',
        gpa: 'Enter a valid GPA between 0 and 20',
        grade: 'Please select a grade level',
        track: 'Please select an academic track',
        notes: 'Add a short advisor note (at least 6 characters)',
      },
      rowCount: (n) => `${n} students`,
    };

const SEED_STUDENTS = IS_FA
  ? [
      { id: 'ST-1404-01', initials: 'س‌ر', name: 'سارا رضایی', grade: '12', track: 'math', gpa: 19.65, attendance: 98, status: 'honors', note: 'برگزیده المپیاد ریاضی استان و مسئول کارگاه حل مسئله.' },
      { id: 'ST-1404-02', initials: 'آ‌م', name: 'آرش محمدی', grade: '11', track: 'science', gpa: 18.4, attendance: 94, status: 'active', note: 'پژوهش فعال در آزمایشگاه زیست‌فناوری مدرسه.' },
      { id: 'ST-1404-03', initials: 'ن‌ک', name: 'نیلوفر کریمی', grade: '12', track: 'humanities', gpa: 19.2, attendance: 96, status: 'honors', note: 'سردبیر فصلنامه ادبی کتابخانه کافه علم.' },
      { id: 'ST-1404-04', initials: 'پ‌ح', name: 'پارسا حسینی', grade: '10', track: 'math', gpa: 16.1, attendance: 84, status: 'review', note: 'نیازمند برنامه جبرانی در درس هندسه تحلیلی.' },
      { id: 'ST-1404-05', initials: 'م‌ش', name: 'مهسا شریفی', grade: '11', track: 'science', gpa: 19.05, attendance: 95, status: 'honors', note: 'داوطلب راهنمای آزمایشگاه شیمی برای پایه دهم.' },
      { id: 'ST-1404-06', initials: 'ک‌ن', name: 'کیان نوروزی', grade: '10', track: 'humanities', gpa: 17.85, attendance: 91, status: 'active', note: 'مشارکت عالی در انجمن تاریخ و فلسفه معاصر.' },
    ]
  : [
      { id: 'ST-2026-01', initials: 'SR', name: 'Sara Rezaei', grade: '12', track: 'math', gpa: 19.65, attendance: 98, status: 'honors', note: 'Provincial Math Olympiad finalist and peer workshop lead.' },
      { id: 'ST-2026-02', initials: 'AM', name: 'Arash Mohammadi', grade: '11', track: 'science', gpa: 18.4, attendance: 94, status: 'active', note: 'Leading greenhouse botany instrumentation lab study.' },
      { id: 'ST-2026-03', initials: 'NK', name: 'Niloofar Karimi', grade: '12', track: 'humanities', gpa: 19.2, attendance: 96, status: 'honors', note: 'Chief editor of the Academy Literary Folio.' },
      { id: 'ST-2026-04', initials: 'PH', name: 'Parsa Hosseini', grade: '10', track: 'math', gpa: 16.1, attendance: 84, status: 'review', note: 'Scheduled for weekly analytic geometry mentorship.' },
      { id: 'ST-2026-05', initials: 'MS', name: 'Mahsa Sharifi', grade: '11', track: 'science', gpa: 19.05, attendance: 95, status: 'honors', note: 'Chemistry lab peer mentor for Grade 10 students.' },
      { id: 'ST-2026-06', initials: 'KN', name: 'Kian Norouzi', grade: '10', track: 'humanities', gpa: 17.85, attendance: 91, status: 'active', note: 'Active contributor to the History & Ethics Seminar.' },
    ];

let students = SEED_STUDENTS.map((s) => ({ ...s }));
let searchQuery = '';
let gradeFilter = 'all';
let statusFilter = 'all';
let sortKey = 'gpa';
let sortDir = 'desc';
let viewState = 'ready'; // 'ready' | 'loading' | 'empty' | 'error'

/* ==========================================================================
   1. ROAST, OPT-IN AUDIO/ATMOSPHERE & MOBILE SIDEBAR DRAWER
   ========================================================================== */
const roastBtns = Array.from(document.querySelectorAll('[data-roast-btn]'));
const syncRoast = (state) => {
  roastBtns.forEach((btn) => {
    btn.setAttribute('aria-pressed', String(btn.dataset.roastBtn === state.roast));
  });
};
cafffe.roast.subscribe(syncRoast);
syncRoast(cafffe.roast.getState());

roastBtns.forEach((btn) => {
  btn.addEventListener('click', (e) => {
    cafffe.roast.setRoast(btn.dataset.roastBtn, { event: e });
    cafffe.acoustics.playFoley('paper-brush');
  });
});

// Optional Raindrops toggle (OFF by default)
const schoolRainToggle = document.getElementById('school-toggle-rain');
schoolRainToggle?.addEventListener('cafffe:toggle', (e) => {
  cafffe.atmosphere.setRain(e.detail.checked);
});

// Optional Audio toggle (OFF by default)
const schoolAudioBtn = document.getElementById('school-btn-audio');
function renderAudioBtn(audioState) {
  if (!schoolAudioBtn) return;
  schoolAudioBtn.setAttribute('aria-pressed', String(audioState.enabled));
  const icon = audioState.enabled ? 'soundwave' : 'mute';
  const label = audioState.enabled ? COPY.audioLabelOn : COPY.audioLabelOff;
  schoolAudioBtn.innerHTML = `<span class="cafffe-icon">${renderIconSVG(icon, { size: 15 })}</span><span>${label}</span>`;
}
cafffe.acoustics.subscribe(renderAudioBtn);
renderAudioBtn(cafffe.acoustics.getState());

schoolAudioBtn?.addEventListener('click', async () => {
  const enabled = await cafffe.acoustics.toggle();
  if (enabled) {
    cafffe.acoustics.playFoley('droplet-blip');
    cafffe.toast({ tone: 'rain', title: COPY.toasts.audioOnTitle, description: COPY.toasts.audioOnDesc });
  }
});

// Mobile Sidebar Drawer
const sidebarEl = document.getElementById('school-sidebar');
const backdropEl = document.getElementById('school-backdrop');
const menuOpenBtn = document.getElementById('school-menu-open');
const menuCloseBtn = document.getElementById('school-menu-close');

function setSidebarOpen(open) {
  if (!sidebarEl || !backdropEl) return;
  sidebarEl.dataset.open = String(open);
  backdropEl.dataset.open = String(open);
  menuOpenBtn?.setAttribute('aria-expanded', String(open));
}

menuOpenBtn?.addEventListener('click', () => setSidebarOpen(sidebarEl?.dataset.open !== 'true'));
menuCloseBtn?.addEventListener('click', () => setSidebarOpen(false));
backdropEl?.addEventListener('click', () => setSidebarOpen(false));

// Sidebar navigation switches main Tabs cleanly
document.querySelectorAll('[data-sidebar-tab]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const targetId = btn.dataset.sidebarTab;
    const tabBtn = document.querySelector(`[role="tab"][aria-controls="${targetId}"]`);
    if (tabBtn instanceof HTMLElement) {
      tabBtn.click();
    }
    document.querySelectorAll('[data-sidebar-tab]').forEach((el) => {
      el.setAttribute('aria-current', el === btn ? 'page' : 'false');
    });
    setSidebarOpen(false);
  });
});

/* ==========================================================================
   2. KPI STATS, FILTERING, SORTING & TABLE RENDERING
   ========================================================================== */
const statTotalEl = document.getElementById('stat-total-students');
const statHonorsEl = document.getElementById('stat-honors-count');
const statAvgGpaEl = document.getElementById('stat-avg-gpa');
const statAttendanceEl = document.getElementById('stat-avg-attendance');
const statGpaBar = document.getElementById('stat-gpa-bar');
const statAttendanceBar = document.getElementById('stat-attendance-bar');
const navStudentCount = document.getElementById('nav-student-count');
const rosterCountBadge = document.getElementById('roster-count-badge');

function formatNum(num, digits = 0) {
  return num.toLocaleString(IS_FA ? 'fa-IR' : 'en-US', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

function updateStats() {
  const total = students.length;
  const honors = students.filter((s) => s.status === 'honors').length;
  const avgGpa = total > 0 ? students.reduce((sum, s) => sum + s.gpa, 0) / total : 0;
  const avgAtt = total > 0 ? students.reduce((sum, s) => sum + s.attendance, 0) / total : 0;

  if (statTotalEl) statTotalEl.textContent = formatNum(total);
  if (statHonorsEl) statHonorsEl.textContent = formatNum(honors);
  if (statAvgGpaEl) statAvgGpaEl.textContent = formatNum(avgGpa, 2);
  if (statAttendanceEl) statAttendanceEl.textContent = `${formatNum(Math.round(avgAtt))}%`;
  if (statGpaBar) statGpaBar.style.inlineSize = `${Math.min(100, (avgGpa / 20) * 100).toFixed(1)}%`;
  if (statAttendanceBar) statAttendanceBar.style.inlineSize = `${Math.min(100, avgAtt).toFixed(1)}%`;
  if (navStudentCount) navStudentCount.textContent = formatNum(total);
}

const tableWrapEl = document.getElementById('students-table-wrap');
const tableBodyEl = document.getElementById('students-table-body');
const stateHostEl = document.getElementById('students-state-host');
const sortHeaders = Array.from(document.querySelectorAll('[data-student-sort]'));
const stateBtns = Array.from(document.querySelectorAll('[data-roster-state]'));

function getFilteredStudents() {
  const q = searchQuery.trim().toLowerCase();
  return students.filter((s) => {
    if (gradeFilter !== 'all' && s.grade !== gradeFilter) return false;
    if (statusFilter !== 'all' && s.status !== statusFilter) return false;
    if (!q) return true;
    const trackText = (COPY.tracks[s.track] || '').toLowerCase();
    return (
      s.name.toLowerCase().includes(q) ||
      s.id.toLowerCase().includes(q) ||
      trackText.includes(q)
    );
  });
}

function renderRoster() {
  updateStats();
  if (!tableWrapEl || !tableBodyEl || !stateHostEl) return;

  stateBtns.forEach((btn) => {
    btn.setAttribute('aria-pressed', String(btn.dataset.rosterState === viewState));
  });

  if (viewState === 'loading') {
    tableWrapEl.hidden = true;
    stateHostEl.hidden = false;
    stateHostEl.innerHTML = `
      <div class="cafffe-skeleton-stack" aria-busy="true">
        <div class="cafffe-skeleton cafffe-skeleton--title"></div>
        <div class="cafffe-skeleton cafffe-skeleton--row"></div>
        <div class="cafffe-skeleton cafffe-skeleton--row"></div>
        <div class="cafffe-skeleton cafffe-skeleton--row"></div>
        <div class="cafffe-skeleton cafffe-skeleton--row"></div>
      </div>
    `;
    return;
  }

  if (viewState === 'error') {
    tableWrapEl.hidden = true;
    stateHostEl.hidden = false;
    stateHostEl.innerHTML = `
      <div class="cafffe-alert cafffe-alert--berry" role="alert">
        <span class="cafffe-alert-icon">${renderIconSVG('alert', { size: 18 })}</span>
        <div class="cafffe-alert-body">
          <div class="cafffe-alert-title">${escapeHtml(COPY.error.title)}</div>
          <p class="cafffe-alert-desc">${escapeHtml(COPY.error.desc)}</p>
        </div>
        <button type="button" class="cafffe-btn cafffe-btn--ceramic cafffe-btn--sm" id="btn-retry-roster">
          <span class="cafffe-icon">${renderIconSVG('refresh', { size: 15 })}</span>
          <span>${escapeHtml(COPY.error.cta)}</span>
        </button>
      </div>
    `;
    document.getElementById('btn-retry-roster')?.addEventListener('click', () => {
      viewState = 'ready';
      renderRoster();
    });
    return;
  }

  const filtered = viewState === 'empty' ? [] : getFilteredStudents();
  if (rosterCountBadge) rosterCountBadge.textContent = COPY.rowCount(filtered.length);

  if (filtered.length === 0) {
    tableWrapEl.hidden = true;
    stateHostEl.hidden = false;
    stateHostEl.innerHTML = `
      <div class="cafffe-empty">
        <div class="cafffe-empty-icon">${renderIconSVG('users', { size: 22 })}</div>
        <div class="cafffe-empty-title">${escapeHtml(COPY.empty.title)}</div>
        <p class="cafffe-empty-desc">${escapeHtml(COPY.empty.desc)}</p>
        <button type="button" class="cafffe-btn cafffe-btn--primary cafffe-btn--sm" id="btn-reset-filters">
          ${escapeHtml(COPY.empty.cta)}
        </button>
      </div>
    `;
    document.getElementById('btn-reset-filters')?.addEventListener('click', () => {
      viewState = 'ready';
      searchQuery = '';
      gradeFilter = 'all';
      statusFilter = 'all';
      const searchInput = document.getElementById('student-search-input');
      const gradeSelect = document.getElementById('student-grade-filter');
      const statusSelect = document.getElementById('student-status-filter');
      if (searchInput instanceof HTMLInputElement) searchInput.value = '';
      if (gradeSelect instanceof HTMLSelectElement) gradeSelect.value = 'all';
      if (statusSelect instanceof HTMLSelectElement) statusSelect.value = 'all';
      renderRoster();
    });
    return;
  }

  tableWrapEl.hidden = false;
  stateHostEl.hidden = true;

  const sorted = sortTableRows(filtered, sortKey, sortDir, COPY.locale);
  sortHeaders.forEach((th) => {
    const k = th.dataset.studentSort;
    th.setAttribute('aria-sort', k === sortKey ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none');
  });

  tableBodyEl.innerHTML = sorted
    .map((s) => {
      const statusMeta = COPY.statuses[s.status] || COPY.statuses.active;
      const gradeText = COPY.grades[s.grade] || s.grade;
      const trackText = COPY.tracks[s.track] || s.track;
      const barTone = s.attendance >= 95 ? '' : s.attendance >= 88 ? 'cafffe-progress--honey' : 'cafffe-progress--berry';

      return `
      <tr>
        <td>
          <div class="school-student-cell">
            <span class="cafffe-avatar cafffe-avatar--sm">${escapeHtml(s.initials)}</span>
            <div>
              <div class="school-student-name">${escapeHtml(s.name)}</div>
              <div class="school-student-id">${escapeHtml(s.id)}</div>
            </div>
          </div>
        </td>
        <td>${escapeHtml(gradeText)}</td>
        <td>${escapeHtml(trackText)}</td>
        <td class="cafffe-table-num"><strong>${formatNum(s.gpa, 2)}</strong></td>
        <td>
          <div class="school-progress-cell">
            <div class="cafffe-progress-head">
              <span>${formatNum(s.attendance)}%</span>
            </div>
            <div class="cafffe-progress ${barTone}" role="progressbar" aria-valuenow="${s.attendance}" aria-valuemin="0" aria-valuemax="100">
              <div class="cafffe-progress-bar" style="inline-size:${s.attendance}%;"></div>
            </div>
          </div>
        </td>
        <td>
          <span class="cafffe-badge cafffe-badge--${statusMeta.tone}">
            <span class="cafffe-badge-dot"></span>
            <span>${escapeHtml(statusMeta.label)}</span>
          </span>
        </td>
        <td>
          <div class="cafffe-dropdown" data-cafffe-dropdown>
            <button
              type="button"
              class="cafffe-btn cafffe-btn--paper cafffe-btn--sm"
              data-cafffe-dropdown-trigger
              aria-haspopup="menu"
              aria-expanded="false"
              aria-label="${escapeHtml(COPY.actions.menuAria)}"
            >
              <span class="cafffe-icon">${renderIconSVG('more-vertical', { size: 15 })}</span>
            </button>
            <div class="cafffe-menu" role="menu">
              <button type="button" class="cafffe-menu-item" role="menuitem" data-row-action="status" data-student-id="${escapeHtml(s.id)}">
                <span class="cafffe-icon">${renderIconSVG('refresh', { size: 15 })}</span>
                <span>${escapeHtml(COPY.actions.toggleStatus)}</span>
              </button>
              <button type="button" class="cafffe-menu-item" role="menuitem" data-row-action="note" data-student-id="${escapeHtml(s.id)}">
                <span class="cafffe-icon">${renderIconSVG('open-book', { size: 15 })}</span>
                <span>${escapeHtml(COPY.actions.viewNote)}</span>
              </button>
              <div class="cafffe-menu-divider" role="separator"></div>
              <button type="button" class="cafffe-menu-item cafffe-menu-item--danger" role="menuitem" data-row-action="remove" data-student-id="${escapeHtml(s.id)}">
                <span class="cafffe-icon">${renderIconSVG('trash', { size: 15 })}</span>
                <span>${escapeHtml(COPY.actions.remove)}</span>
              </button>
            </div>
          </div>
        </td>
      </tr>
    `;
    })
    .join('');

  // Re-hydrate newly rendered row dropdown menus
  cafffe.ui.hydrate(tableBodyEl);
}

// Search, filter, sort, and state controls
document.getElementById('student-search-input')?.addEventListener('input', (e) => {
  searchQuery = e.target.value || '';
  if (viewState === 'empty') viewState = 'ready';
  renderRoster();
});

document.getElementById('student-grade-filter')?.addEventListener('change', (e) => {
  gradeFilter = e.target.value || 'all';
  if (viewState === 'empty') viewState = 'ready';
  renderRoster();
});

document.getElementById('student-status-filter')?.addEventListener('change', (e) => {
  statusFilter = e.target.value || 'all';
  if (viewState === 'empty') viewState = 'ready';
  renderRoster();
});

sortHeaders.forEach((th) => {
  const btn = th.querySelector('button');
  btn?.addEventListener('click', () => {
    const key = th.dataset.studentSort;
    if (sortKey === key) {
      sortDir = sortDir === 'asc' ? 'desc' : 'asc';
    } else {
      sortKey = key;
      sortDir = key === 'name' || key === 'track' ? 'asc' : 'desc';
    }
    renderRoster();
  });
});

stateBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    viewState = btn.dataset.rosterState || 'ready';
    renderRoster();
  });
});

// Delegated row menu actions
tableBodyEl?.addEventListener('click', (e) => {
  const actionBtn = e.target.closest('[data-row-action]');
  if (!actionBtn) return;
  const action = actionBtn.dataset.rowAction;
  const id = actionBtn.dataset.studentId;
  const student = students.find((s) => s.id === id);
  if (!student) return;

  if (action === 'status') {
    const order = ['active', 'honors', 'review'];
    const nextStatus = order[(order.indexOf(student.status) + 1) % order.length];
    student.status = nextStatus;
    renderRoster();
    cafffe.toast({
      tone: COPY.statuses[nextStatus].tone,
      title: COPY.toasts.statusTitle,
      description: COPY.toasts.statusDesc(student.name, COPY.statuses[nextStatus].label),
    });
  } else if (action === 'note') {
    cafffe.toast({
      tone: 'rain',
      title: COPY.toasts.noteTitle(student.name),
      description: student.note,
    });
  } else if (action === 'remove') {
    students = students.filter((s) => s.id !== id);
    renderRoster();
    cafffe.toast({
      tone: 'berry',
      title: COPY.toasts.removedTitle,
      description: COPY.toasts.removedDesc(student.name),
    });
  }
});

/* ==========================================================================
   3. ADD STUDENT FORM WITH COMPLETE ACCESSIBLE VALIDATION
   ========================================================================== */
const addForm = document.getElementById('add-student-form');
const addFormAlert = document.getElementById('add-student-alert');

addForm?.addEventListener('submit', (e) => {
  e.preventDefault();
  const fd = new FormData(addForm);
  const values = {
    fullName: String(fd.get('fullName') || ''),
    gpa: String(fd.get('gpa') || ''),
    grade: String(fd.get('grade') || ''),
    track: String(fd.get('track') || ''),
    notes: String(fd.get('notes') || ''),
  };

  const { valid, errors } = validateFormValues(values, {
    fullName: { required: true, minLength: 3, message: COPY.validation.fullName },
    gpa: { required: true, min: 0, max: 20, message: COPY.validation.gpa },
    grade: { required: true, message: COPY.validation.grade },
    track: { required: true, message: COPY.validation.track },
    notes: { required: true, minLength: 6, message: COPY.validation.notes },
  });

  ['fullName', 'gpa', 'grade', 'track', 'notes'].forEach((key) => {
    const fieldEl = addForm.querySelector(`[data-field="${key}"]`);
    const errEl = addForm.querySelector(`[data-error-for="${key}"]`);
    const hasErr = Boolean(errors[key]);
    if (fieldEl) fieldEl.dataset.invalid = String(hasErr);
    if (errEl) {
      errEl.textContent = errors[key] || '';
      errEl.hidden = !hasErr;
    }
  });

  if (!valid) {
    if (addFormAlert) {
      addFormAlert.hidden = false;
    }
    const firstInvalid = addForm.querySelector('[data-invalid="true"] input, [data-invalid="true"] select, [data-invalid="true"] textarea');
    if (firstInvalid instanceof HTMLElement) firstInvalid.focus();
    return;
  }

  if (addFormAlert) addFormAlert.hidden = true;

  const gpaNum = Number(values.gpa);
  const parts = values.fullName.trim().split(/\s+/);
  const initials =
    parts.length >= 2
      ? `${parts[0][0]}${IS_FA ? '\u200c' : ''}${parts[parts.length - 1][0]}`
      : values.fullName.trim().slice(0, 2);

  const nextId = `${IS_FA ? 'ST-1404-' : 'ST-2026-'}${String(students.length + 1).padStart(2, '0')}`;
  students.unshift({
    id: nextId,
    initials,
    name: values.fullName.trim(),
    grade: values.grade,
    track: values.track,
    gpa: gpaNum,
    attendance: 96,
    status: gpaNum >= 19 ? 'honors' : gpaNum < 16.5 ? 'review' : 'active',
    note: values.notes.trim(),
  });

  addForm.reset();
  viewState = 'ready';
  renderRoster();

  cafffe.toast({
    tone: 'sprout',
    title: COPY.toasts.addedTitle,
    description: COPY.toasts.addedDesc(values.fullName.trim()),
  });

  // Switch back to students roster tab so user immediately sees their newly added row
  const rosterTab = document.querySelector('[role="tab"][aria-controls="panel-roster"]');
  if (rosterTab instanceof HTMLElement) rosterTab.click();
});

renderRoster();

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
