/**
 * ============================================================================
 * CampusMate — Learning Center Interactive Controller
 * ============================================================================
 * Powers:
 * - University-specific GPA grading scales & persistent GPA calculator
 * - GPA Target Planner & Retake/Improvement Simulator
 * - Final Exam Grade Calculator (custom weights)
 * - Timetable Sandbox with conflict & heavy-day detection
 * - "Sinh viên 5 Tốt" & DRL Tracker
 * - Flashcards & Auto Quiz Generator from lecture notes
 * - Virtual Study Room (synced Pomodoro + Web Audio ambient soundscape)
 * - Homework Helpers: 1-Click File Renamer, APA/IEEE Citations, Word Counter
 * ============================================================================
 */

'use strict';

(function () {
  const CM = window.CampusMate;
  if (!CM) return;

  const {
    STORAGE_KEYS,
    UNIVERSITY_GRADE_SCALES,
    Store,
    getUser,
    showToast,
    escapeHtml,
    createEmptyStateHTML,
  } = CM;

  const CURRENT_BASE_GPA = 3.45;
  const CURRENT_BASE_CREDITS = 78;
  const TOTAL_PROGRAM_CREDITS = 150;

  /* ==========================================================================
   * 1. GPA Calculator + University Grading Scales
   * ========================================================================== */

  function getActiveScaleKey() {
    const user = getUser();
    const saved = Store.get(STORAGE_KEYS.GPA_SCALE, null);
    if (saved && UNIVERSITY_GRADE_SCALES[saved]) return saved;
    if (user?.university && UNIVERSITY_GRADE_SCALES[user.university]) return user.university;
    return 'Đại học Lạc Hồng';
  }

  function initGpaModule() {
    const scaleSelect = document.getElementById('gpaScaleSelect');
    const scaleInfoEl = document.getElementById('gpaScaleRuleBadges');
    const tableBody = document.getElementById('gpaTableBody');
    if (!tableBody) return;

    const populateScaleSelect = () => {
      if (!scaleSelect) return;
      const activeKey = getActiveScaleKey();
      scaleSelect.innerHTML = Object.keys(UNIVERSITY_GRADE_SCALES)
        .map((k) => `<option value="${escapeHtml(k)}" ${k === activeKey ? 'selected' : ''}>${escapeHtml(UNIVERSITY_GRADE_SCALES[k].label)}</option>`)
        .join('');
    };

    const renderScaleRules = () => {
      if (!scaleInfoEl) return;
      const scale = UNIVERSITY_GRADE_SCALES[getActiveScaleKey()] || UNIVERSITY_GRADE_SCALES['Quy chuẩn chung Bộ GD&ĐT'];
      scaleInfoEl.innerHTML = scale.rules
        .map((r) => `<span class="badge badge-neutral">${r.letter}: ≥${r.min10} (${r.gpa4.toFixed(1)})</span>`)
        .join('');
    };

    const buildLetterOptions = (selectedGpa4) => {
      const scale = UNIVERSITY_GRADE_SCALES[getActiveScaleKey()] || UNIVERSITY_GRADE_SCALES['Quy chuẩn chung Bộ GD&ĐT'];
      return scale.rules
        .map((r) => {
          const valStr = r.gpa4.toFixed(1);
          const isSel = Math.abs(parseFloat(selectedGpa4) - r.gpa4) < 0.05;
          return `<option value="${valStr}" ${isSel ? 'selected' : ''}>${r.letter} (≥ ${r.min10})</option>`;
        })
        .join('');
    };

    const createRowElement = (course) => {
      const tr = document.createElement('tr');
      tr.className = 'gpa-row';
      const gpaVal = parseFloat(course.gpa4 ?? 3.5).toFixed(1);
      tr.innerHTML = `
        <td data-label="Môn học">
          <input type="text" class="calc-input course-name-input" value="${escapeHtml(course.name)}" placeholder="Nhập tên môn học..." aria-label="Tên môn học">
        </td>
        <td data-label="Số tín chỉ" style="text-align:center;">
          <input type="number" class="calc-input calc-credits-input course-credits-input" value="${Number(course.credits) || 3}" min="1" max="15" step="1" aria-label="Số tín chỉ">
        </td>
        <td data-label="Điểm chữ">
          <select class="calc-select course-letter-select" aria-label="Điểm chữ">${buildLetterOptions(gpaVal)}</select>
        </td>
        <td data-label="Điểm hệ 4" style="text-align:center;">
          <input type="number" class="calc-input calc-gpa4-input course-gpa4-input" value="${gpaVal}" min="0" max="4" step="0.1" aria-label="Điểm hệ 4">
        </td>
        <td data-label="Thao tác" style="text-align:center;">
          <button type="button" class="table-action-btn delete-row-btn" title="Xóa môn học" aria-label="Xóa môn học">
            <i class="fa-solid fa-trash-can" aria-hidden="true"></i>
          </button>
        </td>
      `;
      return tr;
    };

    const saveCoursesFromTable = () => {
      const rows = Array.from(tableBody.querySelectorAll('.gpa-row'));
      const data = rows.map((row, idx) => ({
        id: `c_${idx + 1}`,
        name: row.querySelector('.course-name-input')?.value.trim() || `Môn học ${idx + 1}`,
        credits: parseFloat(row.querySelector('.course-credits-input')?.value) || 3,
        gpa4: parseFloat(row.querySelector('.course-gpa4-input')?.value || 0).toFixed(1),
      }));
      Store.set(STORAGE_KEYS.GPA_COURSES, data);
      return data;
    };

    const getStandingBadge = (gpa) => {
      if (gpa >= 3.6) return '<span class="badge badge-secondary">Xuất sắc</span>';
      if (gpa >= 3.2) return '<span class="badge badge-lavender">Giỏi</span>';
      if (gpa >= 2.5) return '<span class="badge badge-primary">Khá</span>';
      if (gpa >= 2.0) return '<span class="badge badge-highlight">Trung bình</span>';
      return '<span class="badge badge-accent">Cần cải thiện</span>';
    };

    const calculateGPA = (announce = false) => {
      const courses = saveCoursesFromTable();
      let totalWeighted = 0;
      let totalCredits = 0;
      courses.forEach((c) => {
        if (c.credits > 0) {
          totalWeighted += c.credits * parseFloat(c.gpa4);
          totalCredits += c.credits;
        }
      });

      const semGpa = totalCredits > 0 ? totalWeighted / totalCredits : 0;
      const projCredits = CURRENT_BASE_CREDITS + totalCredits;
      const projGpa = projCredits > 0 ? (CURRENT_BASE_GPA * CURRENT_BASE_CREDITS + totalWeighted) / projCredits : CURRENT_BASE_GPA;

      const semEl = document.getElementById('calcSemesterGpa');
      const crEl = document.getElementById('calcTotalCredits');
      const standEl = document.getElementById('calcStanding');
      const cumEl = document.getElementById('calcCumulativeGpa');
      const ringNum = document.getElementById('gpaRingNumber');
      const ringCircle = document.getElementById('currentGpaCircle');

      if (semEl) semEl.textContent = `${semGpa.toFixed(2)} / 4.0`;
      if (crEl) crEl.textContent = `${totalCredits} tín chỉ`;
      if (standEl) standEl.innerHTML = totalCredits > 0 ? getStandingBadge(semGpa) : '<span class="badge badge-neutral">Chưa có</span>';
      if (cumEl) cumEl.textContent = `${projGpa.toFixed(2)} / 4.0 (${projCredits} TC)`;
      if (ringNum) ringNum.textContent = projGpa.toFixed(2);
      if (ringCircle) {
        const circ = 464.96;
        const pct = Math.max(0, Math.min(1, projGpa / 4.0));
        ringCircle.setAttribute('stroke-dashoffset', String((circ * (1 - pct)).toFixed(2)));
      }

      refreshRetakeCourseOptions(courses);
      if (announce) {
        showToast(`GPA học kỳ: ${semGpa.toFixed(2)}/4.0 • Tích lũy dự kiến: ${projGpa.toFixed(2)}`, 'success');
      }
    };

    const renderTable = () => {
      const courses = Store.get(STORAGE_KEYS.GPA_COURSES, []);
      tableBody.innerHTML = '';
      courses.forEach((c) => tableBody.appendChild(createRowElement(c)));
      calculateGPA(false);
    };

    if (scaleSelect) {
      scaleSelect.addEventListener('change', () => {
        Store.set(STORAGE_KEYS.GPA_SCALE, scaleSelect.value);
        renderScaleRules();
        renderTable();
        showToast(`Đã áp dụng quy chế điểm ${scaleSelect.value}`, 'info');
      });
    }

    tableBody.addEventListener('change', (e) => {
      const row = e.target.closest('.gpa-row');
      if (!row) return;
      if (e.target.classList.contains('course-letter-select')) {
        row.querySelector('.course-gpa4-input').value = e.target.value;
      } else if (e.target.classList.contains('course-gpa4-input')) {
        const val = Math.max(0, Math.min(4, parseFloat(e.target.value) || 0));
        e.target.value = val.toFixed(1);
      }
      calculateGPA(false);
    });

    tableBody.addEventListener('input', (e) => {
      if (e.target.classList.contains('course-credits-input') || e.target.classList.contains('course-name-input')) {
        calculateGPA(false);
      }
    });

    tableBody.addEventListener('click', (e) => {
      const del = e.target.closest('.delete-row-btn');
      if (!del) return;
      if (tableBody.querySelectorAll('.gpa-row').length <= 1) {
        showToast('Cần giữ lại ít nhất 1 môn học trong bảng.', 'warning');
        return;
      }
      del.closest('.gpa-row').remove();
      calculateGPA(false);
      showToast('Đã xóa môn học và lưu tự động.', 'info');
    });

    document.getElementById('addRowBtn')?.addEventListener('click', () => {
      const newRow = createRowElement({ name: '', credits: 3, gpa4: '3.5' });
      tableBody.appendChild(newRow);
      newRow.querySelector('.course-name-input')?.focus();
      calculateGPA(false);
    });

    document.getElementById('calculateGpaBtn')?.addEventListener('click', () => calculateGPA(true));

    document.getElementById('resetCalcBtn')?.addEventListener('click', () => {
      Store.set(STORAGE_KEYS.GPA_COURSES, [
        { id: 'c1', name: 'Trí tuệ nhân tạo', credits: 4, gpa4: '4.0' },
        { id: 'c2', name: 'Công nghệ phần mềm', credits: 4, gpa4: '3.5' },
        { id: 'c3', name: 'Hệ điều hành', credits: 4, gpa4: '3.5' },
        { id: 'c4', name: 'Đồ án chuyên ngành', credits: 5, gpa4: '3.5' },
        { id: 'c5', name: 'Pháp luật đại cương', credits: 3, gpa4: '2.5' },
      ]);
      renderTable();
      showToast('Đã khôi phục danh sách 5 môn học mẫu.', 'info');
    });

    document.getElementById('scrollToCalcBtn')?.addEventListener('click', () => {
      document.getElementById('gpa-calculator')?.scrollIntoView({ behavior: 'smooth' });
    });

    populateScaleSelect();
    renderScaleRules();
    renderTable();
  }

  /* ==========================================================================
   * 2. GPA Target Planner & Retake Simulator & Final Grade Calculator
   * ========================================================================== */

  function refreshRetakeCourseOptions(courses) {
    const select = document.getElementById('retakeCourseSelect');
    if (!select) return;
    select.innerHTML = courses
      .map((c) => `<option value="${escapeHtml(c.name)}" data-credits="${c.credits}" data-old="${c.gpa4}">${escapeHtml(c.name)} (${c.credits} TC — Hiện tại ${c.gpa4})</option>`)
      .join('');
    updateRetakeSimulation();
  }

  function updateRetakeSimulation() {
    const select = document.getElementById('retakeCourseSelect');
    const newGradeSelect = document.getElementById('retakeNewGrade');
    const out = document.getElementById('retakeResultBox');
    if (!select || !newGradeSelect || !out) return;

    const opt = select.selectedOptions[0];
    if (!opt) return;
    const credits = parseFloat(opt.dataset.credits) || 3;
    const oldGpa = parseFloat(opt.dataset.old) || 2.0;
    const newGpa = parseFloat(newGradeSelect.value) || 3.5;

    const currentCum = CURRENT_BASE_GPA;
    const delta = ((newGpa - oldGpa) * credits) / CURRENT_BASE_CREDITS;
    const simulated = Math.min(4.0, Math.max(0, currentCum + delta));

    out.innerHTML = `
      <div class="flex items-center justify-between flex-wrap gap-2">
        <div>
          <div class="text-xs text-muted">GPA tích lũy sau học cải thiện</div>
          <div class="font-bold" style="font-size:1.35rem;color:#6E54CE;">${simulated.toFixed(3)} / 4.00</div>
        </div>
        <span class="badge ${delta > 0 ? 'badge-secondary' : 'badge-neutral'}">
          ${delta >= 0 ? `+${delta.toFixed(3)}` : delta.toFixed(3)} điểm
        </span>
      </div>
    `;
  }

  function initStrategiesAndFinalCalc() {
    // Target Planner
    const targetRange = document.getElementById('gpaTargetInput');
    const remCreditsInput = document.getElementById('remainingCreditsInput');
    const targetOut = document.getElementById('gpaTargetResult');

    const computeTarget = () => {
      if (!targetRange || !remCreditsInput || !targetOut) return;
      const target = parseFloat(targetRange.value) || 3.6;
      const rem = Math.max(1, parseFloat(remCreditsInput.value) || 72);
      const required = (target * (CURRENT_BASE_CREDITS + rem) - CURRENT_BASE_GPA * CURRENT_BASE_CREDITS) / rem;

      let statusHtml = '';
      if (required > 4.0) {
        statusHtml = `<span class="badge badge-accent">Vượt ngưỡng 4.0 (${required.toFixed(2)}) — Cần học cải thiện thêm môn cũ!</span>`;
      } else if (required >= 3.6) {
        statusHtml = `<span class="badge badge-highlight">Thử thách cao — Cần trung bình ${required.toFixed(2)}/4.0 (Mức A/B+)</span>`;
      } else {
        statusHtml = `<span class="badge badge-secondary">Khả thi — Cần trung bình ${Math.max(0, required).toFixed(2)}/4.0 cho ${rem} TC còn lại</span>`;
      }
      targetOut.innerHTML = statusHtml;
    };

    targetRange?.addEventListener('input', computeTarget);
    remCreditsInput?.addEventListener('input', computeTarget);
    computeTarget();

    // Retake Simulator
    document.getElementById('retakeCourseSelect')?.addEventListener('change', updateRetakeSimulation);
    document.getElementById('retakeNewGrade')?.addEventListener('change', updateRetakeSimulation);

    // Final Exam Grade Calculator
    const ccW = document.getElementById('finalWeightCC');
    const gkW = document.getElementById('finalWeightGK');
    const ckW = document.getElementById('finalWeightCK');
    const ccS = document.getElementById('finalScoreCC');
    const gkS = document.getElementById('finalScoreGK');
    const finalGrid = document.getElementById('finalNeededGrid');

    const computeFinal = () => {
      if (!ccW || !gkW || !ckW || !ccS || !gkS || !finalGrid) return;
      const w1 = (parseFloat(ccW.value) || 0) / 100;
      const w2 = (parseFloat(gkW.value) || 0) / 100;
      const w3 = (parseFloat(ckW.value) || 0) / 100;
      const s1 = parseFloat(ccS.value) || 0;
      const s2 = parseFloat(gkS.value) || 0;

      if (Math.abs(w1 + w2 + w3 - 1) > 0.02 || w3 <= 0) {
        finalGrid.innerHTML = `<div class="alert alert-warning">Tổng 3 trọng số phải bằng 100% và điểm cuối kỳ &gt; 0%.</div>`;
        return;
      }

      const currentPart = s1 * w1 + s2 * w2;
      const goals = [
        { label: 'Qua môn (D)', min10: 4.0, cls: 'badge-neutral' },
        { label: 'Trung bình (C)', min10: 5.5, cls: 'badge-primary' },
        { label: 'Khá (B)', min10: 7.0, cls: 'badge-secondary' },
        { label: 'Giỏi (B+)', min10: 8.0, cls: 'badge-lavender' },
        { label: 'Xuất sắc (A)', min10: 8.5, cls: 'badge-accent' },
      ];

      finalGrid.innerHTML = goals
        .map((g) => {
          const needed = Math.max(0, (g.min10 - currentPart) / w3);
          const impossible = needed > 10;
          return `
            <div class="gpa-meta-box">
              <div class="gpa-meta-box-label">${g.label} (≥${g.min10})</div>
              <div class="gpa-meta-box-value" style="color:${impossible ? 'var(--danger)' : 'var(--text)'};">
                ${impossible ? `${needed.toFixed(1)} (Không đạt được)` : `${needed.toFixed(2)} điểm`}
              </div>
            </div>
          `;
        })
        .join('');
    };

    [ccW, gkW, ckW, ccS, gkS].forEach((el) => el?.addEventListener('input', computeFinal));
    computeFinal();
  }

  /* ==========================================================================
   * 3. Timetable Sandbox (Conflict & Heavy-day Warnings)
   * ========================================================================== */

  const SANDBOX_CATALOG = [
    { id: 'sb1', code: 'IT401-01', name: 'Mạng máy tính (N01)', day: 1, slot: 'S1', time: '07:30-09:30', room: 'A301' },
    { id: 'sb2', code: 'IT401-02', name: 'Mạng máy tính (N02)', day: 2, slot: 'C1', time: '13:30-15:30', room: 'A304' },
    { id: 'sb3', code: 'IT402-01', name: 'An toàn thông tin (N01)', day: 1, slot: 'S1', time: '07:30-09:30', room: 'B205' },
    { id: 'sb4', code: 'IT402-02', name: 'An toàn thông tin (N02)', day: 3, slot: 'S2', time: '09:45-11:45', room: 'B205' },
    { id: 'sb5', code: 'IT405-01', name: 'Lập trình Di động', day: 1, slot: 'S2', time: '09:45-11:45', room: 'Lab I102' },
    { id: 'sb6', code: 'GE202-01', name: 'Kỹ năng thuyết trình', day: 1, slot: 'C1', time: '13:30-15:30', room: 'C105' },
    { id: 'sb7', code: 'IT409-01', name: 'Điện toán đám mây', day: 4, slot: 'S1', time: '07:30-09:30', room: 'A202' },
    { id: 'sb8', code: 'IT412-01', name: 'Chuyên đề UI/UX', day: 5, slot: 'C1', time: '13:30-15:30', room: 'I301' },
  ];

  function initTimetableSandbox() {
    const picker = document.getElementById('sandboxCourseList');
    const grid = document.getElementById('sandboxGrid');
    const warnBox = document.getElementById('sandboxWarnings');
    if (!picker || !grid) return;

    const slots = [
      { key: 'S1', label: 'Sáng 1\n07:30' },
      { key: 'S2', label: 'Sáng 2\n09:45' },
      { key: 'C1', label: 'Chiều 1\n13:30' },
      { key: 'C2', label: 'Chiều 2\n15:45' },
    ];
    const days = [1, 2, 3, 4, 5, 6];
    const dayTitles = { 1: 'Thứ 2', 2: 'Thứ 3', 3: 'Thứ 4', 4: 'Thứ 5', 5: 'Thứ 6', 6: 'Thứ 7' };

    const getSelectedIds = () => Store.get(STORAGE_KEYS.SANDBOX, ['sb1', 'sb5', 'sb7']);

    const renderSandbox = () => {
      const selectedIds = getSelectedIds();
      const chosen = SANDBOX_CATALOG.filter((c) => selectedIds.includes(c.id));

      picker.innerHTML = SANDBOX_CATALOG.map((c) => {
        const checked = selectedIds.includes(c.id);
        return `
          <label class="form-check" style="padding:8px 12px;border-radius:10px;background:var(--surface-muted);border:1px solid var(--border-light);cursor:pointer;">
            <input type="checkbox" class="js-sandbox-toggle" value="${c.id}" ${checked ? 'checked' : ''}>
            <span class="text-xs"><strong>${escapeHtml(c.name)}</strong> (${dayTitles[c.day]}, ${c.time})</span>
          </label>
        `;
      }).join('');

      let html = `<div class="sandbox-head">Ca học</div>`;
      days.forEach((d) => {
        html += `<div class="sandbox-head">${dayTitles[d]}</div>`;
      });

      const conflicts = [];
      const dayCounts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 };

      slots.forEach((sl) => {
        html += `<div class="sandbox-time-cell">${sl.label.replace('\n', '<br>')}</div>`;
        days.forEach((d) => {
          const matches = chosen.filter((c) => c.day === d && c.slot === sl.key);
          dayCounts[d] += matches.length;
          const hasConflict = matches.length > 1;
          if (hasConflict) {
            conflicts.push(`${dayTitles[d]} (${sl.label.split('\n')[0]}): ${matches.map((m) => m.name).join(' & ')}`);
          }
          const blocks = matches
            .map((m) => `<div class="sandbox-block ${hasConflict ? 'is-conflict' : ''}">${escapeHtml(m.name)}<br><small>${m.room}</small></div>`)
            .join('');
          html += `<div class="sandbox-cell">${blocks}</div>`;
        });
      });

      grid.innerHTML = html;

      if (warnBox) {
        const heavyDays = days.filter((d) => dayCounts[d] >= 3).map((d) => `${dayTitles[d]} (${dayCounts[d]} ca)`);
        if (conflicts.length > 0) {
          warnBox.innerHTML = `<div class="alert alert-danger"><i class="fa-solid fa-triangle-exclamation"></i> <div><strong>Cảnh báo trùng tiết:</strong> ${conflicts.join('; ')}. Hãy bỏ chọn 1 nhóm để tránh trùng lịch!</div></div>`;
        } else if (heavyDays.length > 0) {
          warnBox.innerHTML = `<div class="alert alert-warning"><i class="fa-solid fa-bolt"></i> <div><strong>Lịch học hơi dày:</strong> ${heavyDays.join(', ')} có từ 3 ca học trở lên. Cân nhắc dời bớt sang ngày khác!</div></div>`;
        } else {
          warnBox.innerHTML = `<div class="alert alert-success"><i class="fa-solid fa-circle-check"></i> <div>Lịch dự kiến hợp lệ! Không có ca trùng giờ (${chosen.length} học phần đã chọn).</div></div>`;
        }
      }
    };

    picker.addEventListener('change', (e) => {
      const cb = e.target.closest('.js-sandbox-toggle');
      if (!cb) return;
      let ids = getSelectedIds();
      if (cb.checked) {
        if (!ids.includes(cb.value)) ids.push(cb.value);
      } else {
        ids = ids.filter((id) => id !== cb.value);
      }
      Store.set(STORAGE_KEYS.SANDBOX, ids);
      renderSandbox();
    });

    renderSandbox();
  }

  /* ==========================================================================
   * 4. Điểm Rèn Luyện & "Sinh viên 5 Tốt" Tracker
   * ========================================================================== */

  function initFiveTotTracker() {
    const container = document.getElementById('fiveTotChecklist');
    const scoreEl = document.getElementById('drlScoreDisplay');
    const progEl = document.getElementById('fiveTotProgress');
    if (!container) return;

    const defaults = [
      { id: 'ft1', title: 'Đạo đức tốt: Tham gia Hiến máu nhân đạo / Mùa hè xanh', pts: 15, criteria: 'Đạo đức tốt', done: true },
      { id: 'ft2', title: 'Học tập tốt: Điểm TBC học kỳ ≥ 3.20 & tham gia Hội thảo NCKH', pts: 20, criteria: 'Học tập tốt', done: true },
      { id: 'ft3', title: 'Thể lực tốt: Đạt danh hiệu Thanh niên khỏe / Giải thể thao trường', pts: 15, criteria: 'Thể lực tốt', done: false },
      { id: 'ft4', title: 'Tình nguyện tốt: Tối thiểu 5 ngày tình nguyện trong năm học', pts: 15, criteria: 'Tình nguyện tốt', done: true },
      { id: 'ft5', title: 'Hội nhập tốt: Chứng chỉ Tiếng Anh B1/IELTS hoặc giao lưu quốc tế', pts: 15, criteria: 'Hội nhập tốt', done: false },
    ];

    const getItems = () => Store.get(STORAGE_KEYS.FIVE_TOT, defaults);

    const render = () => {
      const items = getItems();
      const baseDrl = 35; // Điểm ý thức học tập cơ bản
      const earned = items.filter((i) => i.done).reduce((s, i) => s + i.pts, 0);
      const totalDrl = Math.min(100, baseDrl + earned);
      const criteriaDone = items.filter((i) => i.done).length;

      if (scoreEl) scoreEl.textContent = `${totalDrl} / 100 điểm (${criteriaDone}/5 tiêu chí)`;
      if (progEl) progEl.style.width = `${Math.round((criteriaDone / 5) * 100)}%`;

      container.innerHTML = items
        .map((it) => `
          <label class="task-item ${it.done ? 'is-completed' : ''}" style="cursor:pointer;">
            <input type="checkbox" class="task-checkbox js-5tot-toggle" data-id="${it.id}" ${it.done ? 'checked' : ''}>
            <div class="task-content">
              <div class="task-title">${escapeHtml(it.title)}</div>
              <div class="task-meta">
                <span class="badge badge-lavender">${escapeHtml(it.criteria)}</span>
                <span class="badge badge-secondary">+${it.pts} điểm rèn luyện</span>
              </div>
            </div>
          </label>
        `)
        .join('');
    };

    container.addEventListener('change', (e) => {
      const cb = e.target.closest('.js-5tot-toggle');
      if (!cb) return;
      const items = getItems();
      const found = items.find((i) => i.id === cb.dataset.id);
      if (found) {
        found.done = cb.checked;
        Store.set(STORAGE_KEYS.FIVE_TOT, items);
        render();
        if (cb.checked) window.CampusMateWorkspace?.awardXP(10, 'Tích lũy tiêu chí 5 Tốt');
      }
    });

    render();
  }

  /* ==========================================================================
   * 5. Flashcard Deck & Auto ABCD Quiz Generator
   * ========================================================================== */

  function initFlashcardsAndQuiz() {
    const cardEl = document.getElementById('flashcardElement');
    const frontEl = document.getElementById('flashcardFrontText');
    const backEl = document.getElementById('flashcardBackText');
    const counterEl = document.getElementById('flashcardCounter');
    const notesInput = document.getElementById('quizNotesInput');
    const genBtn = document.getElementById('generateQuizBtn');
    const quizBox = document.getElementById('generatedQuizContainer');

    const cards = [
      { q: 'Chuẩn hóa 3NF trong Cơ sở dữ liệu là gì?', a: 'Bảng đã đạt 2NF và không còn phụ thuộc bắc cầu giữa các thuộc tính không khóa.' },
      { q: 'Thuật toán tìm kiếm A* sử dụng hàm đánh giá nào?', a: 'f(n) = g(n) + h(n), kết hợp chi phí thực tế và hàm heuristic ước lượng.' },
      { q: 'HTTP Status Code 401 và 403 khác nhau ở điểm nào?', a: '401 là chưa xác thực danh tính (Unauthorized), 403 là đã xác thực nhưng không đủ quyền (Forbidden).' },
      { q: 'Số buổi nghỉ tối đa để không bị cấm thi ở đa số ĐH Việt Nam?', a: 'Không vượt quá 20% tổng số tiết của học phần.' },
    ];
    let idx = 0;

    const renderCard = () => {
      if (!frontEl || !backEl || !counterEl) return;
      cardEl?.classList.remove('flipped');
      frontEl.textContent = cards[idx].q;
      backEl.textContent = cards[idx].a;
      counterEl.textContent = `Thẻ ${idx + 1} / ${cards.length}`;
    };

    cardEl?.addEventListener('click', () => cardEl.classList.toggle('flipped'));
    document.getElementById('prevCardBtn')?.addEventListener('click', () => {
      idx = (idx - 1 + cards.length) % cards.length;
      renderCard();
    });
    document.getElementById('nextCardBtn')?.addEventListener('click', () => {
      idx = (idx + 1) % cards.length;
      renderCard();
    });
    renderCard();

    if (notesInput && genBtn && quizBox) {
      notesInput.value =
        'CPU: Bộ xử lý trung tâm thực thi lệnh máy tính\n' +
        'RAM: Bộ nhớ truy cập ngẫu nhiên lưu dữ liệu tạm thời\n' +
        'SQL: Ngôn ngữ truy vấn có cấu trúc dùng cho CSDL quan hệ\n' +
        'Agile: Phương pháp phát triển phần mềm lặp và linh hoạt';

      const buildQuizFromNotes = () => {
        const lines = notesInput.value
          .split('\n')
          .map((l) => l.trim())
          .filter((l) => l.includes(':') || l.includes('là'));

        if (lines.length < 2) {
          showToast('Hãy nhập ít nhất 2 dòng theo mẫu "Khái niệm: Định nghĩa".', 'warning');
          return;
        }

        const pairs = lines.map((line) => {
          const sep = line.includes(':') ? ':' : 'là';
          const parts = line.split(sep);
          return {
            term: parts[0].trim(),
            def: parts.slice(1).join(sep).trim(),
          };
        });

        quizBox.innerHTML = pairs
          .map((p, qIdx) => {
            const distractors = pairs.filter((_, i) => i !== qIdx).map((x) => x.def);
            while (distractors.length < 3) {
              distractors.push('Một khái niệm phần cứng ngoại vi không liên quan');
            }
            const opts = [p.def, ...distractors.slice(0, 3)].sort(() => Math.random() - 0.5);
            return `
              <div class="card p-4 mb-3" style="box-shadow:none;border:1px solid var(--border);">
                <div class="font-bold mb-2">Câu ${qIdx + 1}: Khái niệm "${escapeHtml(p.term)}" có nghĩa là gì?</div>
                <div class="flex flex-col gap-2">
                  ${opts
                    .map((opt, oIdx) => {
                      const letter = ['A', 'B', 'C', 'D'][oIdx];
                      const isRight = opt === p.def;
                      return `<button type="button" class="quiz-option js-quiz-opt" data-correct="${isRight}">${letter}. ${escapeHtml(opt)}</button>`;
                    })
                    .join('')}
                </div>
              </div>
            `;
          })
          .join('');
      };

      quizBox.addEventListener('click', (e) => {
        const btn = e.target.closest('.js-quiz-opt');
        if (!btn || btn.dataset.answered) return;
        const parent = btn.parentElement;
        parent.querySelectorAll('.js-quiz-opt').forEach((b) => {
          b.dataset.answered = 'true';
          if (b.dataset.correct === 'true') b.classList.add('is-correct');
        });
        if (btn.dataset.correct === 'true') {
          window.CampusMateWorkspace?.awardXP(5, 'Trả lời đúng Quiz ôn thi');
        } else {
          btn.classList.add('is-wrong');
          showToast('Chưa đúng rồi, đáp án xanh là đáp án chuẩn nhé!', 'warning');
        }
      });

      genBtn.addEventListener('click', () => {
        buildQuizFromNotes();
        showToast('Đã tạo bộ câu hỏi trắc nghiệm ABCD từ ghi chú của bạn!', 'success');
      });
      buildQuizFromNotes();
    }
  }

  /* ==========================================================================
   * 6. Virtual Study Room (Web Audio Ambient Soundscape + Synced Pomodoro)
   * ========================================================================== */

  let audioCtx = null;
  let activeSoundNode = null;
  let activeSoundType = null;

  function stopAmbientSound() {
    if (activeSoundNode) {
      try {
        activeSoundNode.stop();
        activeSoundNode.disconnect();
      } catch (e) {
        /* ignore */
      }
      activeSoundNode = null;
    }
    activeSoundType = null;
    document.querySelectorAll('.js-sound-btn').forEach((b) => b.classList.remove('btn-primary'));
  }

  function playAmbientSound(type) {
    if (activeSoundType === type) {
      stopAmbientSound();
      showToast('Đã tắt âm thanh nền phòng học.', 'info');
      return;
    }
    stopAmbientSound();

    try {
      const AudioContextCls = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextCls) {
        showToast('Trình duyệt không hỗ trợ Web Audio.', 'warning');
        return;
      }
      if (!audioCtx) audioCtx = new AudioContextCls();

      const bufferSize = audioCtx.sampleRate * 2;
      const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
      const output = buffer.getChannelData(0);

      // Brown/pink filtered noise for relaxing rain / lo-fi room ambience
      let lastOut = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        output[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = output[i];
        output[i] *= type === 'rain' ? 0.35 : type === 'lofi' ? 0.18 : 0.25;
      }

      const source = audioCtx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;

      const filter = audioCtx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = type === 'rain' ? 1200 : type === 'lofi' ? 420 : 850;

      source.connect(filter);
      filter.connect(audioCtx.destination);
      source.start();

      activeSoundNode = source;
      activeSoundType = type;
      document.querySelector(`.js-sound-btn[data-sound="${type}"]`)?.classList.add('btn-primary');
      showToast(`Đang phát âm thanh tập trung: ${type === 'rain' ? 'Tiếng mưa dịu nhẹ' : type === 'lofi' ? 'Tần số Lo-fi ấm' : 'Quán cà phê thư viện'}`, 'success');
    } catch (e) {
      showToast('Không thể khởi tạo âm thanh nền.', 'warning');
    }
  }

  function initVirtualStudyRoom() {
    document.querySelectorAll('.js-sound-btn').forEach((btn) => {
      btn.addEventListener('click', () => playAmbientSound(btn.dataset.sound));
    });

    document.getElementById('studyRoom25Btn')?.addEventListener('click', () => {
      window.CampusMatePomodoro?.setMinutes(25);
    });
    document.getElementById('studyRoom50Btn')?.addEventListener('click', () => {
      window.CampusMatePomodoro?.setMinutes(50);
    });
  }

  /* ==========================================================================
   * 7. Homework Helpers: 1-Click File Renamer, APA/IEEE Citation, Word Count
   * ========================================================================== */

  function initHomeworkTools() {
    // 7a. File Renamer
    const subjInput = document.getElementById('renameSubjectInput');
    const typeInput = document.getElementById('renameTypeInput');
    const extInput = document.getElementById('renameExtInput');
    const previewEl = document.getElementById('renamePreviewOutput');
    const copyNameBtn = document.getElementById('copyFileNameBtn');

    const normalizeSlug = (str) =>
      String(str || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/đ/g, 'd')
        .replace(/Đ/g, 'D')
        .replace(/[^a-zA-Z0-9]+/g, '')
        .trim();

    const updateFileName = () => {
      if (!previewEl) return;
      const u = getUser() || { studentId: '123001456', fullName: 'Kerry Nguyen' };
      const mssv = normalizeSlug(u.studentId || '123001456');
      const name = normalizeSlug(u.fullName || 'KerryNguyen');
      const subj = normalizeSlug(subjInput?.value || 'KinhTeViMo') || 'MonHoc';
      const type = normalizeSlug(typeInput?.value || 'TieuLuan') || 'BaiTap';
      const ext = extInput?.value || 'pdf';
      previewEl.value = `${mssv}_${name}_${subj}_${type}.${ext}`;
    };

    [subjInput, typeInput, extInput].forEach((el) => el?.addEventListener('input', updateFileName));
    copyNameBtn?.addEventListener('click', () => {
      if (!previewEl) return;
      navigator.clipboard?.writeText(previewEl.value).catch(() => {});
      showToast(`Đã sao chép tên file chuẩn: ${previewEl.value}`, 'success');
    });
    updateFileName();

    // 7b. Citation Generator (APA / IEEE)
    const citAuthor = document.getElementById('citAuthorInput');
    const citYear = document.getElementById('citYearInput');
    const citTitle = document.getElementById('citTitleInput');
    const citSource = document.getElementById('citSourceInput');
    const citStyle = document.getElementById('citStyleSelect');
    const citOut = document.getElementById('citPreviewOutput');

    const updateCitation = () => {
      if (!citOut) return;
      const a = citAuthor?.value.trim() || 'Nguyễn Văn A';
      const y = citYear?.value.trim() || '2026';
      const t = citTitle?.value.trim() || 'Ứng dụng Trí tuệ nhân tạo trong giáo dục đại học';
      const s = citSource?.value.trim() || 'https://campusmate.vn/research';
      const style = citStyle?.value || 'APA';

      if (style === 'IEEE') {
        citOut.value = `[1] ${a}, "${t}," ${s}, ${y}.`;
      } else {
        citOut.value = `${a}. (${y}). ${t}. Truy xuất từ ${s}`;
      }
    };

    [citAuthor, citYear, citTitle, citSource, citStyle].forEach((el) => el?.addEventListener('input', updateCitation));
    document.getElementById('copyCitBtn')?.addEventListener('click', () => {
      if (!citOut) return;
      navigator.clipboard?.writeText(citOut.value).catch(() => {});
      showToast('Đã sao chép trích dẫn chuẩn vào clipboard!', 'success');
    });
    updateCitation();

    // 7c. Word Counter & Page Limit Checker
    const essayInput = document.getElementById('essayTextInput');
    const limitInput = document.getElementById('essayWordLimit');
    const statsOut = document.getElementById('essayStatsOut');

    const updateWordStats = () => {
      if (!essayInput || !statsOut) return;
      const text = essayInput.value.trim();
      const words = text ? text.split(/\s+/).length : 0;
      const charsNoSpace = essayInput.value.replace(/\s+/g, '').length;
      const pages = (words / 350).toFixed(1);
      const limit = parseInt(limitInput?.value || '1000', 10) || 1000;
      const over = words > limit;

      statsOut.innerHTML = `
        <span class="badge ${over ? 'badge-accent' : 'badge-primary'}">${words} / ${limit} từ ${over ? '(Vượt giới hạn!)' : ''}</span>
        <span class="badge badge-neutral">${charsNoSpace} ký tự (không dấu cách)</span>
        <span class="badge badge-secondary">~${pages} trang A4</span>
      `;
    };

    essayInput?.addEventListener('input', updateWordStats);
    limitInput?.addEventListener('input', updateWordStats);
    updateWordStats();
  }

  /* ==========================================================================
   * 8. Document Repo Filter & Empty State
   * ========================================================================== */

  function initDocFilterAndSearch() {
    const input = document.getElementById('learningSearchInput');
    const grid = document.querySelector('#document-repo .doc-grid');
    if (!grid) return;

    const filterDocs = (keyword) => {
      const q = keyword.trim().toLowerCase();
      const cards = grid.querySelectorAll('.doc-card');
      let visible = 0;
      cards.forEach((c) => {
        const match = !q || c.textContent.toLowerCase().includes(q);
        c.style.display = match ? '' : 'none';
        if (match) visible += 1;
      });

      let emptyBox = document.getElementById('learningDocEmptyState');
      if (visible === 0) {
        if (!emptyBox) {
          emptyBox = document.createElement('div');
          emptyBox.id = 'learningDocEmptyState';
          emptyBox.style.gridColumn = '1 / -1';
          emptyBox.innerHTML = createEmptyStateHTML(
            'Không tìm thấy tài liệu phù hợp',
            'Thử xóa bộ lọc hoặc gửi yêu cầu săn tài liệu tại Cộng đồng liên trường.',
            'clearLearningDocFilter'
          );
          grid.appendChild(emptyBox);
          document.getElementById('clearLearningDocFilter')?.addEventListener('click', () => {
            if (input) input.value = '';
            filterDocs('');
          });
        }
      } else if (emptyBox) {
        emptyBox.remove();
      }
    };

    input?.addEventListener('input', () => filterDocs(input.value));
    document.getElementById('headerSearchClear')?.addEventListener('click', () => {
      if (input) input.value = '';
      filterDocs('');
    });

    document.querySelectorAll('.doc-download-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const name = btn.dataset.doc || 'Tài liệu';
        showToast(`Đang tải xuống: ${name}`, 'success');
      });
    });
  }

  /* ==========================================================================
   * 8b. Course Notes & Quick 10 <-> 4.0 Score Converter
   * ========================================================================== */

  function initCourseNotesAndQuickConvert() {
    const form = document.getElementById('courseNoteForm');
    const list = document.getElementById('courseNotesList');
    const countBadge = document.getElementById('courseNotesCountBadge');
    const KEY = STORAGE_KEYS.COURSE_NOTES || 'campusmate_course_notes';

    const DEFAULT_NOTES = [
      { id: 'cn1', subject: 'Lập trình Web', content: 'Tuần sau nộp bản demo Responsive + báo cáo ERD (trước 23:59 Thứ 6).', date: 'Hôm nay' },
      { id: 'cn2', subject: 'Cơ sở dữ liệu', content: 'Ôn kỹ chuẩn hóa 3NF, khóa ngoại và câu lệnh GROUP BY / HAVING.', date: 'Hôm qua' },
    ];

    const renderNotes = () => {
      if (!list) return;
      const notes = Store.get(KEY, DEFAULT_NOTES);
      if (countBadge) countBadge.textContent = `${notes.length} ghi chú`;
      if (!notes.length) {
        list.innerHTML = createEmptyStateHTML('Chưa có ghi chú môn học', 'Thêm ghi chú nhanh để nhớ dặn dò của giảng viên.');
        return;
      }
      list.innerHTML = notes
        .map((n) => `
          <div class="mini-list-item">
            <div class="mini-list-info">
              <div class="mini-list-title"><span class="badge badge-lavender" style="margin-right:6px;">${escapeHtml(n.subject)}</span> ${escapeHtml(n.date || 'Mới lưu')}</div>
              <div class="mini-list-sub" style="white-space:normal;margin-top:4px;color:var(--text);">${escapeHtml(n.content)}</div>
            </div>
            <button type="button" class="btn btn-ghost btn-sm js-del-cnote" data-id="${n.id}" aria-label="Xóa ghi chú"><i class="fa-solid fa-trash text-accent"></i></button>
          </div>
        `)
        .join('');
    };

    form?.addEventListener('submit', (e) => {
      e.preventDefault();
      const subj = document.getElementById('cnSubjectInput')?.value.trim();
      const content = document.getElementById('cnContentInput')?.value.trim();
      if (!subj || !content) return;
      const notes = Store.get(KEY, DEFAULT_NOTES);
      notes.unshift({ id: `cn_${Date.now()}`, subject: subj, content, date: 'Vừa xong' });
      Store.set(KEY, notes);
      form.reset();
      renderNotes();
      showToast('Đã lưu ghi chú môn học!', 'success');
    });

    list?.addEventListener('click', (e) => {
      const del = e.target.closest('.js-del-cnote');
      if (!del) return;
      const notes = Store.get(KEY, DEFAULT_NOTES).filter((n) => n.id !== del.dataset.id);
      Store.set(KEY, notes);
      renderNotes();
    });

    renderNotes();

    // Quick 1-click 10 -> Letter -> 4.0 converter
    const scoreIn = document.getElementById('quickScore10Input');
    const outBox = document.getElementById('quickScoreConvertResult');
    const regSelect = document.getElementById('gpaScaleSelect');

    const updateQuickConvert = () => {
      if (!scoreIn || !outBox) return;
      const val = Math.min(10, Math.max(0, parseFloat(scoreIn.value) || 0));
      const scaleKey = regSelect?.value || Store.get(STORAGE_KEYS.GPA_SCALE, 'Đại học Lạc Hồng');
      const scale = (CM.UNIVERSITY_GRADE_SCALES && CM.UNIVERSITY_GRADE_SCALES[scaleKey]) || CM.UNIVERSITY_GRADE_SCALES['Đại học Lạc Hồng'];
      const conv = (scale?.rules || []).find((r) => val >= r.min10) || { letter: 'F', gpa4: 0.0 };
      const rank = conv.gpa4 >= 3.6 ? 'Xuất sắc' : conv.gpa4 >= 3.2 ? 'Giỏi' : conv.gpa4 >= 2.5 ? 'Khá' : conv.gpa4 >= 2.0 ? 'Trung bình' : 'Cần cải thiện';
      outBox.innerHTML = `
        <div class="flex items-center justify-between flex-wrap gap-3">
          <div>
            <div class="text-xs text-muted">Điểm chữ tương ứng</div>
            <div class="h3 m-0 text-primary">${escapeHtml(conv.letter)}</div>
          </div>
          <div>
            <div class="text-xs text-muted">Thang điểm 4.0</div>
            <div class="h3 m-0 text-secondary">${Number(conv.gpa4).toFixed(1)}</div>
          </div>
          <div>
            <div class="text-xs text-muted">Xếp loại</div>
            <span class="badge ${conv.gpa4 >= 3.2 ? 'badge-secondary' : conv.gpa4 >= 2.0 ? 'badge-primary' : 'badge-accent'}">${rank}</span>
          </div>
        </div>
      `;
    };

    scoreIn?.addEventListener('input', updateQuickConvert);
    regSelect?.addEventListener('change', updateQuickConvert);
    updateQuickConvert();
  }

  /* ==========================================================================
   * 8c. Document Storage & Auto Mock Exam Generator from User/Lecturer Docs
   * ========================================================================== */

  function initDocStorageAndMockExam() {
    const form = document.getElementById('userDocUploadForm');
    const fileIn = document.getElementById('udFileInput');
    const contentIn = document.getElementById('udContentInput');
    const docsListEl = document.getElementById('userDocsList');
    const countBadge = document.getElementById('userDocsCountBadge');
    const docSelect = document.getElementById('mockDocSelect');
    const genBtn = document.getElementById('generateMockExamBtn');
    const runnerBox = document.getElementById('mockExamRunnerBox');
    const timerBadge = document.getElementById('mockExamTimerBadge');
    const historyEl = document.getElementById('mockExamHistoryList');
    if (!docsListEl || !runnerBox) return;

    const DOCS_KEY = STORAGE_KEYS.USER_DOCS || 'campusmate_user_docs';
    const HIST_KEY = STORAGE_KEYS.MOCK_EXAMS || 'campusmate_mock_exams';
    const user = getUser() || { fullName: 'Kerry Nguyen', role: 'Student' };

    const DEFAULT_USER_DOCS = [
      {
        id: 'ud_1',
        title: 'Tóm tắt Cơ sở dữ liệu & Chuẩn hóa SQL',
        subject: 'Cơ sở dữ liệu',
        author: 'TS. Nguyễn Minh Quân',
        authorRole: 'Lecturer',
        date: '11/12/2026',
        content: [
          'Khóa chính (Primary Key): Thuộc tính hoặc tập thuộc tính dùng để định danh duy nhất mỗi bản ghi trong bảng và không được chứa giá trị NULL.',
          'Khóa ngoại (Foreign Key): Thuộc tính liên kết dữ liệu giữa hai bảng và đảm bảo toàn vẹn tham chiếu trong cơ sở dữ liệu quan hệ.',
          'Dạng chuẩn 1NF: Mọi thuộc tính trong bảng chỉ chứa giá trị nguyên tố và không có nhóm lặp lại.',
          'Dạng chuẩn 2NF: Thỏa mãn 1NF và mọi thuộc tính không khóa đều phụ thuộc hàm đầy đủ vào toàn bộ khóa chính.',
          'Dạng chuẩn 3NF: Thỏa mãn 2NF và không có thuộc tính không khóa nào phụ thuộc bắc cầu vào khóa chính.',
          'Câu lệnh GROUP BY: Dùng trong SQL để gom nhóm các dòng dữ liệu có cùng giá trị nhằm tính toán hàm tổng hợp như COUNT, SUM, AVG.',
          'Mệnh đề HAVING: Dùng để lọc điều kiện trên các nhóm dữ liệu sau khi đã thực hiện gom nhóm bằng GROUP BY.',
        ].join('\n'),
      },
      {
        id: 'ud_2',
        title: 'Ghi chú Lập trình Web Hiện đại (HTML/CSS/JS)',
        subject: 'Lập trình Web',
        author: 'Kerry Nguyen',
        authorRole: 'Student',
        date: '12/12/2026',
        content: [
          'DOM (Document Object Model): Cấu trúc cây đại diện cho toàn bộ phần tử HTML giúp JavaScript đọc và thay đổi giao diện động.',
          'LocalStorage: Bộ nhớ cục bộ trên trình duyệt lưu dữ liệu dạng cặp khóa-giá trị và không bị mất khi tải lại trang.',
          'CSS Flexbox: Mô hình bố cục một chiều giúp căn chỉnh và phân bố khoảng cách giữa các phần tử theo hàng ngang hoặc cột dọc.',
          'CSS Grid: Hệ thống bố cục hai chiều mạnh mẽ cho phép chia lưới đồng thời cả hàng và cột.',
          'Responsive Design: Kỹ thuật thiết kế giao diện tự động thích ứng mượt mà với điện thoại, máy tính bảng và màn hình máy tính.',
          'REST API: Chuẩn thiết kế giao diện lập trình ứng dụng sử dụng các phương thức HTTP như GET, POST, PUT, DELETE để trao đổi dữ liệu JSON.',
        ].join('\n'),
      },
    ];

    let docs = Store.get(DOCS_KEY, null);
    if (!Array.isArray(docs) || !docs.length) {
      docs = DEFAULT_USER_DOCS;
      Store.set(DOCS_KEY, docs);
    }

    let examTimer = null;
    let examSecondsLeft = 0;
    let currentQuestions = [];
    let currentExamDocTitle = '';

    const stopExamTimer = () => {
      if (examTimer) {
        clearInterval(examTimer);
        examTimer = null;
      }
      if (timerBadge) timerBadge.style.display = 'none';
    };

    const renderDocsAndSelect = () => {
      docs = Store.get(DOCS_KEY, DEFAULT_USER_DOCS);
      if (countBadge) countBadge.textContent = `${docs.length} tài liệu đã lưu`;

      if (docSelect) {
        docSelect.innerHTML = docs
          .map((d) => `<option value="${d.id}">${escapeHtml(d.title)} (${escapeHtml(d.subject)})</option>`)
          .join('');
      }

      docsListEl.innerHTML = docs
        .map((d) => `
          <div class="mini-list-item">
            <div class="mini-list-info" style="min-width:0;">
              <div class="mini-list-title">${escapeHtml(d.title)}</div>
              <div class="mini-list-sub">
                <span class="badge badge-neutral" style="font-size:0.65rem;">${escapeHtml(d.subject)}</span>
                ${d.authorRole === 'Lecturer' ? '<span class="badge badge-primary" style="font-size:0.65rem;">GV</span>' : ''}
                ${escapeHtml(d.author)} • ${escapeHtml(d.date)}
              </div>
            </div>
            <div class="flex gap-1">
              <button type="button" class="btn btn-soft btn-sm js-quick-exam" data-id="${d.id}" title="Tạo đề thi thử ngay"><i class="fa-solid fa-play"></i> Thi thử</button>
              <button type="button" class="btn btn-ghost btn-sm js-del-udoc" data-id="${d.id}" title="Xóa tài liệu"><i class="fa-solid fa-trash text-accent"></i></button>
            </div>
          </div>
        `)
        .join('');
    };

    const renderHistory = () => {
      if (!historyEl) return;
      const hist = Store.get(HIST_KEY, []);
      if (!hist.length) {
        historyEl.innerHTML = '<div class="text-xs text-muted">Chưa có lượt thi thử nào. Hãy tạo đề thi thử đầu tiên bên trên!</div>';
        return;
      }
      historyEl.innerHTML = hist
        .slice(0, 5)
        .map((h) => `
          <div class="mini-list-item" style="padding:8px 10px;">
            <div>
              <div class="mini-list-title" style="font-size:0.82rem;">${escapeHtml(h.docTitle)}</div>
              <div class="mini-list-sub" style="font-size:0.74rem;">Đúng ${h.correct}/${h.total} câu • ${escapeHtml(h.time)}</div>
            </div>
            <span class="badge ${h.score10 >= 8 ? 'badge-secondary' : h.score10 >= 5 ? 'badge-primary' : 'badge-accent'}">${h.score10.toFixed(1)} / 10</span>
          </div>
        `)
        .join('');
    };

    const generateQuestionsFromText = (text, desiredCount) => {
      const lines = String(text || '')
        .split(/\n+|(?<=[.!?])\s+/)
        .map((l) => l.trim())
        .filter((l) => l.length >= 18);

      const pairs = [];
      lines.forEach((line) => {
        const colonIdx = line.indexOf(':');
        if (colonIdx > 2 && colonIdx < 55) {
          const term = line.slice(0, colonIdx).replace(/^[-•*\d.)\s]+/, '').trim();
          const def = line.slice(colonIdx + 1).trim();
          if (term.length >= 2 && def.length >= 12) {
            pairs.push({ term, def, source: line });
            return;
          }
        }
        const words = line.split(/\s+/);
        if (words.length >= 6) {
          const keyIdx = Math.min(words.length - 2, Math.max(1, Math.floor(words.length / 3)));
          const keyPhrase = words.slice(keyIdx, keyIdx + 2).join(' ').replace(/[.,;:!?()]/g, '');
          if (keyPhrase.length >= 4) {
            pairs.push({
              term: keyPhrase,
              def: line.replace(keyPhrase, '______'),
              source: line,
              isCloze: true,
            });
          }
        }
      });

      const fallbackDistractors = [
        'Một giao thức truyền tải dữ liệu không đồng bộ trên tầng vật lý',
        'Kỹ thuật nén ảnh nhị phân chỉ áp dụng cho hệ điều hành cũ',
        'Công cụ chỉ dùng để trang trí màu sắc mà không lưu trữ dữ liệu',
        'Quy trình bỏ qua toàn bộ kiểm thử và xác thực hệ thống',
      ];

      const questions = [];
      const maxQ = Math.min(desiredCount, Math.max(1, pairs.length));
      for (let i = 0; i < maxQ; i++) {
        const item = pairs[i % pairs.length];
        const correct = item.isCloze ? item.term : item.def;
        const pool = pairs
          .filter((_, idx) => idx !== i % pairs.length)
          .map((p) => (item.isCloze ? p.term : p.def))
          .filter((v) => v && v !== correct);

        const distractors = [];
        while (distractors.length < 3 && pool.length > 0) {
          const pick = pool.splice(Math.floor(Math.random() * pool.length), 1)[0];
          if (!distractors.includes(pick)) distractors.push(pick);
        }
        while (distractors.length < 3) {
          distractors.push(fallbackDistractors[distractors.length % fallbackDistractors.length]);
        }

        const options = [correct, ...distractors].sort(() => Math.random() - 0.5);
        questions.push({
          prompt: item.isCloze
            ? `Điền cụm từ chính xác vào chỗ trống theo tài liệu: "${item.def}"`
            : `Theo tài liệu đã lưu, khái niệm "${item.term}" được hiểu chính xác là gì?`,
          options,
          correctIndex: options.indexOf(correct),
          explanation: item.source,
        });
      }
      return questions;
    };

    const startMockExam = (docId) => {
      const doc = Store.get(DOCS_KEY, DEFAULT_USER_DOCS).find((d) => d.id === docId);
      if (!doc) return;
      const count = parseInt(document.getElementById('mockCountSelect')?.value || '5', 10);
      currentQuestions = generateQuestionsFromText(doc.content, count);
      currentExamDocTitle = doc.title;

      if (!currentQuestions.length) {
        showToast('Tài liệu quá ngắn! Hãy thêm ít nhất 2-3 câu kiến thức để tạo đề thi thử.', 'warning');
        return;
      }

      stopExamTimer();
      examSecondsLeft = currentQuestions.length * 60;
      if (timerBadge) {
        timerBadge.style.display = 'inline-flex';
        const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
        timerBadge.innerHTML = `<i class="fa-regular fa-clock"></i> ${fmt(examSecondsLeft)}`;
        examTimer = setInterval(() => {
          examSecondsLeft -= 1;
          timerBadge.innerHTML = `<i class="fa-regular fa-clock"></i> ${fmt(Math.max(0, examSecondsLeft))}`;
          if (examSecondsLeft <= 0) {
            stopExamTimer();
            document.getElementById('submitMockExamBtn')?.click();
          }
        }, 1000);
      }

      runnerBox.innerHTML = `
        <form id="activeMockExamForm" class="flex flex-col gap-3">
          <div class="text-xs font-semibold text-primary">Đề thi thử sinh tự động từ: ${escapeHtml(doc.title)} (${currentQuestions.length} câu)</div>
          ${currentQuestions
            .map(
              (q, qi) => `
            <div class="p-3" style="border-radius:12px;background:var(--surface-muted);border:1px solid var(--border-light);">
              <div class="font-semibold text-xs mb-2">Câu ${qi + 1}: ${escapeHtml(q.prompt)}</div>
              <div class="flex flex-col gap-1">
                ${q.options
                  .map(
                    (opt, oi) => `
                  <label class="form-check text-xs" style="align-items:flex-start;">
                    <input type="radio" name="mq_${qi}" value="${oi}">
                    <span><strong>${String.fromCharCode(65 + oi)}.</strong> ${escapeHtml(opt)}</span>
                  </label>
                `
                  )
                  .join('')}
              </div>
              <div class="text-xs mt-2" id="mqFeedback_${qi}" style="display:none;"></div>
            </div>
          `
            )
            .join('')}
          <button type="submit" class="btn btn-primary" id="submitMockExamBtn"><i class="fa-solid fa-check-double"></i> Nộp bài &amp; Chấm điểm ngay</button>
        </form>
      `;

      document.getElementById('activeMockExamForm')?.addEventListener('submit', (e) => {
        e.preventDefault();
        stopExamTimer();
        let correct = 0;
        currentQuestions.forEach((q, qi) => {
          const picked = e.target.querySelector(`input[name="mq_${qi}"]:checked`);
          const fb = document.getElementById(`mqFeedback_${qi}`);
          const isOk = picked && parseInt(picked.value, 10) === q.correctIndex;
          if (isOk) correct += 1;
          if (fb) {
            fb.style.display = 'block';
            fb.style.color = isOk ? '#169480' : 'var(--danger)';
            fb.innerHTML = isOk
              ? `✅ Chính xác! <em>(${escapeHtml(q.explanation)})</em>`
              : `❌ Chưa đúng — Đáp án đúng là <strong>${String.fromCharCode(65 + q.correctIndex)}</strong>. <em>Trích tài liệu: ${escapeHtml(q.explanation)}</em>`;
          }
        });

        const score10 = (correct / currentQuestions.length) * 10;
        const hist = Store.get(HIST_KEY, []);
        hist.unshift({
          docTitle: currentExamDocTitle,
          correct,
          total: currentQuestions.length,
          score10,
          time: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) + ' hôm nay',
        });
        Store.set(HIST_KEY, hist.slice(0, 15));
        renderHistory();
        showToast(`Hoàn thành bài thi thử: ${score10.toFixed(1)}/10 điểm (${correct}/${currentQuestions.length} câu đúng)!`, 'success', true);
      });
    };

    // Read uploaded .txt/.md/.csv file automatically
    fileIn?.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const titleIn = document.getElementById('udTitleInput');
      if (titleIn && !titleIn.value) titleIn.value = file.name.replace(/\.[^.]+$/, '');
      if (/\.(txt|md|csv)$/i.test(file.name)) {
        const reader = new FileReader();
        reader.onload = () => {
          if (contentIn) contentIn.value = String(reader.result || '').trim();
          showToast(`Đã đọc toàn bộ nội dung từ file "${file.name}"!`, 'success');
        };
        reader.readAsText(file, 'UTF-8');
      } else {
        showToast(`Đã đính kèm "${file.name}". Hãy dán thêm nội dung tóm tắt bên dưới để sinh câu hỏi thi thử chính xác!`, 'info');
      }
    });

    form?.addEventListener('submit', (e) => {
      e.preventDefault();
      const title = document.getElementById('udTitleInput')?.value.trim();
      const subject = document.getElementById('udSubjectInput')?.value.trim();
      const content = contentIn?.value.trim();
      if (!title || !subject || !content) return;

      const list = Store.get(DOCS_KEY, DEFAULT_USER_DOCS);
      const newDoc = {
        id: `ud_${Date.now()}`,
        title,
        subject,
        author: user.fullName,
        authorRole: CM.isLecturer(user) ? 'Lecturer' : 'Student',
        date: new Date().toLocaleDateString('vi-VN'),
        content,
      };
      list.unshift(newDoc);
      Store.set(DOCS_KEY, list);
      form.reset();
      renderDocsAndSelect();
      if (docSelect) docSelect.value = newDoc.id;
      showToast(`Đã lưu tài liệu "${title}" vào Kho! Bấm "Tạo đề thi thử" để ôn luyện ngay.`, 'success', true);
    });

    docsListEl.addEventListener('click', (e) => {
      const quick = e.target.closest('.js-quick-exam');
      if (quick) {
        if (docSelect) docSelect.value = quick.dataset.id;
        startMockExam(quick.dataset.id);
        return;
      }
      const del = e.target.closest('.js-del-udoc');
      if (del) {
        const list = Store.get(DOCS_KEY, DEFAULT_USER_DOCS).filter((d) => d.id !== del.dataset.id);
        Store.set(DOCS_KEY, list);
        renderDocsAndSelect();
      }
    });

    genBtn?.addEventListener('click', () => {
      if (docSelect?.value) startMockExam(docSelect.value);
    });

    window.addEventListener('campusmate:powersave', (e) => {
      if (e.detail?.active) stopExamTimer();
    });

    renderDocsAndSelect();
    renderHistory();
  }

  /* ==========================================================================
   * 9. Bootstrap Learning Center
   * ========================================================================== */

  document.addEventListener('DOMContentLoaded', () => {
    initGpaModule();
    initStrategiesAndFinalCalc();
    initTimetableSandbox();
    initFiveTotTracker();
    initFlashcardsAndQuiz();
    initVirtualStudyRoom();
    initHomeworkTools();
    initDocFilterAndSearch();
    initCourseNotesAndQuickConvert();
    initDocStorageAndMockExam();
  });
})();
