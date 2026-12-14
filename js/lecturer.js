/**
 * ============================================================================
 * CampusMate — Lecturer Workspace Controller (lecturer.html)
 * ============================================================================
 * Powers:
 * - Lecture & Course Materials Management (draft/publish, add, delete)
 * - Weekly Teaching Schedule, Quick Attendance & At-Risk Student Alerts
 * - Department & Thesis Committee Meetings Manager
 * - Student Request Approvals (leave / deadline extension) & Class Broadcast
 * ============================================================================
 */

'use strict';

(function () {
  const CM = window.CampusMate;
  if (!CM) return;

  const { STORAGE_KEYS, Store, showToast, escapeHtml, createEmptyStateHTML } = CM;

  function initSubtabs() {
    const btns = document.querySelectorAll('.lecturer-subtabs .subtab-btn');
    const panels = document.querySelectorAll('.lecturer-subtabs .subtab-panel');
    const activate = (id) => {
      btns.forEach((b) => b.classList.toggle('active', b.dataset.tab === id));
      panels.forEach((p) => p.classList.toggle('active', p.id === id));
    };
    btns.forEach((b) => b.addEventListener('click', () => activate(b.dataset.tab)));
    const hash = window.location.hash.replace('#', '');
    if (hash && document.getElementById(hash)) activate(hash);
    window.addEventListener('hashchange', () => {
      const h = window.location.hash.replace('#', '');
      if (h && document.getElementById(h)) activate(h);
    });
  }

  function updateLecturerStats() {
    const tSched = Store.get(STORAGE_KEYS.TEACHING_SCHEDULE, []);
    const lectures = Store.get(STORAGE_KEYS.LECTURES, []);
    const meetings = Store.get(STORAGE_KEYS.MEETINGS, []);
    const reqs = Store.get(STORAGE_KEYS.STUDENT_REQUESTS, []);

    const totalStudents = tSched.reduce((s, c) => s + Number(c.students || 0), 0);
    const pendingReqs = reqs.filter((r) => r.status === 'Chờ duyệt').length;

    const setEl = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = String(val);
    };
    setEl('lecStatClasses', tSched.length);
    setEl('lecStatStudents', totalStudents);
    setEl('lecStatLectures', lectures.length);
    setEl('lecStatMeetings', meetings.length);
    setEl('lecStatPendingReqs', pendingReqs);
  }

  function initLecturesManager() {
    const listEl = document.getElementById('lecturesList');
    const form = document.getElementById('addLectureForm');
    if (!listEl) return;

    const render = () => {
      const items = Store.get(STORAGE_KEYS.LECTURES, []);
      if (items.length === 0) {
        listEl.innerHTML = createEmptyStateHTML('Chưa có bài giảng nào', 'Thêm bài giảng hoặc học liệu mới để sinh viên trong lớp tải xuống.');
        return;
      }

      listEl.innerHTML = items
        .map((lec) => `
          <article class="card flex flex-col gap-2" style="box-shadow:var(--shadow-xs);">
            <div class="flex items-center justify-between flex-wrap gap-2">
              <span class="badge badge-primary">${escapeHtml(lec.course)}</span>
              <span class="badge ${lec.status === 'Đã công bố' ? 'badge-secondary' : 'badge-highlight'}">${escapeHtml(lec.status)}</span>
            </div>
            <h3 class="h6 m-0">${escapeHtml(lec.title)}</h3>
            <div class="text-xs text-muted">${escapeHtml(lec.type)} • Cập nhật: ${escapeHtml(lec.updated)} • ${lec.views || 0} lượt xem</div>
            <div class="flex items-center justify-between gap-2 mt-2 pt-2" style="border-top:1px solid var(--border-light);">
              <button type="button" class="btn btn-soft btn-sm js-toggle-lec-status" data-id="${lec.id}">
                ${lec.status === 'Đã công bố' ? 'Chuyển về Bản nháp' : 'Công bố cho lớp'}
              </button>
              <button type="button" class="table-action-btn js-del-lec" data-id="${lec.id}" aria-label="Xóa bài giảng">
                <i class="fa-solid fa-trash-can"></i>
              </button>
            </div>
          </article>
        `)
        .join('');
      updateLecturerStats();
    };

    listEl.addEventListener('click', (e) => {
      const toggleBtn = e.target.closest('.js-toggle-lec-status');
      if (toggleBtn) {
        const items = Store.get(STORAGE_KEYS.LECTURES, []);
        const target = items.find((i) => i.id === toggleBtn.dataset.id);
        if (target) {
          target.status = target.status === 'Đã công bố' ? 'Bản nháp' : 'Đã công bố';
          Store.set(STORAGE_KEYS.LECTURES, items);
          render();
          showToast(`Đã chuyển "${target.title}" sang trạng thái ${target.status}.`, 'success');
        }
        return;
      }
      const delBtn = e.target.closest('.js-del-lec');
      if (delBtn) {
        const items = Store.get(STORAGE_KEYS.LECTURES, []).filter((i) => i.id !== delBtn.dataset.id);
        Store.set(STORAGE_KEYS.LECTURES, items);
        render();
        showToast('Đã xóa bài giảng.', 'info');
      }
    });

    form?.addEventListener('submit', (e) => {
      e.preventDefault();
      const title = document.getElementById('lecTitleInput')?.value.trim();
      const course = document.getElementById('lecCourseInput')?.value.trim();
      const type = document.getElementById('lecTypeSelect')?.value || 'Slide PDF';
      if (!title || !course) return;
      const items = Store.get(STORAGE_KEYS.LECTURES, []);
      items.unshift({
        id: `lec_${Date.now()}`,
        title,
        course,
        type,
        updated: new Date().toLocaleDateString('vi-VN'),
        views: 0,
        status: 'Đã công bố',
      });
      Store.set(STORAGE_KEYS.LECTURES, items);
      form.reset();
      render();
      showToast('Đã đăng bài giảng mới cho lớp học phần!', 'success');
    });

    render();
  }

  function initTeachingSchedule() {
    const listEl = document.getElementById('teachingScheduleList');
    if (!listEl) return;

    const render = () => {
      const items = Store.get(STORAGE_KEYS.TEACHING_SCHEDULE, []);
      listEl.innerHTML = items
        .map((cls) => `
          <article class="card flex flex-col gap-3" style="box-shadow:var(--shadow-xs);">
            <div class="flex items-center justify-between flex-wrap gap-2">
              <span class="badge badge-primary"><i class="fa-regular fa-clock"></i> ${escapeHtml(cls.day)} • ${escapeHtml(cls.time)}</span>
              <span class="badge ${cls.atRisk > 0 ? 'badge-accent' : 'badge-secondary'}">
                ${cls.atRisk > 0 ? `⚠️ ${cls.atRisk} SV nguy cơ cấm thi` : '✅ Sĩ số ổn định'}
              </span>
            </div>
            <h3 class="h6 m-0">${escapeHtml(cls.course)}</h3>
            <div class="text-xs text-muted">📍 Phòng ${escapeHtml(cls.room)} • Có mặt gần nhất: <strong>${cls.attended}/${cls.students} SV</strong></div>
            <div class="flex flex-wrap gap-2 pt-2" style="border-top:1px solid var(--border-light);">
              <button type="button" class="btn btn-primary btn-sm js-take-attendance" data-id="${cls.id}">
                <i class="fa-solid fa-user-check"></i> Điểm danh nhanh
              </button>
              <button type="button" class="btn btn-outline-neutral btn-sm js-warn-atrisk" data-course="${escapeHtml(cls.course)}">
                <i class="fa-solid fa-bell"></i> Nhắc SV vắng nhiều
              </button>
            </div>
          </article>
        `)
        .join('');
      updateLecturerStats();
    };

    listEl.addEventListener('click', (e) => {
      const att = e.target.closest('.js-take-attendance');
      if (att) {
        const items = Store.get(STORAGE_KEYS.TEACHING_SCHEDULE, []);
        const cls = items.find((c) => c.id === att.dataset.id);
        if (cls) {
          cls.attended = cls.students;
          Store.set(STORAGE_KEYS.TEACHING_SCHEDULE, items);
          render();
          showToast(`Đã ghi nhận điểm danh đủ ${cls.students}/${cls.students} SV lớp ${cls.course}!`, 'success');
        }
        return;
      }
      const warn = e.target.closest('.js-warn-atrisk');
      if (warn) {
        showToast(`Đã gửi thông báo cảnh báo chuyên cần tới các SV vắng nhiều của lớp ${warn.dataset.course}.`, 'warning');
      }
    });

    render();
  }

  function initMeetingsManager() {
    const listEl = document.getElementById('meetingsList');
    const form = document.getElementById('addMeetingForm');
    if (!listEl) return;

    const render = () => {
      const items = Store.get(STORAGE_KEYS.MEETINGS, []);
      if (items.length === 0) {
        listEl.innerHTML = createEmptyStateHTML('Chưa có cuộc họp nào', 'Thêm lịch họp bộ môn, hội đồng khóa luận hoặc sinh hoạt cố vấn học tập.');
        return;
      }

      listEl.innerHTML = items
        .map((m) => `
          <div class="mini-list-item">
            <div class="mini-list-left">
              <span class="mini-list-icon bg-lavender-soft text-lavender"><i class="fa-solid fa-handshake"></i></span>
              <div>
                <div class="mini-list-title">${escapeHtml(m.title)}</div>
                <div class="mini-list-sub">📅 ${escapeHtml(m.date)} lúc ${escapeHtml(m.time)} • 📍 ${escapeHtml(m.location)}</div>
              </div>
            </div>
            <div class="flex items-center gap-2">
              <span class="badge badge-primary">${escapeHtml(m.type)}</span>
              <button type="button" class="table-action-btn js-del-meeting" data-id="${m.id}" aria-label="Xóa lịch họp">
                <i class="fa-solid fa-trash-can"></i>
              </button>
            </div>
          </div>
        `)
        .join('');
      updateLecturerStats();
    };

    listEl.addEventListener('click', (e) => {
      const del = e.target.closest('.js-del-meeting');
      if (!del) return;
      const items = Store.get(STORAGE_KEYS.MEETINGS, []).filter((m) => m.id !== del.dataset.id);
      Store.set(STORAGE_KEYS.MEETINGS, items);
      render();
      showToast('Đã xóa cuộc họp khỏi lịch.', 'info');
    });

    form?.addEventListener('submit', (e) => {
      e.preventDefault();
      const title = document.getElementById('mtTitleInput')?.value.trim();
      const date = document.getElementById('mtDateInput')?.value || new Date().toISOString().slice(0, 10);
      const time = document.getElementById('mtTimeInput')?.value || '09:00';
      const location = document.getElementById('mtLocInput')?.value.trim() || 'Phòng họp Khoa';
      const type = document.getElementById('mtTypeSelect')?.value || 'Bộ môn';
      if (!title) return;

      const items = Store.get(STORAGE_KEYS.MEETINGS, []);
      items.unshift({ id: `mt_${Date.now()}`, title, date, time, location, type, status: 'Sắp diễn ra' });
      Store.set(STORAGE_KEYS.MEETINGS, items);
      form.reset();
      render();
      showToast('Đã tạo lịch cuộc họp mới & đặt nhắc lịch!', 'success');
    });

    render();
  }

  function initApprovalsAndBroadcast() {
    const reqList = document.getElementById('studentRequestsList');
    const broadcastForm = document.getElementById('classBroadcastForm');

    const renderReqs = () => {
      if (!reqList) return;
      const reqs = Store.get(STORAGE_KEYS.STUDENT_REQUESTS, []);
      reqList.innerHTML = reqs
        .map((r) => `
          <div class="mini-list-item">
            <div class="mini-list-left">
              <span class="mini-list-icon ${r.status === 'Chờ duyệt' ? 'bg-highlight-soft text-accent' : 'bg-secondary-soft text-secondary'}">
                <i class="fa-solid fa-envelope-open-text"></i>
              </span>
              <div>
                <div class="mini-list-title">${escapeHtml(r.student)} • ${escapeHtml(r.course)}</div>
                <div class="mini-list-sub">${escapeHtml(r.reason)}</div>
              </div>
            </div>
            <div class="flex items-center gap-2">
              ${
                r.status === 'Chờ duyệt'
                  ? `<button type="button" class="btn btn-secondary btn-sm js-approve-req" data-id="${r.id}">Duyệt</button>
                     <button type="button" class="btn btn-outline-neutral btn-sm js-reject-req" data-id="${r.id}">Từ chối</button>`
                  : `<span class="badge ${r.status === 'Đã duyệt' ? 'badge-secondary' : 'badge-accent'}">${escapeHtml(r.status)}</span>`
              }
            </div>
          </div>
        `)
        .join('');
      updateLecturerStats();
    };

    reqList?.addEventListener('click', (e) => {
      const app = e.target.closest('.js-approve-req');
      const rej = e.target.closest('.js-reject-req');
      if (!app && !rej) return;
      const id = (app || rej).dataset.id;
      const reqs = Store.get(STORAGE_KEYS.STUDENT_REQUESTS, []);
      const target = reqs.find((r) => r.id === id);
      if (target) {
        target.status = app ? 'Đã duyệt' : 'Từ chối';
        Store.set(STORAGE_KEYS.STUDENT_REQUESTS, reqs);
        renderReqs();
        showToast(`Đã cập nhật đơn của ${target.student}: ${target.status}.`, 'success');
      }
    });

    broadcastForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      const targetClass = document.getElementById('bcClassSelect')?.value || 'Tất cả lớp';
      const msg = document.getElementById('bcMessageInput')?.value.trim();
      if (!msg) return;
      broadcastForm.reset();
      showToast(`Đã phát thông báo tới lớp ${targetClass}: "${msg}"`, 'success');
    });

    renderReqs();
  }

  document.addEventListener('DOMContentLoaded', () => {
    initSubtabs();
    initLecturesManager();
    initTeachingSchedule();
    initMeetingsManager();
    initApprovalsAndBroadcast();
    updateLecturerStats();
  });
})();
