/**
 * ============================================================================
 * CampusMate — Career Center Controller (career.html)
 * ============================================================================
 */

'use strict';

(function () {
  const CM = window.CampusMate;
  if (!CM) return;

  const { STORAGE_KEYS, Store, getUser, showToast, escapeHtml, createEmptyStateHTML } = CM;

  const JOBS_DATA = [
    {
      id: 'j1',
      title: 'Trợ giảng môn Lập trình Web',
      org: 'Khoa CNTT — ĐH Lạc Hồng',
      logo: 'LHU',
      color: 'var(--primary)',
      salary: '50.000đ / giờ',
      type: 'Part-time',
      area: 'Đồng Nai',
      afternoonOk: true,
      verified: true,
      desc: 'Hỗ trợ sinh viên năm 1-2 thực hành HTML/CSS/JS các buổi chiều Thứ 2, 4, 6.',
    },
    {
      id: 'j2',
      title: 'Thực tập sinh Frontend Developer (React/JS)',
      org: 'FPT Software',
      logo: 'FPT',
      color: 'var(--secondary)',
      salary: '4.500.000đ / tháng',
      type: 'Thực tập',
      area: 'TP.HCM / Hybrid',
      afternoonOk: true,
      verified: true,
      desc: 'Tham gia dự án thực tế cùng mentor, hỗ trợ dấu mộc báo cáo thực tập tốt nghiệp.',
    },
    {
      id: 'j3',
      title: 'Gia sư Toán & Tiếng Anh giao tiếp',
      org: 'Trung tâm Gia sư Campus',
      logo: 'GS',
      color: 'var(--lavender)',
      salary: '150.000đ / buổi',
      type: 'Part-time',
      area: 'Online / Linh hoạt',
      afternoonOk: true,
      verified: true,
      desc: 'Lịch dạy tự chọn theo thời khóa biểu cá nhân, ưu tiên sinh viên GPA từ 3.2.',
    },
    {
      id: 'j4',
      title: 'Thực tập sinh Data Analyst',
      org: 'VNG Corporation',
      logo: 'VNG',
      color: 'var(--accent)',
      salary: '6.000.000đ / tháng',
      type: 'Thực tập',
      area: 'TP.HCM (Q.7)',
      afternoonOk: false,
      verified: true,
      desc: 'Phân tích dữ liệu SQL, Python & trực quan hóa dashboard kinh doanh.',
    },
    {
      id: 'j5',
      title: 'Thiết kế UI/UX & Canva Freelance',
      org: 'Studio Sáng tạo Trẻ',
      logo: 'UX',
      color: '#0EA5E9',
      salary: '3.500.000 – 5.000.000đ',
      type: 'Remote',
      area: 'Làm việc từ xa',
      afternoonOk: true,
      verified: true,
      desc: 'Thiết kế ấn phẩm truyền thông câu lạc bộ, slide và giao diện landing page.',
    },
    {
      id: 'j6',
      title: 'Thực tập sinh QA / Manual Tester',
      org: 'KMS Technology',
      logo: 'KMS',
      color: '#10B981',
      salary: '4.000.000đ / tháng',
      type: 'Thực tập',
      area: 'TP.HCM / Đồng Nai',
      afternoonOk: false,
      verified: true,
      desc: 'Viết test case, kiểm thử ứng dụng web/mobile và làm quen quy trình Agile.',
    },
  ];

  const SCHOLARSHIPS_DATA = [
    { id: 'sc1', name: 'Học bổng Khuyến khích Học tập HK1', org: 'Phòng CTSV Trường ĐH', value: '50% – 100% Học phí', deadline: '2027-01-30', req: 'GPA ≥ 3.20 & ĐRL ≥ 80' },
    { id: 'sc2', name: 'Học bổng POSCO TJ Park Foundation', org: 'Tập đoàn POSCO', value: '12.000.000đ / suất', deadline: '2027-02-15', req: 'GPA ≥ 3.40 & Hoạt động cộng đồng' },
    { id: 'sc3', name: 'Học bổng Khoa học Vallet 2027', org: 'Quỹ Gặp gỡ Việt Nam', value: '20.000.000đ / suất', deadline: '2027-03-10', req: 'Có đề tài NCKH hoặc giải thưởng học thuật' },
    { id: 'sc4', name: 'Cuộc thi Sáng tạo Công nghệ Sinh viên', org: 'Hội Sinh viên Liên trường', value: 'Giải nhất 30.000.000đ', deadline: '2027-02-28', req: 'Nhóm 2–4 sinh viên đa trường' },
  ];

  function initSubtabs() {
    const btns = document.querySelectorAll('.career-subtabs .subtab-btn');
    const panels = document.querySelectorAll('.career-subtabs .subtab-panel');
    const activate = (id) => {
      btns.forEach((b) => b.classList.toggle('active', b.dataset.tab === id));
      panels.forEach((p) => p.classList.toggle('active', p.id === id));
    };
    btns.forEach((b) => b.addEventListener('click', () => activate(b.dataset.tab)));

    const hash = window.location.hash.replace('#', '');
    if (hash && document.getElementById(hash)) activate(hash);
  }

  function renderApplicationsTracker() {
    const listEl = document.getElementById('applicationTrackerList');
    const countEl = document.getElementById('applicationCountSummary');
    if (!listEl) return;
    const apps = Store.get(STORAGE_KEYS.APPLICATIONS, []);
    if (countEl) countEl.textContent = `${apps.length} hồ sơ đang theo dõi`;

    if (apps.length === 0) {
      listEl.innerHTML = createEmptyStateHTML('Chưa có đơn ứng tuyển nào', 'Nhấn "Ứng tuyển" ở bất kỳ tin tuyển dụng hoặc học bổng nào để theo dõi tại đây.');
      return;
    }

    listEl.innerHTML = apps
      .map((a) => `
        <div class="mini-list-item">
          <div class="mini-list-left">
            <span class="mini-list-icon bg-primary-soft text-primary"><i class="fa-solid fa-paper-plane"></i></span>
            <div class="mini-list-info">
              <div class="mini-list-title">${escapeHtml(a.title)}</div>
              <div class="mini-list-sub">${escapeHtml(a.org)} • ${escapeHtml(a.appliedAt)}</div>
            </div>
          </div>
          <span class="badge ${a.status === 'Phỏng vấn' ? 'badge-secondary' : 'badge-primary'}">${escapeHtml(a.status)}</span>
        </div>
      `)
      .join('');
  }

  function applyOpportunity(title, org, type) {
    const apps = Store.get(STORAGE_KEYS.APPLICATIONS, []);
    if (apps.some((a) => a.title === title)) {
      showToast(`Bạn đã lưu/ứng tuyển "${title}" trước đó rồi.`, 'info');
      return;
    }
    apps.unshift({
      id: `app_${Date.now()}`,
      title,
      org,
      type,
      status: 'Đã nộp hồ sơ',
      appliedAt: new Date().toLocaleDateString('vi-VN'),
    });
    Store.set(STORAGE_KEYS.APPLICATIONS, apps);
    renderApplicationsTracker();
    window.CampusMateWorkspace?.awardXP(15, 'Nộp hồ sơ cơ hội nghề nghiệp');
    showToast(`Đã gửi hồ sơ CampusMate cho "${title}"!`, 'success');
  }

  function initJobsAndScholarships() {
    const grid = document.getElementById('jobsGrid');
    const searchInput = document.getElementById('jobSearchInput');
    const typeFilter = document.getElementById('jobTypeFilter');
    const fitOnly = document.getElementById('jobFitScheduleToggle');
    const scholGrid = document.getElementById('scholarshipsGrid');

    const renderJobs = () => {
      if (!grid) return;
      const q = (searchInput?.value || '').trim().toLowerCase();
      const t = typeFilter?.value || 'all';
      const onlyFit = fitOnly?.checked || false;

      const filtered = JOBS_DATA.filter((j) => {
        const matchQ = !q || `${j.title} ${j.org} ${j.desc} ${j.area}`.toLowerCase().includes(q);
        const matchT = t === 'all' || j.type === t;
        const matchFit = !onlyFit || j.afternoonOk;
        return matchQ && matchT && matchFit;
      });

      if (filtered.length === 0) {
        grid.innerHTML = `<div style="grid-column:1/-1;">${createEmptyStateHTML('Không tìm thấy công việc phù hợp', 'Thử mở rộng bộ lọc hình thức hoặc tắt lọc theo lịch rảnh.', 'resetJobsFilterBtn')}</div>`;
        document.getElementById('resetJobsFilterBtn')?.addEventListener('click', () => {
          if (searchInput) searchInput.value = '';
          if (typeFilter) typeFilter.value = 'all';
          if (fitOnly) fitOnly.checked = false;
          renderJobs();
        });
        return;
      }

      grid.innerHTML = filtered
        .map((j) => `
          <article class="card flex flex-col gap-3" style="box-shadow:var(--shadow-xs);">
            <div class="flex items-start justify-between gap-2">
              <div class="flex items-center gap-3">
                <span class="avatar" style="background:${j.color};color:#fff;">${j.logo}</span>
                <div>
                  <h3 class="h6 m-0">${escapeHtml(j.title)}</h3>
                  <div class="text-xs text-muted">${escapeHtml(j.org)}</div>
                </div>
              </div>
              <span class="badge badge-secondary"><i class="fa-solid fa-shield-check"></i> Đã kiểm duyệt</span>
            </div>
            <p class="text-small text-muted m-0">${escapeHtml(j.desc)}</p>
            <div class="flex flex-wrap gap-2">
              <span class="badge badge-primary">${escapeHtml(j.type)}</span>
              <span class="badge badge-highlight">${escapeHtml(j.salary)}</span>
              <span class="badge badge-neutral"><i class="fa-solid fa-location-dot"></i> ${escapeHtml(j.area)}</span>
              ${j.afternoonOk ? '<span class="badge badge-mint">Hợp lịch rảnh chiều</span>' : ''}
            </div>
            <div class="flex items-center justify-between gap-2 mt-auto pt-2" style="border-top:1px solid var(--border-light);">
              <button type="button" class="btn btn-ghost btn-sm js-report-job" data-title="${escapeHtml(j.title)}" title="Báo cáo tin lừa đảo">
                <i class="fa-regular fa-flag text-accent"></i> Báo cáo
              </button>
              <button type="button" class="btn btn-accent btn-sm js-apply-job" data-title="${escapeHtml(j.title)}" data-org="${escapeHtml(j.org)}" data-type="${escapeHtml(j.type)}">
                <i class="fa-solid fa-paper-plane"></i> Ứng tuyển 1 chạm
              </button>
            </div>
          </article>
        `)
        .join('');
    };

    grid?.addEventListener('click', (e) => {
      const apply = e.target.closest('.js-apply-job');
      if (apply) {
        applyOpportunity(apply.dataset.title, apply.dataset.org, apply.dataset.type);
        return;
      }
      const rep = e.target.closest('.js-report-job');
      if (rep) {
        showToast(`Đã ghi nhận báo cáo kiểm duyệt cho "${rep.dataset.title}". Đội ngũ Moderator sẽ xác minh trong 24h.`, 'warning');
      }
    });

    searchInput?.addEventListener('input', renderJobs);
    typeFilter?.addEventListener('change', renderJobs);
    fitOnly?.addEventListener('change', renderJobs);
    renderJobs();

    if (scholGrid) {
      const now = new Date();
      scholGrid.innerHTML = SCHOLARSHIPS_DATA.map((s) => {
        const days = Math.max(1, Math.ceil((new Date(s.deadline) - now) / (1000 * 3600 * 24)));
        return `
          <article class="card flex flex-col gap-3" style="box-shadow:var(--shadow-xs);">
            <div class="flex items-center justify-between gap-2">
              <span class="badge badge-lavender"><i class="fa-solid fa-award"></i> ${escapeHtml(s.value)}</span>
              <span class="badge badge-accent">Còn ${days} ngày</span>
            </div>
            <h3 class="h6 m-0">${escapeHtml(s.name)}</h3>
            <div class="text-xs text-muted">${escapeHtml(s.org)} • Hạn: ${s.deadline}</div>
            <p class="text-small text-muted m-0"><strong>Điều kiện:</strong> ${escapeHtml(s.req)}</p>
            <button type="button" class="btn btn-lavender btn-sm mt-auto js-apply-schol" data-title="${escapeHtml(s.name)}" data-org="${escapeHtml(s.org)}">
              <i class="fa-solid fa-bookmark"></i> Theo dõi &amp; Chuẩn bị hồ sơ
            </button>
          </article>
        `;
      }).join('');

      scholGrid.addEventListener('click', (e) => {
        const btn = e.target.closest('.js-apply-schol');
        if (btn) applyOpportunity(btn.dataset.title, btn.dataset.org, 'Học bổng');
      });
    }
  }

  function initRoadmap() {
    const container = document.getElementById('roadmapContainer');
    const progressEl = document.getElementById('roadmapProgressText');
    if (!container) return;

    const defaults = [
      { id: 'rm1', year: 'Năm 1 — Khám phá & Hòa nhập', title: 'Hoàn thành thủ tục nhập học, thẻ SV & kích hoạt email .edu.vn', done: true },
      { id: 'rm2', year: 'Năm 1 — Khám phá & Hòa nhập', title: 'Tham gia ít nhất 1 Câu lạc bộ chuyên môn hoặc tình nguyện', done: true },
      { id: 'rm3', year: 'Năm 2 — Xây nền tảng & Chứng chỉ', title: 'Đạt chứng chỉ Tiếng Anh (TOEIC ≥ 600 / IELTS) & Tin học', done: true },
      { id: 'rm4', year: 'Năm 2 — Xây nền tảng & Chứng chỉ', title: 'Duy trì GPA ≥ 3.20 để giữ học bổng khuyến khích', done: false },
      { id: 'rm5', year: 'Năm 3 — Dự án & Thực tập', title: 'Xây dựng Portfolio / 2 đồ án thực tế & Xuất CV CampusMate', done: false },
      { id: 'rm6', year: 'Năm 3 — Dự án & Thực tập', title: 'Thực tập hoặc làm trợ giảng / Part-time đúng chuyên ngành', done: false },
      { id: 'rm7', year: 'Năm 4 — Bứt phá tốt nghiệp', title: 'Hoàn thành Khóa luận tốt nghiệp & Tham gia Ngày hội việc làm', done: false },
    ];

    const getItems = () => Store.get(STORAGE_KEYS.ROADMAP, defaults);

    const render = () => {
      const items = getItems();
      const done = items.filter((i) => i.done).length;
      if (progressEl) progressEl.textContent = `${done}/${items.length} cột mốc đã hoàn thành (${Math.round((done / items.length) * 100)}%)`;

      container.innerHTML = items
        .map((it) => `
          <label class="task-item ${it.done ? 'is-completed' : ''}" style="cursor:pointer;">
            <input type="checkbox" class="task-checkbox js-rm-toggle" data-id="${it.id}" ${it.done ? 'checked' : ''}>
            <div class="task-content">
              <div class="task-title">${escapeHtml(it.title)}</div>
              <div class="task-meta"><span class="badge badge-primary">${escapeHtml(it.year)}</span></div>
            </div>
          </label>
        `)
        .join('');
    };

    container.addEventListener('change', (e) => {
      const cb = e.target.closest('.js-rm-toggle');
      if (!cb) return;
      const items = getItems();
      const found = items.find((i) => i.id === cb.dataset.id);
      if (found) {
        found.done = cb.checked;
        Store.set(STORAGE_KEYS.ROADMAP, items);
        render();
        if (cb.checked) window.CampusMateWorkspace?.awardXP(10, 'Hoàn thành cột mốc lộ trình 4 năm');
      }
    });

    render();
  }

  function initCvBuilder() {
    const sheet = document.getElementById('cvPrintSheet');
    const nameIn = document.getElementById('cvNameInput');
    const titleIn = document.getElementById('cvTitleInput');
    const photoFileIn = document.getElementById('cvPhotoFile');
    const phoneIn = document.getElementById('cvPhoneInput');
    const emailIn = document.getElementById('cvEmailInput');
    const socialIn = document.getElementById('cvSocialInput');
    const addressIn = document.getElementById('cvAddressInput');
    const summaryIn = document.getElementById('cvSummaryInput');
    const expIn = document.getElementById('cvExpInput');
    const skillsIn = document.getElementById('cvSkillsInput');
    const awardsIn = document.getElementById('cvAwardsInput');
    const certsIn = document.getElementById('cvCertsInput');
    const clubsIn = document.getElementById('cvClubsInput');
    if (!sheet) return;

    let uploadedPhotoUrl = '';

    const loadFromCampusMate = (announce = false) => {
      const u = getUser() || {
        fullName: 'Lê Chí Khang',
        email: 'khang.le@lhu.edu.vn',
        university: 'Đại học Lạc Hồng',
        major: 'Công nghệ thông tin',
        studentId: '123001456',
      };
      const gpaInfo = window.CampusMateWorkspace?.computeCurrentGpaSummary() || { cumGpa: 3.45 };
      if (nameIn) nameIn.value = u.fullName || 'Lê Chí Khang';
      if (titleIn) titleIn.value = `THỰC TẬP SINH ${String(u.major || 'CÔNG NGHỆ THÔNG TIN').toUpperCase()}`;
      if (phoneIn) phoneIn.value = '0937 401 578';
      if (emailIn) emailIn.value = u.email || 'khang.le@lhu.edu.vn';
      if (socialIn) socialIn.value = 'https://www.facebook.com/Khangle582970/';
      if (addressIn) addressIn.value = 'Biên Hòa, Đồng Nai';
      if (summaryIn) {
        summaryIn.value = `Sinh viên ${u.major || 'Công nghệ thông tin'} với GPA tích lũy ${gpaInfo.cumGpa.toFixed(2)}/4.00 tại ${u.university}. Là người cẩn thận, tỉ mỉ, có nền tảng vững về thiết kế web, quản lý dự án nhóm và tinh thần học hỏi nhanh. Mong muốn đóng góp trực tiếp vào các sản phẩm công nghệ thực tế của doanh nghiệp.`;
      }
      if (expIn) {
        expIn.value = [
          'Thiết kế và phát triển nền tảng hỗ trợ sinh viên đa trường UniNexo (HTML5, CSS3, JavaScript, WordPress).',
          'Quản lý tiến độ nhóm 4 thành viên, tối ưu tốc độ tải trang và giao diện chuẩn điện thoại.',
          'Xây dựng công cụ quản lý GPA, lịch học, tài chính và hệ thống bài báo giáo dục chuẩn SEO.',
          'Hỗ trợ kiểm thử giao diện, bảo mật form đăng nhập và viết tài liệu hướng dẫn sử dụng.',
        ].join('\n');
      }
      if (skillsIn) {
        skillsIn.value = 'THIẾT KẾ GIAO DIỆN WEB, LẬP TRÌNH JAVASCRIPT & PHP, QUẢN TRỊ WORDPRESS & SEO, QUẢN LÝ HỒ SƠ & DỮ LIỆU, LÀM VIỆC NHÓM & THUYẾT TRÌNH, SOẠN THẢO TÀI LIỆU KỸ THUẬT';
      }
      if (awardsIn) awardsIn.value = '2026 - Sinh viên 5 Tốt cấp Khoa; 2025 - Giải Nhì Cuộc thi Học thuật CNTT';
      if (certsIn) certsIn.value = '2026 - Chứng chỉ Tin học văn phòng MOS; 2025 - Chứng chỉ Tiếng Anh TOEIC 750+';
      if (clubsIn) {
        clubsIn.value = 'Thành viên Ban Chuyên môn CLB Tin học sinh viên: Tổ chức workshop lập trình cho hơn 80 tân sinh viên và điều phối hoạt động học nhóm hàng tuần.';
      }
      renderCvPreview();
      if (announce) showToast('Đã đồng bộ tự động GPA, trường và thông tin hồ sơ vào mẫu CV 2 cột!', 'success');
    };

    const parseYearPairs = (raw) =>
      String(raw || '')
        .split(/[;\n]+/)
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => {
          const m = line.match(/^(\d{4})\s*[-–:]\s*(.+)$/);
          return m ? { year: m[1], text: m[2].trim() } : { year: '2026', text: line };
        });

    const renderCvPreview = () => {
      const u = getUser() || {};
      const gpaInfo = window.CampusMateWorkspace?.computeCurrentGpaSummary() || { cumGpa: 3.45, cumCredits: 98 };
      const skills = (skillsIn?.value || '').split(',').map((s) => s.trim()).filter(Boolean);
      const expLines = (expIn?.value || '').split('\n').map((l) => l.trim()).filter(Boolean);
      const awards = parseYearPairs(awardsIn?.value || '');
      const certs = parseYearPairs(certsIn?.value || '');
      const initials = (nameIn?.value || 'LK').trim().split(/\s+/).slice(-2).map((w) => w[0]).join('').toUpperCase();

      const photoHtml = uploadedPhotoUrl
        ? `<img src="${uploadedPhotoUrl}" alt="Ảnh đại diện CV">`
        : `<div style="width:100%;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#FFFFFF;font-family:'Be Vietnam Pro',sans-serif;">
            <span style="font-size:3rem;font-weight:800;letter-spacing:0.06em;">${escapeHtml(initials)}</span>
            <span style="font-size:0.72rem;opacity:0.85;margin-top:4px;">Tải ảnh chân dung ở trên</span>
          </div>`;

      sheet.className = 'cv-pro-sheet';
      sheet.innerHTML = `
        <aside class="cv-pro-left">
          <div class="cv-pro-photo-wrap">${photoHtml}</div>
          <div>
            <h2 class="cv-pro-name">${escapeHtml(nameIn?.value || 'Lê Chí Khang')}</h2>
            <div class="cv-pro-role">${escapeHtml(titleIn?.value || 'SINH VIÊN ĐẠI HỌC')}</div>
          </div>

          <div class="cv-pro-contact-list">
            <div class="cv-pro-contact-item"><span class="cv-pro-contact-icon"><i class="fa-solid fa-phone"></i></span><span>${escapeHtml(phoneIn?.value || '0937 401 578')}</span></div>
            <div class="cv-pro-contact-item"><span class="cv-pro-contact-icon"><i class="fa-solid fa-envelope"></i></span><span>${escapeHtml(emailIn?.value || u.email || 'khang.le@lhu.edu.vn')}</span></div>
            <div class="cv-pro-contact-item"><span class="cv-pro-contact-icon"><i class="fa-solid fa-globe"></i></span><span>${escapeHtml(socialIn?.value || 'https://www.facebook.com/Khangle582970/')}</span></div>
            <div class="cv-pro-contact-item"><span class="cv-pro-contact-icon"><i class="fa-solid fa-location-dot"></i></span><span>${escapeHtml(addressIn?.value || 'Biên Hòa, Đồng Nai')}</span></div>
          </div>

          <div>
            <div class="cv-pro-left-heading">CÁC KỸ NĂNG</div>
            <div class="cv-pro-skill-list">
              ${skills.map((s) => `<div>${escapeHtml(s)}</div>`).join('')}
            </div>
          </div>
        </aside>

        <section class="cv-pro-right">
          <div>
            <h3 class="cv-pro-sec-heading">MỤC TIÊU NGHỀ NGHIỆP</h3>
            <p style="font-size:0.82rem;line-height:1.6;color:#334155;margin:0;">${escapeHtml(summaryIn?.value || '')}</p>
          </div>

          <div>
            <h3 class="cv-pro-sec-heading">KINH NGHIỆM LÀM VIỆC &amp; DỰ ÁN</h3>
            <div class="cv-pro-item-row">
              <span class="cv-pro-item-title">${escapeHtml(titleIn?.value || 'DỰ ÁN THỰC TẾ SINH VIÊN')}</span>
              <span class="cv-pro-item-date">2024 - 2026</span>
            </div>
            <div class="cv-pro-item-sub">${escapeHtml(u.university || 'Đại học Lạc Hồng')} • Dự án Hệ sinh thái UniNexo</div>
            <ul class="cv-pro-bullets">
              ${expLines.map((l) => `<li>${escapeHtml(l)}</li>`).join('')}
            </ul>
          </div>

          <div>
            <h3 class="cv-pro-sec-heading">HỌC VẤN</h3>
            <div class="cv-pro-item-row">
              <span class="cv-pro-item-title">CHUYÊN NGÀNH ${escapeHtml(u.major || 'CÔNG NGHỆ THÔNG TIN')}</span>
              <span class="cv-pro-item-date">2023 - 2027</span>
            </div>
            <div class="cv-pro-item-sub">${escapeHtml(u.university || 'Đại học Lạc Hồng')}</div>
            <div style="font-size:0.8rem;color:#334155;">GPA tích lũy: <strong>${gpaInfo.cumGpa.toFixed(2)} / 4.00</strong> (${gpaInfo.cumCredits} tín chỉ) • Xếp loại Giỏi</div>
          </div>

          <div>
            <h3 class="cv-pro-sec-heading">DANH HIỆU VÀ GIẢI THƯỞNG</h3>
            ${awards.map((a) => `<div class="cv-pro-year-row"><strong>${escapeHtml(a.year)}</strong><span>${escapeHtml(a.text)}</span></div>`).join('')}
          </div>

          <div>
            <h3 class="cv-pro-sec-heading">CHỨNG CHỈ</h3>
            ${certs.map((c) => `<div class="cv-pro-year-row"><strong>${escapeHtml(c.year)}</strong><span>${escapeHtml(c.text)}</span></div>`).join('')}
          </div>

          <div>
            <h3 class="cv-pro-sec-heading">HOẠT ĐỘNG</h3>
            <div class="cv-pro-item-row">
              <span class="cv-pro-item-title">THÀNH VIÊN TÍCH CỰC</span>
              <span class="cv-pro-item-date">2023 - 2026</span>
            </div>
            <div class="cv-pro-item-sub">Câu lạc bộ Học thuật, ${escapeHtml(u.university || 'Đại học Lạc Hồng')}</div>
            <p style="font-size:0.8rem;line-height:1.55;color:#334155;margin:0;">${escapeHtml(clubsIn?.value || '')}</p>
          </div>
        </section>
      `;
    };

    photoFileIn?.addEventListener('change', (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      const reader = new FileReader();
      reader.onload = () => {
        uploadedPhotoUrl = String(reader.result || '');
        renderCvPreview();
        showToast('Đã cập nhật ảnh chân dung lên CV!', 'success');
      };
      reader.readAsDataURL(f);
    });

    [nameIn, titleIn, phoneIn, emailIn, socialIn, addressIn, summaryIn, expIn, skillsIn, awardsIn, certsIn, clubsIn].forEach((el) =>
      el?.addEventListener('input', renderCvPreview)
    );
    document.getElementById('syncCvFromProfileBtn')?.addEventListener('click', () => loadFromCampusMate(true));
    document.getElementById('exportCvPdfBtn')?.addEventListener('click', () => {
      document.body.classList.add('printing-cv');
      window.print();
      setTimeout(() => document.body.classList.remove('printing-cv'), 500);
    });

    loadFromCampusMate(false);
  }

  function initSkillsCertsTracker() {
    const list = document.getElementById('skillsCertsList');
    const form = document.getElementById('skillCertForm');
    if (!list) return;
    const KEY = STORAGE_KEYS.SKILLS_CERTS || 'campusmate_skills_certs';
    const DEFAULTS = [
      { id: 'sc1', name: 'TOEIC 750+ (Chuẩn đầu ra)', progress: 70 },
      { id: 'sc2', name: 'Tin học văn phòng MOS', progress: 100 },
      { id: 'sc3', name: 'JavaScript & React Frontend', progress: 60 },
    ];

    const render = () => {
      const items = Store.get(KEY, DEFAULTS);
      list.innerHTML = items
        .map((it) => `
          <div class="p-2" style="border-radius:10px;border:1px solid var(--border-light);background:var(--surface-muted);">
            <div class="flex items-center justify-between gap-2 mb-1">
              <span class="text-xs font-semibold">${escapeHtml(it.name)}</span>
              <span class="badge ${it.progress >= 100 ? 'badge-secondary' : 'badge-primary'}" style="font-size:0.68rem;">${it.progress}%</span>
            </div>
            <div class="progress progress-sm mb-2"><div class="progress-bar ${it.progress >= 100 ? 'mint' : ''}" style="width:${it.progress}%;"></div></div>
            <div class="flex items-center justify-between gap-2">
              <button type="button" class="btn btn-soft btn-sm js-inc-skill" data-id="${it.id}" style="padding:2px 8px;font-size:0.72rem;" ${it.progress >= 100 ? 'disabled' : ''}>+10% tiến độ</button>
              <button type="button" class="btn btn-ghost btn-sm js-del-skill" data-id="${it.id}" style="padding:2px 6px;"><i class="fa-solid fa-xmark text-accent"></i></button>
            </div>
          </div>
        `)
        .join('');
    };

    form?.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('skillCertNameInput')?.value.trim();
      if (!name) return;
      const items = Store.get(KEY, DEFAULTS);
      items.unshift({ id: `sc_${Date.now()}`, name, progress: 20 });
      Store.set(KEY, items);
      form.reset();
      render();
      showToast(`Đã thêm mục tiêu chứng chỉ "${name}"!`, 'success');
    });

    list.addEventListener('click', (e) => {
      const inc = e.target.closest('.js-inc-skill');
      if (inc) {
        const items = Store.get(KEY, DEFAULTS);
        const it = items.find((x) => x.id === inc.dataset.id);
        if (it) {
          it.progress = Math.min(100, (it.progress || 0) + 10);
          Store.set(KEY, items);
          render();
          if (it.progress === 100) showToast(`Chúc mừng! Bạn đã hoàn thành "${it.name}"!`, 'success');
        }
        return;
      }
      const del = e.target.closest('.js-del-skill');
      if (del) {
        const items = Store.get(KEY, DEFAULTS).filter((x) => x.id !== del.dataset.id);
        Store.set(KEY, items);
        render();
      }
    });

    render();
  }

  document.addEventListener('DOMContentLoaded', () => {
    initSubtabs();
    renderApplicationsTracker();
    initJobsAndScholarships();
    initRoadmap();
    initCvBuilder();
    initSkillsCertsTracker();
  });
})();
