/**
 * ============================================================================
 * CampusMate — Student Support, Wellbeing & Multi-Campus Settings (support.html)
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
    setUser,
    hydrateUserProfileUI,
    showToast,
    escapeHtml,
    createEmptyStateHTML,
  } = CM;

  const FAQ_ITEMS = [
    { q: 'Làm sao để đăng ký học lại hoặc học cải thiện điểm D/C?', a: 'Vào cổng đào tạo của trường trong đợt đăng ký tín chỉ bổ sung, chọn lại mã học phần tương ứng. Điểm cao hơn sẽ thay thế trong GPA tích lũy (tùy quy chế từng trường). Bạn có thể mô phỏng trước ở mục Học tập & GPA!' },
    { q: 'Nghỉ bao nhiêu buổi thì bị cấm thi cuối kỳ?', a: 'Đa số trường quy định không nghỉ quá 20% tổng số tiết của môn (thường là tối đa 3 buổi với môn 15 buổi). Hãy dùng nút "-1 buổi nghỉ" trên Dashboard để theo dõi.' },
    { q: 'Quy trình xin bảo lưu kết quả học tập như thế nào?', a: 'Nộp đơn xin tạm ngừng học (kèm lý do sức khỏe/hoàn cảnh) tại Phòng Đào tạo trước kỳ thi kết thúc học phần tối thiểu 2 tuần.' },
    { q: 'Tìm đồ thất lạc trên CampusMate có bị người ngoài trường thấy không?', a: 'Không! Mục Lost & Found của CampusMate khóa phạm vi nội bộ theo đúng Trường ĐH bạn đã xác thực trong hồ sơ.' },
  ];

  function initTabs() {
    const btns = document.querySelectorAll('.support-subtabs .subtab-btn');
    const panels = document.querySelectorAll('.support-subtabs .subtab-panel');
    const activate = (id) => {
      btns.forEach((b) => b.classList.toggle('active', b.dataset.tab === id));
      panels.forEach((p) => p.classList.toggle('active', p.id === id));
    };
    btns.forEach((b) => b.addEventListener('click', () => activate(b.dataset.tab)));

    const hash = window.location.hash.replace('#', '');
    if (hash === 'wifi-decoder') activate('fresher-guide');
    else if (hash && document.getElementById(hash)) activate(hash);
  }

  /* ==========================================================================
   * 1. Freshers Checklist + Wifi Lookup + Room Code Decoder + FAQ
   * ========================================================================== */

  function initFreshersAndWifi() {
    const checkListEl = document.getElementById('fresherChecklist');
    const defaults = [
      { id: 'fr1', text: 'Làm thẻ sinh viên tích hợp thẻ ngân hàng liên kết trường', done: true },
      { id: 'fr2', text: 'Đăng ký / Nộp Bảo hiểm Y tế (BHYT) sinh viên đúng hạn', done: true },
      { id: 'fr3', text: 'Kích hoạt email sinh viên .edu.vn và đổi mật khẩu bảo mật', done: true },
      { id: 'fr4', text: 'Nắm rõ 4 bẫy lừa đảo SV phổ biến: việc nhẹ lương cao, cọc phòng trọ online, đa cấp, vay tín dụng đen', done: false },
      { id: 'fr5', text: 'Tham gia Ngày hội CLB & Kết nối cố vấn học tập lớp', done: false },
    ];
    const getChecks = () => Store.get(STORAGE_KEYS.FRESHER_CHECK, defaults);

    const renderChecks = () => {
      if (!checkListEl) return;
      const items = getChecks();
      checkListEl.innerHTML = items
        .map((c) => `
          <label class="task-item ${c.done ? 'is-completed' : ''}" style="cursor:pointer;">
            <input type="checkbox" class="task-checkbox js-fresher-cb" data-id="${c.id}" ${c.done ? 'checked' : ''}>
            <div class="task-content"><div class="task-title">${escapeHtml(c.text)}</div></div>
          </label>
        `)
        .join('');
    };

    checkListEl?.addEventListener('change', (e) => {
      const cb = e.target.closest('.js-fresher-cb');
      if (!cb) return;
      const items = getChecks();
      const found = items.find((i) => i.id === cb.dataset.id);
      if (found) {
        found.done = cb.checked;
        Store.set(STORAGE_KEYS.FRESHER_CHECK, items);
        renderChecks();
      }
    });
    renderChecks();

    // Wifi Table & Form
    const wifiListEl = document.getElementById('wifiListContainer');
    const wifiFilter = document.getElementById('wifiUniFilter');
    const wifiForm = document.getElementById('wifiAddForm');

    const renderWifi = () => {
      if (!wifiListEl) return;
      const list = Store.get(STORAGE_KEYS.WIFI_LIST, []);
      const uni = wifiFilter?.value || 'all';
      const visible = uni === 'all' ? list : list.filter((w) => w.university === uni);
      wifiListEl.innerHTML = visible
        .map((w) => `
          <div class="mini-list-item">
            <div class="mini-list-left">
              <span class="mini-list-icon bg-primary-soft text-primary"><i class="fa-solid fa-wifi"></i></span>
              <div>
                <div class="mini-list-title">${escapeHtml(w.area)} — <span class="text-primary">${escapeHtml(w.ssid)}</span></div>
                <div class="mini-list-sub">${escapeHtml(w.university)} • Pass: <code>${escapeHtml(w.pass)}</code> (${w.updated})</div>
              </div>
            </div>
            <button type="button" class="btn btn-soft btn-sm js-copy-wifi" data-pass="${escapeHtml(w.pass)}">Copy</button>
          </div>
        `)
        .join('');
    };

    wifiListEl?.addEventListener('click', (e) => {
      const btn = e.target.closest('.js-copy-wifi');
      if (btn) {
        navigator.clipboard?.writeText(btn.dataset.pass).catch(() => {});
        showToast(`Đã copy mật khẩu Wifi: ${btn.dataset.pass}`, 'success');
      }
    });

    wifiForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      const area = document.getElementById('wifiAreaInput')?.value.trim();
      const ssid = document.getElementById('wifiSsidInput')?.value.trim();
      const pass = document.getElementById('wifiPassInput')?.value.trim();
      if (!area || !ssid || !pass) return;
      const list = Store.get(STORAGE_KEYS.WIFI_LIST, []);
      list.unshift({ university: getUser()?.university || 'Đại học Lạc Hồng', area, ssid, pass, updated: 'Mới cập nhật' });
      Store.set(STORAGE_KEYS.WIFI_LIST, list);
      wifiForm.reset();
      renderWifi();
      showToast('Cảm ơn bạn đã cập nhật mật khẩu Wifi cho cộng đồng!', 'success');
    });

    wifiFilter?.addEventListener('change', renderWifi);
    renderWifi();

    // Room Code Decoder
    const roomIn = document.getElementById('roomCodeInput');
    const roomOut = document.getElementById('roomDecodeOutput');
    const decodeRoom = () => {
      if (!roomIn || !roomOut) return;
      const raw = roomIn.value.trim().toUpperCase();
      if (!raw) {
        roomOut.textContent = 'Nhập mã phòng học (VD: C2-305, A305, I204) để giải mã.';
        return;
      }
      const dashMatch = raw.match(/^([A-Z0-9]+)-(\d)(\d{2})$/);
      const compactMatch = raw.match(/^([A-Z]+)(\d)(\d{2})$/);
      const m = dashMatch || compactMatch;
      if (m) {
        roomOut.innerHTML = `<strong>${escapeHtml(raw)}</strong> → Tòa nhà <strong>${escapeHtml(m[1])}</strong> • Tầng <strong>${m[2]}</strong> • Phòng số <strong>${m[3]}</strong>`;
      } else {
        roomOut.innerHTML = `<strong>${escapeHtml(raw)}</strong> → Khu vực / Phòng chuyên dụng (Kiểm tra sơ đồ bảng chỉ dẫn tại sảnh Tòa trung tâm).`;
      }
    };
    roomIn?.addEventListener('input', decodeRoom);
    decodeRoom();

    // FAQ Search
    const faqIn = document.getElementById('faqSearchInput');
    const faqList = document.getElementById('faqListContainer');
    const renderFaq = () => {
      if (!faqList) return;
      const q = (faqIn?.value || '').trim().toLowerCase();
      const matched = q ? FAQ_ITEMS.filter((f) => `${f.q} ${f.a}`.toLowerCase().includes(q)) : FAQ_ITEMS;
      if (matched.length === 0) {
        faqList.innerHTML = createEmptyStateHTML('Không tìm thấy câu hỏi phù hợp', 'Hãy gửi yêu cầu hỗ trợ ở bên dưới để được giải đáp trực tiếp.', 'resetFaqBtn');
        document.getElementById('resetFaqBtn')?.addEventListener('click', () => {
          if (faqIn) faqIn.value = '';
          renderFaq();
        });
        return;
      }
      faqList.innerHTML = matched
        .map((f) => `
          <div class="card p-4" style="box-shadow:var(--shadow-xs);">
            <h3 class="h6 mb-1 text-primary"><i class="fa-solid fa-circle-question"></i> ${escapeHtml(f.q)}</h3>
            <p class="text-small text-muted m-0">${escapeHtml(f.a)}</p>
          </div>
        `)
        .join('');
    };
    faqIn?.addEventListener('input', renderFaq);
    renderFaq();
  }

  /* ==========================================================================
   * 2. Wellbeing Center (4-7-8 Breathing, Mood Tracker, Anonymous Confessions, Tickets)
   * ========================================================================== */

  function initWellbeingAndTickets() {
    // 4-7-8 Breathing Timer
    const breathBtn = document.getElementById('startBreathingBtn');
    const breathState = document.getElementById('breathingPhaseText');
    let breathTimer = null;

    breathBtn?.addEventListener('click', () => {
      if (breathTimer) {
        clearInterval(breathTimer);
        breathTimer = null;
        breathBtn.innerHTML = '<i class="fa-solid fa-lungs"></i> Bắt đầu hít thở 4-7-8';
        if (breathState) breathState.textContent = 'Sẵn sàng thư giãn trong 1 phút';
        return;
      }
      breathBtn.innerHTML = '<i class="fa-solid fa-stop"></i> Dừng bài tập';
      const phases = [
        { text: 'Hít vào nhẹ nhàng bằng mũi...', sec: 4 },
        { text: 'Giữ hơi thở thư giãn...', sec: 7 },
        { text: 'Thở ra chậm rãi bằng miệng...', sec: 8 },
      ];
      let pIdx = 0;
      let count = phases[0].sec;
      const update = () => {
        if (breathState) breathState.textContent = `${phases[pIdx].text} (${count}s)`;
      };
      update();
      breathTimer = setInterval(() => {
        count -= 1;
        if (count <= 0) {
          pIdx = (pIdx + 1) % phases.length;
          count = phases[pIdx].sec;
        }
        update();
      }, 1000);
    });

    // Mood Tracker
    const moodList = document.getElementById('moodHistoryList');
    const moodForm = document.getElementById('moodLogForm');
    const renderMoods = () => {
      if (!moodList) return;
      const moods = Store.get(STORAGE_KEYS.MOODS, []);
      moodList.innerHTML = moods
        .map((m) => `
          <div class="mini-list-item">
            <div class="mini-list-left">
              <span style="font-size:1.5rem;">${m.icon}</span>
              <div>
                <div class="mini-list-title">${escapeHtml(m.mood)} <small class="text-muted">(${escapeHtml(m.date)})</small></div>
                <div class="mini-list-sub">${escapeHtml(m.note)}</div>
              </div>
            </div>
          </div>
        `)
        .join('');
    };
    moodForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      const sel = document.getElementById('moodSelect')?.value || '😊|Tích cực';
      const [icon, mood] = sel.split('|');
      const note = document.getElementById('moodNoteInput')?.value.trim() || 'Đã ghi nhận trạng thái hôm nay';
      const moods = Store.get(STORAGE_KEYS.MOODS, []);
      moods.unshift({ date: 'Hôm nay', icon, mood, note });
      Store.set(STORAGE_KEYS.MOODS, moods);
      moodForm.reset();
      renderMoods();
      showToast('Đã lưu nhật ký cảm xúc của bạn.', 'success');
    });
    renderMoods();

    // Anonymous Confessions
    const confList = document.getElementById('confessionList');
    const confForm = document.getElementById('confessionForm');
    const renderConfessions = () => {
      if (!confList) return;
      const list = Store.get(STORAGE_KEYS.CONFESSIONS, []);
      confList.innerHTML = list
        .map((c) => `
          <article class="card flex flex-col gap-2" style="box-shadow:var(--shadow-xs);">
            <div class="flex items-center justify-between">
              <span class="badge badge-lavender"><i class="fa-solid fa-user-secret"></i> Sinh viên ẩn danh • ${escapeHtml(c.topic)}</span>
              <span class="text-xs text-muted">${escapeHtml(c.time)}</span>
            </div>
            <p class="text-small m-0">${escapeHtml(c.content)}</p>
            ${c.reply ? `<div class="p-3 rounded-sm text-xs" style="background:var(--lavender-soft);color:var(--text);"><strong>💬 Phản hồi:</strong> ${escapeHtml(c.reply)}</div>` : ''}
          </article>
        `)
        .join('');
    };
    confForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      const topic = document.getElementById('confTopicSelect')?.value || 'Tâm sự học đường';
      const content = document.getElementById('confContentInput')?.value.trim();
      if (!content) return;
      const list = Store.get(STORAGE_KEYS.CONFESSIONS, []);
      list.unshift({
        id: `cf_${Date.now()}`,
        topic,
        content,
        time: 'Vừa xong',
        reply: 'Hệ thống Wellbeing đã tiếp nhận chia sẻ ẩn danh của bạn. Cộng đồng và cố vấn sẽ phản hồi sớm nhất!',
      });
      Store.set(STORAGE_KEYS.CONFESSIONS, list);
      confForm.reset();
      renderConfessions();
      showToast('Đã đăng tâm sự ẩn danh an toàn!', 'success');
    });
    renderConfessions();

    // Support Tickets
    const tkList = document.getElementById('ticketListContainer');
    const tkForm = document.getElementById('supportTicketForm');
    const renderTickets = () => {
      if (!tkList) return;
      const tickets = Store.get(STORAGE_KEYS.TICKETS, []);
      tkList.innerHTML = tickets
        .map((t) => `
          <div class="mini-list-item">
            <div>
              <div class="mini-list-title">[${t.id}] ${escapeHtml(t.subject)}</div>
              <div class="mini-list-sub">${escapeHtml(t.category)} • ${t.createdAt}</div>
            </div>
            <span class="badge badge-secondary">${escapeHtml(t.status)}</span>
          </div>
        `)
        .join('');
    };
    tkForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      const category = document.getElementById('tkCatSelect')?.value || 'Học vụ';
      const subject = document.getElementById('tkSubjectInput')?.value.trim();
      if (!subject) return;
      const tickets = Store.get(STORAGE_KEYS.TICKETS, []);
      tickets.unshift({
        id: `TK-${Math.floor(1000 + Math.random() * 9000)}`,
        category,
        subject,
        status: 'Đã tiếp nhận',
        createdAt: new Date().toLocaleDateString('vi-VN'),
      });
      Store.set(STORAGE_KEYS.TICKETS, tickets);
      tkForm.reset();
      renderTickets();
      showToast('Đã gửi yêu cầu hỗ trợ tới đầu mối trường!', 'success');
    });
    renderTickets();
  }

  /* ==========================================================================
   * 3. Multi-Campus Profile & Settings & Export/Reset Data
   * ========================================================================== */

  function initProfileSettings() {
    const form = document.getElementById('profileSettingsForm');
    const uniSelect = document.getElementById('setUniversitySelect');
    if (!form || !uniSelect) return;

    uniSelect.innerHTML = Object.keys(UNIVERSITY_GRADE_SCALES)
      .map((u) => `<option value="${escapeHtml(u)}">${escapeHtml(u)}</option>`)
      .join('');

    const u = getUser() || {};
    document.getElementById('setFullNameInput').value = u.fullName || '';
    document.getElementById('setStudentIdInput').value = u.studentId || '';
    document.getElementById('setEmailInput').value = u.email || '';
    document.getElementById('setMajorInput').value = u.major || 'Công nghệ thông tin';
    if (UNIVERSITY_GRADE_SCALES[u.university]) uniSelect.value = u.university;

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const nextUni = uniSelect.value;
      const updated = {
        ...u,
        fullName: document.getElementById('setFullNameInput').value.trim() || u.fullName,
        studentId: document.getElementById('setStudentIdInput').value.trim() || u.studentId,
        email: document.getElementById('setEmailInput').value.trim() || u.email,
        major: document.getElementById('setMajorInput').value.trim() || u.major,
        university: nextUni,
      };
      setUser(updated);
      Store.set(STORAGE_KEYS.GPA_SCALE, nextUni);
      hydrateUserProfileUI(updated);
      showToast(`Đã cập nhật hồ sơ & chuyển trường sang ${nextUni}!`, 'success');
    });

    document.getElementById('exportDataJsonBtn')?.addEventListener('click', () => {
      const dump = {};
      Object.values(STORAGE_KEYS).forEach((k) => {
        const val = localStorage.getItem(k);
        if (val) dump[k] = val;
      });
      const blob = new Blob([JSON.stringify(dump, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `CampusMate_Backup_${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('Đã xuất bản sao lưu toàn bộ dữ liệu (.JSON)!', 'success', true);
    });

    // Restore from JSON Backup File
    document.getElementById('restoreDataJsonInput')?.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result || '{}'));
          if (!parsed || typeof parsed !== 'object') throw new Error('Invalid JSON');
          let count = 0;
          Object.entries(parsed).forEach(([k, v]) => {
            if (typeof k === 'string' && k.startsWith('campusmate_')) {
              localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v));
              count += 1;
            }
          });
          showToast(`Khôi phục thành công ${count} mục dữ liệu từ bản sao lưu! Đang tải lại...`, 'success', true);
          setTimeout(() => location.reload(), 700);
        } catch (err) {
          showToast('File sao lưu không đúng định dạng JSON của UniNexo!', 'error', true);
        }
      };
      reader.readAsText(file, 'UTF-8');
    });

    // Direct Contact Form (Lê Chí Khang & Lecturers)
    document.getElementById('directContactForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('cfNameInput')?.value.trim();
      const phone = document.getElementById('cfPhoneInput')?.value.trim();
      const recipient = document.getElementById('cfRecipientSelect')?.value || 'Lê Chí Khang';
      const msg = document.getElementById('cfMessageInput')?.value.trim();
      if (!name || !msg) return;
      const tickets = Store.get(STORAGE_KEYS.TICKETS, []);
      tickets.unshift({
        id: `LH-${Math.floor(1000 + Math.random() * 9000)}`,
        category: `Liên hệ trực tiếp → ${recipient}`,
        subject: `${name} (${phone}): ${msg}`,
        status: 'Đã gửi tới người nhận',
        createdAt: new Date().toLocaleDateString('vi-VN'),
      });
      Store.set(STORAGE_KEYS.TICKETS, tickets);
      e.target.reset();
      showToast(`Đã gửi lời nhắn trực tiếp tới ${recipient}!`, 'success', true);
    });

    // Google Search Console & GA4 Config Save
    const gscIn = document.getElementById('gscVerifyInput');
    const ga4In = document.getElementById('ga4MeasureInput');
    const savedGoogle = Store.get('uninexo_google_seo', { gsc: 'uninexo-gsc-verified-2026', ga4: 'G-UNINEXO2026' });
    if (gscIn) gscIn.value = savedGoogle.gsc || '';
    if (ga4In) ga4In.value = savedGoogle.ga4 || '';
    document.getElementById('saveGoogleTrackingBtn')?.addEventListener('click', () => {
      Store.set('uninexo_google_seo', {
        gsc: gscIn?.value.trim() || 'uninexo-gsc-verified-2026',
        ga4: ga4In?.value.trim() || 'G-UNINEXO2026',
      });
      showToast('Đã lưu cấu hình Google Search Console & Google Analytics (GA4)!', 'success', true);
    });

    document.getElementById('resetAllDemoDataBtn')?.addEventListener('click', () => {
      const currentUser = getUser();
      localStorage.clear();
      if (currentUser) setUser(currentUser);
      CM.Store.ensureSeeded();
      showToast('Đã khôi phục dữ liệu mẫu mặc định!', 'info', true);
      setTimeout(() => location.reload(), 600);
    });
  }

  /* ==========================================================================
   * 4. Detailed Feature & Notification Settings Center
   * ========================================================================== */

  function initDetailedSettings() {
    if (!CM.getSettings || !CM.saveSettings) return;

    const boolMap = [
      ['setNotifMaster', 'notifMaster'],
      ['setNotifSchedule', 'notifSchedule'],
      ['setNotifDeadlines', 'notifDeadlines'],
      ['setNotifMeetings', 'notifMeetings'],
      ['setNotifForum', 'notifForum'],
      ['setNotifFinance', 'notifFinance'],
      ['setReduceMotion', 'reduceMotion'],
      ['setShowChatbot', 'showChatbot'],
      ['setShowPomodoro', 'showPomodoroHeader'],
      ['setHideEmail', 'hidePublicEmail'],
      ['setAllowBuddy', 'allowStudyBuddy'],
    ];

    const selectMap = [
      ['setFontSize', 'fontSize', false],
      ['setPomodoroMin', 'pomodoroMinutes', true],
      ['setAbsencePct', 'absenceThresholdPct', true],
      ['setBurnoutPct', 'burnoutThresholdPct', true],
    ];

    const syncControlsFromStore = () => {
      const s = CM.getSettings();
      boolMap.forEach(([id, key]) => {
        const el = document.getElementById(id);
        if (el) el.checked = Boolean(s[key]);
      });
      selectMap.forEach(([id, key]) => {
        const el = document.getElementById(id);
        if (el) el.value = String(s[key]);
      });
    };

    boolMap.forEach(([id, key]) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('change', () => {
        CM.saveSettings({ [key]: el.checked });
        if (key === 'notifMaster') {
          showToast(el.checked ? 'Đã BẬT toàn bộ thông báo hệ thống.' : 'Đã TẮT thông báo nổi (chỉ giữ cảnh báo lỗi).', 'info', true);
        } else {
          showToast('Đã lưu cài đặt!', 'success');
        }
      });
    });

    selectMap.forEach(([id, key, isNum]) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('change', () => {
        const val = isNum ? parseInt(el.value, 10) : el.value;
        CM.saveSettings({ [key]: val });
        if (key === 'pomodoroMinutes' && window.CampusMatePomodoro?.setMinutes) {
          window.CampusMatePomodoro.setMinutes(val);
        }
        showToast('Đã áp dụng cài đặt mới!', 'success');
      });
    });

    document.getElementById('testNotifBtn')?.addEventListener('click', () => {
      const s = CM.getSettings();
      if (!s.notifMaster) {
        showToast('Thông báo đang TẮT. Hãy bật công tắc tổng để nhận thông báo thường xuyên!', 'warning', true);
      } else {
        showToast('🔔 Thông báo thử nghiệm từ CampusMate đang hoạt động bình thường!', 'success', true);
      }
    });

    document.getElementById('testPowerSaverBtn')?.addEventListener('click', () => {
      if (CM.enterPowerSaverMode) CM.enterPowerSaverMode();
    });

    document.getElementById('resetSettingsBtn')?.addEventListener('click', () => {
      CM.saveSettings(CM.DEFAULT_SETTINGS || {});
      syncControlsFromStore();
      showToast('Đã đặt lại toàn bộ cài đặt về mặc định!', 'info', true);
    });

    syncControlsFromStore();
  }

  document.addEventListener('DOMContentLoaded', () => {
    initTabs();
    initFreshersAndWifi();
    initWellbeingAndTickets();
    initProfileSettings();
    initDetailedSettings();
  });
})();
