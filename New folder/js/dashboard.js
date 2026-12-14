/**
 * ============================================================================
 * CampusMate — Unified Workspace Shell & Dashboard Widgets
 * ============================================================================
 * Provides:
 * - Uniform Sidebar across all 6 workspace pages
 * - Shared Header (Mini Pomodoro, Dark Mode toggle, Notifications, Profile, Ctrl+K)
 * - Gamification & Mascot XP system
 * - Dashboard Overview widgets (Next Class Countdown, Tomorrow Alarm, Exam
 *   Countdown, Scratchpad, Absence Tracker, Urgency Deadlines, 5s Expense Logger)
 * ============================================================================
 */

'use strict';

(function () {
  const CM = window.CampusMate;
  if (!CM) return;

  const { STORAGE_KEYS, Store, getUser, getInitials, hydrateUserProfileUI, showToast, escapeHtml, formatVND } = CM;

  /* ==========================================================================
   * 1. Gamification & XP Helper
   * ========================================================================== */

  function getGamification() {
    return Store.get(STORAGE_KEYS.GAMIFICATION, {
      xp: 340,
      streakDays: 12,
      pomodoroCount: 9,
      karma: 125,
    });
  }

  function awardXP(points, reason = '') {
    const g = getGamification();
    g.xp = (g.xp || 0) + points;
    Store.set(STORAGE_KEYS.GAMIFICATION, g);
    renderMascotWidget();
    updateSidebarBadges();
    if (reason) {
      showToast(`+${points} XP (${reason})!`, 'success');
    }
    return g;
  }

  function getMascotStage(xp) {
    const level = Math.floor(xp / 100) + 1;
    const progress = xp % 100;
    if (level >= 6) return { level, progress, name: 'Phượng Hoàng Tri Thức', icon: 'fa-dragon', mood: 'Đang tỏa sáng rực rỡ!' };
    if (level >= 4) return { level, progress, name: 'Cú Thông Thái', icon: 'fa-owl', fallbackEmoji: '🦉', mood: 'Sẵn sàng chinh phục học bổng!' };
    if (level >= 2) return { level, progress, name: 'Mầm Xanh Chăm Chỉ', icon: 'fa-seedling', mood: 'Đang vươn chồi mạnh mẽ!' };
    return { level, progress, name: 'Hạt Giống Tân Binh', icon: 'fa-spa', mood: 'Hãy hoàn thành 1 phiên học để lớn lên!' };
  }

  /* ==========================================================================
   * 2. Uniform Sidebar Renderer
   * ========================================================================== */

  function getCurrentPageFile() {
    const file = window.location.pathname.toLowerCase().split('/').pop();
    return file || 'dashboard.html';
  }

  function computeCurrentGpaSummary() {
    const courses = Store.get(STORAGE_KEYS.GPA_COURSES, []);
    let weighted = 0;
    let credits = 0;
    courses.forEach((c) => {
      const cr = parseFloat(c.credits) || 0;
      const g4 = parseFloat(c.gpa4) || 0;
      if (cr > 0) {
        weighted += cr * g4;
        credits += cr;
      }
    });
    const baseCredits = 78;
    const baseGpa = 3.45;
    const semGpa = credits > 0 ? weighted / credits : 0;
    const cumCredits = baseCredits + credits;
    const cumGpa = cumCredits > 0 ? (baseGpa * baseCredits + weighted) / cumCredits : baseGpa;
    return { semGpa, credits, cumGpa, cumCredits };
  }

  function renderUniformSidebar() {
    const sidebar = document.getElementById('dashboardSidebar');
    if (!sidebar) return;

    const currentFile = getCurrentPageFile();
    const user = getUser() || {
      fullName: 'Kerry Nguyen',
      university: 'Đại học Lạc Hồng',
      email: 'kerry.nguyen@lhu.edu.vn',
      studentId: '123001456',
      role: 'Student',
    };

    const tasks = Store.get(STORAGE_KEYS.TASKS, []);
    const pendingTasks = tasks.filter((t) => !t.completed).length;
    const { semGpa } = computeCurrentGpaSummary();
    const gamif = getGamification();
    const lecturerMode = CM.isLecturer(user);
    const pendingReqs = Store.get(STORAGE_KEYS.STUDENT_REQUESTS, []).filter((r) => r.status === 'Chờ duyệt').length;
    const upcomingMeetings = Store.get(STORAGE_KEYS.MEETINGS, []).length;

    const studentSections = [
      {
        label: 'Chức năng chính',
        items: [
          {
            href: 'dashboard.html',
            match: 'dashboard.html',
            icon: 'fa-th-large',
            text: 'Tổng quan',
            subItems: [
              { href: 'dashboard.html#study-reminders-hub', text: 'Nhắc ngày thi & Học tập' },
              { href: 'dashboard.html#schedule', text: 'Lịch học & Buổi nghỉ' },
              { href: '#report-school', text: 'Báo cáo lên Nhà trường', extraClass: 'js-open-school-report' },
            ],
          },
          {
            href: 'learning.html',
            match: 'learning.html',
            icon: 'fa-graduation-cap',
            text: 'Học tập & Thi cử',
            badge: semGpa.toFixed(2),
            badgeClass: 'badge-lavender',
            subItems: [
              { href: 'learning.html', text: 'Tính GPA 4.0 & Học cải thiện' },
              { href: 'learning.html#doc-exam-lab', text: 'Lưu tài liệu & Thi thử AI' },
              { href: 'learning.html#sandbox-section', text: 'TKB Sandbox & Trợ thủ bài tập' },
            ],
          },
          {
            href: 'news.html',
            match: 'news.html',
            icon: 'fa-newspaper',
            text: 'Tin tức & Báo SEO',
            badge: '30',
            badgeClass: 'badge-mint',
            subItems: [
              { href: 'news.html#campus-channels', text: 'Kênh Trường & Khoa/Lớp' },
              { href: 'news.html#seo-articles', text: '30 Bài báo Giáo dục SEO' },
              { href: 'news.html#approval-queue', text: 'Hàng đợi Phê duyệt' },
            ],
          },
          {
            href: 'community.html',
            match: 'community.html',
            icon: 'fa-comments',
            text: 'Cộng đồng & Chat',
            badge: String(pendingTasks),
            badgeClass: 'badge-coral',
            id: 'sidebarTasksBadge',
            subItems: [
              { href: 'community.html#forum', text: 'Diễn đàn 3 phân khu' },
              { href: 'community.html#class-chat', text: 'Chat Lớp & Khoa (Zalo/Mess)' },
              { href: 'community.html#lost-found', text: 'Đồ thất lạc (SV & GV)' },
              { href: 'community.html#reviews', text: 'Review môn & Study Buddy' },
            ],
          },
          {
            href: 'life.html',
            match: 'life.html',
            icon: 'fa-wallet',
            text: 'Đời sống & Nghề nghiệp',
            subItems: [
              { href: 'life.html#finance-hub', text: 'Thu chi 5s & VietQR' },
              { href: 'life.html#housing-hub', text: 'Nhà trọ & Ở ghép' },
              { href: 'career.html', text: 'Việc làm & Học bổng' },
              { href: 'career.html#cv-builder', text: 'Tạo CV Sinh viên 2 cột' },
            ],
          },
          {
            href: 'safety.html',
            match: 'safety.html',
            icon: 'fa-shield-heart',
            text: 'An toàn & Bảo vệ SV',
            badge: 'SOS',
            badgeClass: 'badge-coral',
            subItems: [
              { href: 'safety.html#anti-scam', text: 'Chống Lừa đảo Sinh viên' },
              { href: 'safety.html#anti-bullying', text: 'Phòng chống Bạo lực học đường' },
              { href: 'safety.html#health-support', text: 'Y tế, Bệnh tật & Khó khăn' },
              { href: 'safety.html#safety-hotline', text: 'Đường dây nóng 24/7' },
            ],
          },
          {
            href: 'support.html',
            match: 'support.html',
            icon: 'fa-sliders',
            text: 'Hỗ trợ & Cài đặt',
            subItems: [
              { href: 'support.html#contact-directory', text: 'Liên hệ Zalo / Facebook' },
              { href: '#report-school', text: 'Báo cáo lên Nhà trường', extraClass: 'js-open-school-report' },
              { href: '#switch-role', text: 'Chuyển sang Giảng viên', extraClass: 'js-switch-role' },
              { href: 'support.html#settings-hub', text: 'Cài đặt, Sao lưu & GA4' },
            ],
          },
        ],
      },
    ];

    const lecturerSections = [
      {
        label: 'Chức năng Giảng viên',
        items: [
          {
            href: 'lecturer.html',
            match: 'lecturer.html',
            icon: 'fa-chalkboard-user',
            text: 'Không gian Giảng dạy',
            badge: String(pendingReqs),
            badgeClass: 'badge-coral',
            subItems: [
              { href: 'lecturer.html#lectures', text: 'Quản lý Bài giảng' },
              { href: 'lecturer.html#teaching-schedule', text: 'TKB & Điểm danh lớp' },
              { href: 'lecturer.html#meetings', text: `Lịch Cuộc họp (${upcomingMeetings})` },
              { href: 'lecturer.html#grading', text: 'Chấm điểm & Duyệt đơn SV' },
            ],
          },
          {
            href: 'news.html',
            match: 'news.html',
            icon: 'fa-newspaper',
            text: 'Tin tức & Phê duyệt',
            badge: 'Duyệt',
            badgeClass: 'badge-mint',
            subItems: [
              { href: 'news.html#campus-channels', text: 'Kênh Nội bộ GV & Trường' },
              { href: 'news.html#seo-articles', text: '30 Bài báo Giáo dục SEO' },
              { href: 'news.html#approval-queue', text: 'Phê duyệt bài đăng' },
            ],
          },
          {
            href: 'community.html',
            match: 'community.html',
            icon: 'fa-comments',
            text: 'Chat Lớp & Diễn đàn',
            subItems: [
              { href: 'community.html#class-chat', text: 'Chat Lớp/Khoa (Quyền GV)' },
              { href: 'community.html#forum', text: 'Diễn đàn GV & Chung' },
              { href: 'community.html#lost-found', text: 'Đồ thất lạc Trường' },
            ],
          },
          {
            href: 'safety.html',
            match: 'safety.html',
            icon: 'fa-shield-heart',
            text: 'Bảo vệ & Hỗ trợ SV',
            subItems: [
              { href: 'safety.html#anti-scam', text: 'Cảnh báo Lừa đảo SV' },
              { href: 'safety.html#anti-bullying', text: 'Xử lý Bạo lực học đường' },
              { href: 'safety.html#health-support', text: 'Hỗ trợ SV Khó khăn & Y tế' },
            ],
          },
          {
            href: 'support.html#settings-hub',
            match: 'support.html',
            icon: 'fa-sliders',
            text: 'Nhà trường & Cài đặt',
            subItems: [
              { href: '#report-school', text: 'Báo cáo lên Nhà trường', extraClass: 'js-open-school-report' },
              { href: '#switch-role', text: 'Sang giao diện Sinh viên', extraClass: 'js-switch-role' },
              { href: 'support.html#settings-hub', text: 'Cài đặt chi tiết' },
            ],
          },
        ],
      },
    ];

    const renderSectionBlock = (sec) => {
      const itemsHtml = sec.items
        .map((item) => {
          const isActive = item.match && currentFile === item.match;
          const badgeHtml = item.badge
            ? `<span class="sidebar-badge ${item.badgeClass || ''}" ${item.id ? `id="${item.id}"` : ''}>${escapeHtml(item.badge)}</span>`
            : '';
          const subHtml =
            item.subItems && item.subItems.length
              ? `
                <ul class="sidebar-submenu">
                  ${item.subItems
                    .map(
                      (sub) => `
                    <li>
                      <a href="${sub.href}" class="sidebar-sublink ${sub.extraClass || ''}">
                        <i class="fa-solid fa-angle-right"></i>
                        <span>${escapeHtml(sub.text)}</span>
                      </a>
                    </li>
                  `
                    )
                    .join('')}
                </ul>
              `
              : '';
          return `
            <li class="sidebar-menu-item ${subHtml ? 'has-submenu' : ''}">
              <a href="${item.href}" class="sidebar-link ${isActive ? 'active' : ''} ${item.extraClass || ''}" ${isActive ? 'aria-current="page"' : ''}>
                <span class="sidebar-icon"><i class="fa-solid ${item.icon}" aria-hidden="true"></i></span>
                <span class="sidebar-link-text">${escapeHtml(item.text)}</span>
                ${badgeHtml}
                ${subHtml ? '<i class="fa-solid fa-chevron-down sidebar-sub-arrow" aria-hidden="true"></i>' : ''}
              </a>
              ${subHtml}
            </li>
          `;
        })
        .join('');
      return `
        <div class="sidebar-section">
          <div class="sidebar-section-label">${escapeHtml(sec.label)}</div>
          <ul class="sidebar-menu">${itemsHtml}</ul>
        </div>
      `;
    };

    let sectionsHtml = '';
    if (lecturerMode) {
      sectionsHtml = lecturerSections.map(renderSectionBlock).join('');
      // Put all student tools neatly inside a separate collapsible section for Lecturers
      const studentQuickLinks = [
        { href: 'dashboard.html', icon: 'fa-th-large', text: 'Dashboard Sinh viên' },
        { href: 'learning.html', icon: 'fa-graduation-cap', text: 'Học tập & GPA' },
        { href: 'career.html', icon: 'fa-briefcase', text: 'Nghề nghiệp & CV' },
        { href: 'life.html', icon: 'fa-wallet', text: 'Đời sống & Nhà trọ' },
        { href: 'support.html', icon: 'fa-life-ring', text: 'Hỗ trợ & Tân SV' },
      ];
      const isViewingStudentPage = ['dashboard.html', 'learning.html', 'career.html', 'life.html'].includes(currentFile);
      sectionsHtml += `
        <div class="sidebar-section">
          <button type="button" class="sidebar-collapsible-btn" id="toggleStudentMenuBtn" aria-expanded="${isViewingStudentPage}">
            <span><i class="fa-solid fa-user-graduate"></i> Góc Sinh viên (Mục riêng)</span>
            <i class="fa-solid fa-chevron-${isViewingStudentPage ? 'up' : 'down'}"></i>
          </button>
          <ul class="sidebar-menu sidebar-collapsible-list ${isViewingStudentPage ? '' : 'is-collapsed'}" id="lecturerStudentMenu">
            ${studentQuickLinks
              .map(
                (it) => `
              <li class="sidebar-menu-item">
                <a href="${it.href}" class="sidebar-link ${currentFile === it.href ? 'active' : ''}">
                  <span class="sidebar-icon"><i class="fa-solid ${it.icon}" aria-hidden="true"></i></span>
                  <span class="sidebar-link-text">${escapeHtml(it.text)}</span>
                </a>
              </li>`
              )
              .join('')}
          </ul>
        </div>
      `;
    } else {
      sectionsHtml = studentSections.map(renderSectionBlock).join('');
    }

    sidebar.innerHTML = `
      <div class="sidebar-header">
        <a href="index.html" class="sidebar-brand" title="Về trang chủ UniNexo">
          ${CM.getBrandLogoHTML()}
          <span class="sidebar-brand-text">
            <span class="sidebar-brand-name">UniNexo</span>
            <span class="sidebar-brand-tag">${lecturerMode ? 'Cổng Giảng viên' : 'Không gian sinh viên'}</span>
          </span>
        </a>
        <button type="button" class="sidebar-collapse-btn" id="sidebarCollapseBtn" aria-label="Thu gọn thanh bên" title="Thu gọn thanh bên">
          <i class="fa-solid fa-angles-left" aria-hidden="true"></i>
        </button>
        <button type="button" class="sidebar-close-btn" id="sidebarCloseBtn" aria-label="Đóng menu">
          <i class="fa-solid fa-xmark" aria-hidden="true"></i>
        </button>
      </div>

      <div class="sidebar-profile-mini">
        <div class="sidebar-user">
          <div class="avatar-status">
            <span class="avatar" data-user-initials>${escapeHtml(getInitials(user.fullName))}</span>
            <span class="status-dot status-online" title="Đang trực tuyến"></span>
          </div>
          <div class="sidebar-user-meta">
            <div class="sidebar-user-name" data-user-name>${escapeHtml(user.fullName)}</div>
            <div class="sidebar-user-role" data-user-role>${lecturerMode ? 'Giảng viên' : 'Sinh viên'} - ${escapeHtml(user.university)}</div>
          </div>
        </div>
      </div>

      <nav class="sidebar-nav" aria-label="Điều hướng thống nhất">${sectionsHtml}
        <div class="sidebar-promo">
          <div class="sidebar-promo-title">
            <i class="fa-solid ${lecturerMode ? 'fa-chalkboard-user text-primary' : 'fa-fire text-accent'}" aria-hidden="true"></i>
            ${
              lecturerMode
                ? `Học kỳ I • ${upcomingMeetings} cuộc họp`
                : `Chuỗi học <span id="sidebarStreakDays">${gamif.streakDays}</span> ngày · <span id="sidebarKarmaPts">${gamif.karma}</span> Karma`
            }
          </div>
          <p class="sidebar-promo-desc">${
            lecturerMode
              ? 'Bật Chatbot AI góc dưới phải để tra cứu nhanh lịch dạy, cuộc họp hoặc soạn rubric.'
              : 'Duy trì Pomodoro mỗi ngày để nâng cấp linh vật và mở khóa huy hiệu trường.'
          }</p>
        </div>
      </nav>
    `;

    hydrateUserProfileUI(user);
    bindSidebarInteractions();

    // Support mobile long-press (~300ms) and chevron tap to toggle sidebar submenus
    sidebar.querySelectorAll('.sidebar-menu-item.has-submenu').forEach((li) => {
      let pressTimer = null;
      const mainLink = li.querySelector(':scope > .sidebar-link');
      const arrow = li.querySelector('.sidebar-sub-arrow');

      arrow?.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        li.classList.toggle('sub-open');
      });

      mainLink?.addEventListener(
        'touchstart',
        () => {
          pressTimer = setTimeout(() => {
            li.classList.toggle('sub-open');
          }, 300);
        },
        { passive: true }
      );
      ['touchend', 'touchcancel', 'touchmove'].forEach((evt) => {
        mainLink?.addEventListener(
          evt,
          () => {
            if (pressTimer) {
              clearTimeout(pressTimer);
              pressTimer = null;
            }
          },
          { passive: true }
        );
      });
    });

    const toggleStudentBtn = document.getElementById('toggleStudentMenuBtn');
    const studentList = document.getElementById('lecturerStudentMenu');
    if (toggleStudentBtn && studentList) {
      toggleStudentBtn.addEventListener('click', () => {
        const collapsed = studentList.classList.toggle('is-collapsed');
        toggleStudentBtn.setAttribute('aria-expanded', String(!collapsed));
        const icon = toggleStudentBtn.querySelector('.fa-chevron-down, .fa-chevron-up');
        if (icon) icon.className = `fa-solid fa-chevron-${collapsed ? 'down' : 'up'}`;
      });
    }
  }

  function updateSidebarBadges() {
    const g = getGamification();
    const streakEl = document.getElementById('sidebarStreakDays');
    const karmaEl = document.getElementById('sidebarKarmaPts');
    if (streakEl) streakEl.textContent = g.streakDays;
    if (karmaEl) karmaEl.textContent = g.karma;

    const tasks = Store.get(STORAGE_KEYS.TASKS, []);
    const badge = document.getElementById('sidebarTasksBadge');
    if (badge) badge.textContent = String(tasks.filter((t) => !t.completed).length);
  }

  function bindSidebarInteractions() {
    const layout = document.getElementById('dashboardLayout') || document.querySelector('.dashboard-layout');
    const sidebar = document.getElementById('dashboardSidebar');
    const mainArea = document.querySelector('.dashboard-main');
    const overlay = document.getElementById('sidebarOverlay');
    const collapseBtn = document.getElementById('sidebarCollapseBtn');
    const closeBtn = document.getElementById('sidebarCloseBtn');
    const WIDTH_KEY = 'uninexo_sidebar_width';

    const applySidebarWidth = (px) => {
      if (!sidebar || window.innerWidth <= 1024) return;
      if (px && px >= 150 && px <= 340) {
        sidebar.style.width = `${px}px`;
        if (mainArea) mainArea.style.marginLeft = `${px}px`;
      } else {
        sidebar.style.width = '';
        if (mainArea) mainArea.style.marginLeft = '';
      }
    };

    if (layout) {
      const savedCollapsed = localStorage.getItem(STORAGE_KEYS.SIDEBAR_COLLAPSED) === 'true';
      layout.classList.toggle('sidebar-collapsed', savedCollapsed);
      if (!savedCollapsed) {
        const savedW = parseInt(localStorage.getItem(WIDTH_KEY) || '0', 10);
        if (savedW >= 150 && savedW <= 340) applySidebarWidth(savedW);
      }
    }

    if (collapseBtn && layout) {
      collapseBtn.addEventListener('click', () => {
        const collapsed = layout.classList.toggle('sidebar-collapsed');
        if (collapsed) {
          applySidebarWidth(0);
        } else {
          const savedW = parseInt(localStorage.getItem(WIDTH_KEY) || '260', 10);
          applySidebarWidth(savedW);
        }
        try {
          localStorage.setItem(STORAGE_KEYS.SIDEBAR_COLLAPSED, String(collapsed));
        } catch (e) {
          /* ignore */
        }
      });
    }

    // Add drag-to-resize handle so users can freely widen or narrow the sidebar
    if (sidebar && layout && !sidebar.querySelector('.sidebar-resizer')) {
      const resizer = document.createElement('div');
      resizer.className = 'sidebar-resizer';
      resizer.title = 'Kéo để tự do thu gọn hoặc mở rộng thanh tác vụ';
      sidebar.appendChild(resizer);

      let resizing = false;
      resizer.addEventListener('mousedown', (e) => {
        if (window.innerWidth <= 1024) return;
        e.preventDefault();
        resizing = true;
        resizer.classList.add('is-resizing');
        document.body.style.userSelect = 'none';
      });

      window.addEventListener('mousemove', (e) => {
        if (!resizing) return;
        const w = Math.max(76, Math.min(340, e.clientX));
        if (w < 140) {
          layout.classList.add('sidebar-collapsed');
          applySidebarWidth(0);
          localStorage.setItem(STORAGE_KEYS.SIDEBAR_COLLAPSED, 'true');
        } else {
          layout.classList.remove('sidebar-collapsed');
          applySidebarWidth(w);
          localStorage.setItem(STORAGE_KEYS.SIDEBAR_COLLAPSED, 'false');
          localStorage.setItem(WIDTH_KEY, String(Math.round(w)));
        }
      });

      window.addEventListener('mouseup', () => {
        if (!resizing) return;
        resizing = false;
        resizer.classList.remove('is-resizing');
        document.body.style.userSelect = '';
      });
    }

    // Clean floating flyout submenu when hovering icons while sidebar is collapsed
    let activeFlyout = null;
    let flyoutHideTimer = null;
    const removeFlyout = () => {
      if (activeFlyout) {
        activeFlyout.remove();
        activeFlyout = null;
      }
    };

    sidebar?.querySelectorAll('.sidebar-menu-item.has-submenu').forEach((li) => {
      li.addEventListener('mouseenter', () => {
        if (!layout?.classList.contains('sidebar-collapsed') || window.innerWidth <= 1024) return;
        if (flyoutHideTimer) clearTimeout(flyoutHideTimer);
        removeFlyout();
        const sub = li.querySelector('.sidebar-submenu');
        const mainText = li.querySelector('.sidebar-link-text')?.textContent?.trim() || 'Chức năng';
        if (!sub) return;

        const rect = li.getBoundingClientRect();
        const fly = document.createElement('div');
        fly.className = 'sidebar-flyout-menu';
        fly.innerHTML = `<div class="sidebar-flyout-title">${escapeHtml(mainText)}</div>${sub.innerHTML}`;
        document.body.appendChild(fly);

        const top = Math.min(window.innerHeight - fly.offsetHeight - 12, Math.max(12, rect.top));
        fly.style.left = `${Math.round(rect.right + 10)}px`;
        fly.style.top = `${Math.round(top)}px`;
        activeFlyout = fly;

        fly.addEventListener('mouseenter', () => {
          if (flyoutHideTimer) clearTimeout(flyoutHideTimer);
        });
        fly.addEventListener('mouseleave', () => {
          flyoutHideTimer = setTimeout(removeFlyout, 140);
        });
      });

      li.addEventListener('mouseleave', () => {
        if (!layout?.classList.contains('sidebar-collapsed')) return;
        flyoutHideTimer = setTimeout(removeFlyout, 140);
      });
    });

    const closeDrawer = () => {
      if (sidebar) sidebar.classList.remove('open');
      if (overlay) overlay.classList.remove('open');
    };

    if (closeBtn) closeBtn.addEventListener('click', closeDrawer);
    if (overlay) overlay.addEventListener('click', closeDrawer);

    document.addEventListener('click', (e) => {
      const mobileToggle = e.target.closest('#sidebarToggleMobile, #sidebarMobileToggle');
      if (mobileToggle && sidebar && overlay) {
        sidebar.classList.add('open');
        overlay.classList.add('open');
      }
    });
  }

  /* ==========================================================================
   * 3. Shared Header: Mini Pomodoro, Dark Mode, Notifications & Profile
   * ========================================================================== */

  let pomodoroInterval = null;

  function getPomodoroState() {
    return Store.get(STORAGE_KEYS.POMODORO, {
      secondsLeft: 25 * 60,
      running: false,
      mode: 'focus',
    });
  }

  function formatMMSS(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function initHeaderShell() {
    const headerRight = document.querySelector('.dashboard-header .header-right');
    if (headerRight && !document.getElementById('headerPomodoroPill')) {
      const pomoEl = document.createElement('div');
      pomoEl.id = 'headerPomodoroPill';
      pomoEl.className = 'header-pomodoro-pill';
      pomoEl.title = 'Đồng hồ Pomodoro tập trung (25 phút)';
      pomoEl.innerHTML = `
        <i class="fa-solid fa-stopwatch" aria-hidden="true"></i>
        <span class="header-pomodoro-time" id="headerPomoTime">25:00</span>
        <button type="button" class="header-pomodoro-btn" id="headerPomoToggle" aria-label="Bắt đầu / Tạm dừng Pomodoro">
          <i class="fa-solid fa-play"></i>
        </button>
        <button type="button" class="header-pomodoro-btn" id="headerPomoReset" aria-label="Đặt lại Pomodoro">
          <i class="fa-solid fa-rotate-left"></i>
        </button>
      `;

      const darkBtn = document.createElement('button');
      darkBtn.type = 'button';
      darkBtn.className = 'header-tool-btn js-theme-toggle';
      darkBtn.setAttribute('aria-label', 'Chuyển chế độ Sáng/Tối');
      darkBtn.innerHTML = `<i class="fa-solid ${CM.isDarkMode() ? 'fa-sun' : 'fa-moon'}"></i>`;

      headerRight.prepend(darkBtn);
      headerRight.prepend(pomoEl);
    }

    initMiniPomodoro();
    initHeaderDropdowns();
    initHeaderGlobalSearch();
    hydrateUserProfileUI(getUser());
  }

  function initMiniPomodoro() {
    const pill = document.getElementById('headerPomodoroPill');
    const timeEl = document.getElementById('headerPomoTime');
    const toggleBtn = document.getElementById('headerPomoToggle');
    const resetBtn = document.getElementById('headerPomoReset');
    if (!pill || !timeEl || !toggleBtn || !resetBtn) return;

    const renderPomo = () => {
      const state = getPomodoroState();
      timeEl.textContent = formatMMSS(state.secondsLeft);
      pill.classList.toggle('is-running', state.running);
      toggleBtn.innerHTML = state.running
        ? '<i class="fa-solid fa-pause"></i>'
        : '<i class="fa-solid fa-play"></i>';
      // Sync with Study Room timer if on learning.html
      const roomDisplay = document.getElementById('studyRoomTimerDisplay');
      if (roomDisplay) roomDisplay.textContent = formatMMSS(state.secondsLeft);
    };

    const tick = () => {
      const state = getPomodoroState();
      if (!state.running) return;
      if (state.secondsLeft > 1) {
        state.secondsLeft -= 1;
        Store.set(STORAGE_KEYS.POMODORO, state);
        renderPomo();
      } else {
        state.running = false;
        state.secondsLeft = 25 * 60;
        Store.set(STORAGE_KEYS.POMODORO, state);
        clearInterval(pomodoroInterval);
        const g = getGamification();
        g.pomodoroCount = (g.pomodoroCount || 0) + 1;
        g.xp = (g.xp || 0) + 25;
        Store.set(STORAGE_KEYS.GAMIFICATION, g);
        renderPomo();
        renderMascotWidget();
        showToast('Hoàn thành 1 phiên Pomodoro 25 phút! +25 XP cho linh vật!', 'success');
      }
    };

    const startLoop = () => {
      clearInterval(pomodoroInterval);
      pomodoroInterval = setInterval(tick, 1000);
    };

    toggleBtn.addEventListener('click', () => {
      const state = getPomodoroState();
      state.running = !state.running;
      Store.set(STORAGE_KEYS.POMODORO, state);
      if (state.running) {
        startLoop();
        showToast('Đã bật Pomodoro tập trung 25 phút!', 'info');
      } else {
        clearInterval(pomodoroInterval);
      }
      renderPomo();
    });

    resetBtn.addEventListener('click', () => {
      clearInterval(pomodoroInterval);
      Store.set(STORAGE_KEYS.POMODORO, { secondsLeft: 25 * 60, running: false, mode: 'focus' });
      renderPomo();
      showToast('Đã đặt lại đồng hồ Pomodoro về 25:00.', 'info');
    });

    const initial = getPomodoroState();
    if (initial.running) startLoop();
    renderPomo();

    window.CampusMatePomodoro = {
      render: renderPomo,
      setMinutes(mins) {
        clearInterval(pomodoroInterval);
        Store.set(STORAGE_KEYS.POMODORO, { secondsLeft: mins * 60, running: true, mode: 'focus' });
        startLoop();
        renderPomo();
        showToast(`Bắt đầu phiên tập trung ${mins} phút!`, 'info');
      },
    };
  }

  function initHeaderDropdowns() {
    const notifWrapper = document.getElementById('notificationWrapper');
    const notifBtn = document.getElementById('notificationBtn');
    const profileWrapper = document.getElementById('profileWrapper');
    const profileBtn = document.getElementById('profileBtn') || document.getElementById('profileTrigger');
    const markAllReadBtn = document.getElementById('markAllReadBtn') || document.getElementById('markReadBtn');

    if (notifBtn && notifWrapper) {
      // Inject Notification On/Off Master Toggle into every notification panel
      const panel = notifWrapper.querySelector('.notification-panel');
      if (panel && !panel.querySelector('.js-notif-control-bar')) {
        const s = CM.getSettings();
        const bar = document.createElement('div');
        bar.className = 'js-notif-control-bar';
        bar.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px 14px;background:var(--surface-muted);border-bottom:1px solid var(--border-light);font-size:0.8rem;';
        bar.innerHTML = `
          <span class="font-semibold"><i class="fa-solid fa-bell-concierge text-primary"></i> Bật thông báo nổi</span>
          <div class="flex items-center gap-2">
            <label class="cm-switch" title="Bật / Tắt toàn bộ thông báo">
              <input type="checkbox" class="js-notif-master-toggle" ${s.notifMaster ? 'checked' : ''}>
              <span class="cm-switch-slider"></span>
            </label>
            <a href="support.html#settings-hub" class="text-xs font-bold" title="Cài đặt thông báo chi tiết">Chi tiết</a>
          </div>
        `;
        const header = panel.querySelector('.notification-panel-header');
        if (header) header.insertAdjacentElement('afterend', bar);
        else panel.prepend(bar);

        bar.querySelector('.js-notif-master-toggle')?.addEventListener('change', (ev) => {
          const enabled = ev.target.checked;
          CM.saveSettings({ notifMaster: enabled });
          showToast(enabled ? 'Đã bật thông báo hệ thống!' : 'Đã tắt thông báo (Chế độ Không làm phiền).', 'info', true);
        });
      }

      notifBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        profileWrapper?.classList.remove('open');
        const open = notifWrapper.classList.toggle('open');
        notifBtn.setAttribute('aria-expanded', String(open));
      });
    }

    if (profileBtn && profileWrapper) {
      profileBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        notifWrapper?.classList.remove('open');
        const open = profileWrapper.classList.toggle('open');
        profileBtn.setAttribute('aria-expanded', String(open));
      });
    }

    // Ensure profile dropdown logout button always calls CM.logout()
    if (profileWrapper) {
      profileWrapper.querySelectorAll('.profile-dropdown-item.danger').forEach((item) => {
        item.setAttribute('data-logout', 'true');
        item.innerHTML = '<i class="fa-solid fa-right-from-bracket" aria-hidden="true"></i> Đăng xuất';
      });
    }

    if (markAllReadBtn) {
      markAllReadBtn.addEventListener('click', () => {
        document.querySelectorAll('.notification-item.unread').forEach((item) => item.classList.remove('unread'));
        document.querySelectorAll('.notification-badge').forEach((b) => {
          b.style.display = 'none';
        });
        showToast('Đã đánh dấu tất cả thông báo là đã đọc.', 'info');
      });
    }

    document.addEventListener('click', (e) => {
      if (notifWrapper && !notifWrapper.contains(e.target)) notifWrapper.classList.remove('open');
      if (profileWrapper && !profileWrapper.contains(e.target)) profileWrapper.classList.remove('open');
    });
  }

  function initHeaderGlobalSearch() {
    const searchWrap = document.getElementById('headerSearch');
    const input = searchWrap?.querySelector('.header-search-input');
    if (!input) return;

    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        if (window.openCommandPalette) window.openCommandPalette(input.value);
      }
    });

    // Add quick palette trigger button if search wrap exists
    if (!searchWrap.querySelector('.js-open-palette-icon')) {
      const icon = searchWrap.querySelector('.header-search-icon');
      if (icon) {
        icon.style.cursor = 'pointer';
        icon.classList.add('js-open-palette');
        icon.title = 'Mở tìm kiếm toàn cục & Trợ lý AI (Ctrl + K)';
      }
    }
  }

  /* ==========================================================================
   * 4. Dashboard Overview Widgets (dashboard.html)
   * ========================================================================== */

  function renderMascotWidget() {
    const container = document.getElementById('mascotWidgetBody');
    if (!container) return;
    const g = getGamification();
    const stage = getMascotStage(g.xp);

    container.innerHTML = `
      <div class="mascot-stage">
        <div class="mascot-avatar-box">
          ${stage.fallbackEmoji ? `<span>${stage.fallbackEmoji}</span>` : `<i class="fa-solid ${stage.icon}"></i>`}
        </div>
        <div class="flex-1">
          <div class="flex items-center justify-between gap-2 mb-1">
            <strong style="font-family:var(--font-heading);font-size:0.98rem;">${escapeHtml(stage.name)}</strong>
            <span class="badge badge-lavender">Lv.${stage.level}</span>
          </div>
          <p class="text-xs text-muted mb-2">${escapeHtml(stage.mood)}</p>
          <div class="progress progress-sm">
            <div class="progress-bar" style="width:${stage.progress}%;"></div>
          </div>
          <div class="flex justify-between text-xs text-light mt-1">
            <span>${stage.progress}/100 XP lên cấp</span>
            <span><i class="fa-solid fa-fire text-accent"></i> ${g.streakDays} ngày • ${g.pomodoroCount} phiên Pomodoro</span>
          </div>
        </div>
      </div>
    `;
  }

  function initDashboardOverview() {
    const isDashboard = getCurrentPageFile() === 'dashboard.html';
    if (!isDashboard) return;

    const user = getUser() || { fullName: 'Kerry Nguyen', university: 'Đại học Lạc Hồng' };
    const subtitle = document.getElementById('dashboardHeroSub');
    if (subtitle) {
      const tasks = Store.get(STORAGE_KEYS.TASKS, []).filter((t) => !t.completed).length;
      subtitle.textContent = `Hôm nay bạn có lịch học tại ${user.university} và ${tasks} bài tập đang theo dõi trong tuần.`;
    }

    renderNextClassAndAlarm();
    renderExamCountdown();
    initScratchpadWidget();
    renderScheduleWithAbsences();
    renderTasksWithCountdowns();
    renderFinanceOverviewWidget();
    renderMascotWidget();
    syncDashboardQuickStats();
  }

  function renderNextClassAndAlarm() {
    const banner = document.getElementById('nextClassBanner');
    const alarmEl = document.getElementById('tomorrowAlarmBanner');
    const schedule = Store.get(STORAGE_KEYS.SCHEDULE, []);
    if (schedule.length === 0) return;

    const now = new Date();
    const jsDay = now.getDay(); // 0=Sun, 1=Mon...
    const todayDay = jsDay === 0 ? 1 : jsDay;
    const tomorrowDay = todayDay >= 6 ? 1 : todayDay + 1;
    const dayLabels = { 1: 'Thứ Hai', 2: 'Thứ Ba', 3: 'Thứ Tư', 4: 'Thứ Năm', 5: 'Thứ Sáu', 6: 'Thứ Bảy' };

    const todayClasses = schedule
      .filter((s) => Number(s.day) === todayDay)
      .sort((a, b) => a.start.localeCompare(b.start));

    const nowMinutes = now.getHours() * 60 + now.getMinutes();
    let nextCls = todayClasses.find((c) => {
      const [h, m] = c.start.split(':').map(Number);
      return h * 60 + m > nowMinutes;
    });

    let isTomorrowFallback = false;
    if (!nextCls) {
      const tomorrowClasses = schedule
        .filter((s) => Number(s.day) === tomorrowDay)
        .sort((a, b) => a.start.localeCompare(b.start));
      nextCls = tomorrowClasses[0] || schedule[0];
      isTomorrowFallback = true;
    }

    if (banner && nextCls) {
      const [h, m] = nextCls.start.split(':').map(Number);
      const targetTime = new Date(now);
      if (isTomorrowFallback) targetTime.setDate(targetTime.getDate() + 1);
      targetTime.setHours(h, m, 0, 0);

      const updateCountdown = () => {
        const diffSec = Math.max(0, Math.floor((targetTime - new Date()) / 1000));
        const hrs = Math.floor(diffSec / 3600);
        const mins = Math.floor((diffSec % 3600) / 60);
        const secs = diffSec % 60;
        const cdEl = document.getElementById('nextClassCountdownText');
        if (cdEl) {
          cdEl.textContent = hrs > 0
            ? `Còn ${hrs} giờ ${String(mins).padStart(2, '0')} phút`
            : `Còn ${mins} phút ${String(secs).padStart(2, '0')} giây`;
        }
      };

      banner.innerHTML = `
        <div>
          <div class="text-xs font-semibold" style="opacity:0.9;">
            <i class="fa-solid fa-location-crosshairs"></i>
            ${isTomorrowFallback ? `Tiết tiếp theo (${dayLabels[nextCls.day] || 'Ngày mai'})` : 'Tiết tiếp theo hôm nay'}
          </div>
          <h2 style="color:#FFFFFF;font-size:1.22rem;margin:4px 0;">
            ${escapeHtml(nextCls.subject)} — Phòng ${escapeHtml(nextCls.room)}
          </h2>
          <div class="text-xs" style="opacity:0.92;">
            <i class="fa-regular fa-clock"></i> ${nextCls.start} - ${nextCls.end} • ${escapeHtml(nextCls.note)}
            &nbsp;|&nbsp; <a href="support.html#wifi-decoder" style="color:#FFD66E;text-decoration:underline;">Giải mã phòng & Pass Wifi</a>
          </div>
        </div>
        <div class="next-class-countdown">
          <i class="fa-solid fa-hourglass-half"></i>
          <span id="nextClassCountdownText">Đang tính...</span>
        </div>
      `;
      updateCountdown();
      setInterval(updateCountdown, 1000);
    }

    if (alarmEl) {
      const tomorrowClasses = schedule
        .filter((s) => Number(s.day) === tomorrowDay)
        .sort((a, b) => a.start.localeCompare(b.start));
      if (tomorrowClasses.length > 0) {
        const first = tomorrowClasses[0];
        const [fh, fm] = first.start.split(':').map(Number);
        const totalMin = Math.max(0, fh * 60 + fm - 45);
        const ah = String(Math.floor(totalMin / 60)).padStart(2, '0');
        const am = String(totalMin % 60).padStart(2, '0');
        alarmEl.innerHTML = `
          <i class="fa-solid fa-bell text-accent" style="font-size:1.15rem;"></i>
          <div>
            <strong>Gợi ý báo thức ngày mai (${dayLabels[tomorrowDay]}):</strong>
            Mai có tiết đầu lúc <strong>${first.start}</strong> (${escapeHtml(first.subject)} – Phòng ${escapeHtml(first.room)}), nhớ đặt báo thức lúc <strong>${ah}:${am}</strong> nhé!
          </div>
        `;
      } else {
        alarmEl.innerHTML = `
          <i class="fa-solid fa-mug-hot text-secondary" style="font-size:1.15rem;"></i>
          <div><strong>Gợi ý ngày mai (${dayLabels[tomorrowDay]}):</strong> Mai bạn được nghỉ buổi sáng — tranh thủ ôn bài hoặc nghỉ ngơi nhé!</div>
        `;
      }
    }
  }

  function renderExamCountdown() {
    const listEl = document.getElementById('examCountdownList');
    if (!listEl) return;
    const exams = Store.get(STORAGE_KEYS.EXAMS, []);
    const now = new Date();

    listEl.innerHTML = exams
      .map((ex) => {
        const target = new Date(`${ex.date}T08:00:00`);
        const daysLeft = Math.max(0, Math.ceil((target - now) / (1000 * 3600 * 24)));
        const badgeClass = daysLeft <= 7 ? 'is-critical' : daysLeft <= 14 ? 'is-soon' : 'is-safe';
        return `
          <div class="mini-list-item">
            <div class="mini-list-left">
              <span class="mini-list-icon bg-lavender-soft text-lavender"><i class="fa-solid fa-file-pen"></i></span>
              <div class="mini-list-info">
                <div class="mini-list-title">${escapeHtml(ex.subject)}</div>
                <div class="mini-list-sub">${ex.date} • Phòng ${escapeHtml(ex.room)} • ${escapeHtml(ex.format)}</div>
              </div>
            </div>
            <span class="deadline-badge ${badgeClass}">Còn ${daysLeft} ngày</span>
          </div>
        `;
      })
      .join('');
  }

  function initScratchpadWidget() {
    const textarea = document.getElementById('quickScratchpad');
    const status = document.getElementById('scratchpadStatus');
    if (!textarea) return;
    textarea.value = Store.get(STORAGE_KEYS.SCRATCHPAD, '');
    textarea.addEventListener('input', () => {
      Store.set(STORAGE_KEYS.SCRATCHPAD, textarea.value);
      if (status) status.textContent = `Đã tự lưu lúc ${new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}`;
    });
  }

  function renderScheduleWithAbsences() {
    const container = document.getElementById('dashboardScheduleTimeline');
    if (!container) return;

    const schedule = Store.get(STORAGE_KEYS.SCHEDULE, []);
    const todayClasses = schedule.filter((s) => Number(s.day) === 1); // Show sample full-day Monday or today's classes
    const displayList = todayClasses.length > 0 ? todayClasses : schedule.slice(0, 3);

    const renderList = () => {
      const currentSchedule = Store.get(STORAGE_KEYS.SCHEDULE, []);
      const items = currentSchedule.filter((s) => displayList.some((d) => d.id === s.id));
      container.innerHTML = items
        .map((cls) => {
          const maxAllowed = Math.max(1, Math.floor((cls.totalSessions || 15) * 0.2));
          const absent = cls.absent || 0;
          const isDanger = absent >= maxAllowed;
          const isWarn = !isDanger && absent >= maxAllowed - 1;
          const statusColor = isDanger ? 'var(--danger)' : isWarn ? '#D97706' : 'var(--secondary)';
          const statusLabel = isDanger
            ? `Nguy cơ cấm thi (${absent}/${maxAllowed} buổi)`
            : `Đã nghỉ ${absent}/${maxAllowed} buổi cho phép`;

          return `
            <article class="timeline-item ${cls.color || ''}">
              <span class="timeline-marker" aria-hidden="true"></span>
              <div class="timeline-card" style="${isDanger ? 'border-color: var(--danger); background: var(--danger-soft);' : isWarn ? 'border-color: #F59E0B;' : ''}">
                <div class="flex items-center justify-between flex-wrap gap-2">
                  <div class="timeline-time">${cls.start} - ${cls.end}</div>
                  <div class="flex items-center gap-2">
                    <span class="text-xs font-bold" style="color:${statusColor};">${statusLabel}</span>
                    <button type="button" class="btn btn-outline-neutral btn-sm js-add-absence" data-id="${cls.id}" title="Đánh dấu nghỉ 1 buổi" style="padding:3px 9px;font-size:0.74rem;">
                      -1 buổi nghỉ
                    </button>
                    ${absent > 0 ? `<button type="button" class="btn btn-ghost btn-sm js-sub-absence" data-id="${cls.id}" title="Hoàn tác 1 buổi nghỉ" style="padding:3px 7px;font-size:0.74rem;">+1</button>` : ''}
                  </div>
                </div>
                <h3 class="timeline-title">${escapeHtml(cls.subject)}</h3>
                <div class="timeline-location">
                  <i class="fa-solid fa-location-dot" aria-hidden="true"></i> Phòng ${escapeHtml(cls.room)} • ${escapeHtml(cls.note)}
                </div>
              </div>
            </article>
          `;
        })
        .join('');
    };

    container.addEventListener('click', (e) => {
      const addBtn = e.target.closest('.js-add-absence');
      const subBtn = e.target.closest('.js-sub-absence');
      if (!addBtn && !subBtn) return;

      const id = (addBtn || subBtn).dataset.id;
      const list = Store.get(STORAGE_KEYS.SCHEDULE, []);
      const target = list.find((s) => s.id === id);
      if (!target) return;

      if (addBtn) {
        target.absent = (target.absent || 0) + 1;
        const maxAllowed = Math.max(1, Math.floor((target.totalSessions || 15) * 0.2));
        if (target.absent >= maxAllowed) {
          showToast(`Cảnh báo: Môn ${target.subject} đã chạm ngưỡng ${target.absent}/${maxAllowed} buổi nghỉ (20%)!`, 'warning');
        } else {
          showToast(`Đã ghi nhận nghỉ 1 buổi môn ${target.subject}.`, 'info');
        }
      } else if (subBtn && target.absent > 0) {
        target.absent -= 1;
      }

      Store.set(STORAGE_KEYS.SCHEDULE, list);
      renderList();
    });

    renderList();
  }

  function renderTasksWithCountdowns() {
    const listEl = document.getElementById('dashboardTaskList');
    const summaryEl = document.getElementById('dashboardTaskSummary');
    const addForm = document.getElementById('quickAddTaskForm');
    if (!listEl) return;

    const getUrgency = (dueIso, completed) => {
      if (completed) return { cls: 'is-safe', text: 'Đã nộp' };
      const diffMs = new Date(dueIso).getTime() - Date.now();
      if (diffMs <= 0) return { cls: 'is-critical', text: 'Đã quá hạn!' };
      const hours = diffMs / (1000 * 3600);
      if (hours < 3) {
        const mins = Math.floor((diffMs % (1000 * 3600)) / 60000);
        return { cls: 'is-critical', text: `Còn ${Math.floor(hours)}h ${mins}p` };
      }
      if (hours < 24) {
        return { cls: 'is-soon', text: `Còn ${Math.ceil(hours)} giờ` };
      }
      const days = Math.ceil(hours / 24);
      return { cls: 'is-safe', text: `Còn ${days} ngày` };
    };

    const drawTasks = () => {
      const tasks = Store.get(STORAGE_KEYS.TASKS, []);
      const doneCount = tasks.filter((t) => t.completed).length;
      if (summaryEl) summaryEl.textContent = `Đã hoàn thành ${doneCount}/${tasks.length} bài tập`;

      if (tasks.length === 0) {
        listEl.innerHTML = CM.createEmptyStateHTML('Chưa có bài tập nào', 'Thêm nhiệm vụ mới để đếm ngược deadline tự động.');
        return;
      }

      listEl.innerHTML = tasks
        .map((t) => {
          const urg = getUrgency(t.dueAt, t.completed);
          return `
            <li class="task-item ${t.completed ? 'is-completed' : ''}">
              <label class="task-checkbox-label">
                <input type="checkbox" class="task-checkbox js-toggle-task" data-id="${t.id}" ${t.completed ? 'checked' : ''}>
                <span class="sr-only">Đánh dấu ${escapeHtml(t.title)}</span>
              </label>
              <div class="task-content">
                <div class="task-title">${escapeHtml(t.title)}</div>
                <div class="task-meta">
                  <span><i class="fa-solid fa-book-open"></i> ${escapeHtml(t.subject)}</span>
                  <span class="deadline-badge ${urg.cls}">
                    <i class="fa-regular fa-clock"></i> ${urg.text}
                  </span>
                </div>
              </div>
              <button type="button" class="table-action-btn js-delete-task" data-id="${t.id}" title="Xóa bài tập" aria-label="Xóa bài tập">
                <i class="fa-solid fa-trash-can"></i>
              </button>
            </li>
          `;
        })
        .join('');
    };

    listEl.addEventListener('change', (e) => {
      const cb = e.target.closest('.js-toggle-task');
      if (!cb) return;
      const tasks = Store.get(STORAGE_KEYS.TASKS, []);
      const item = tasks.find((t) => t.id === cb.dataset.id);
      if (item) {
        item.completed = cb.checked;
        Store.set(STORAGE_KEYS.TASKS, tasks);
        if (cb.checked) awardXP(15, 'Hoàn thành bài tập');
        drawTasks();
        syncDashboardQuickStats();
      }
    });

    listEl.addEventListener('click', (e) => {
      const del = e.target.closest('.js-delete-task');
      if (!del) return;
      const tasks = Store.get(STORAGE_KEYS.TASKS, []).filter((t) => t.id !== del.dataset.id);
      Store.set(STORAGE_KEYS.TASKS, tasks);
      drawTasks();
      syncDashboardQuickStats();
      showToast('Đã xóa bài tập khỏi danh sách.', 'info');
    });

    if (addForm) {
      addForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const titleInput = document.getElementById('newTaskTitle');
        const subjectInput = document.getElementById('newTaskSubject');
        const hoursInput = document.getElementById('newTaskHours');
        const title = titleInput?.value.trim();
        if (!title) return;

        const hours = parseFloat(hoursInput?.value || '24');
        const tasks = Store.get(STORAGE_KEYS.TASKS, []);
        tasks.unshift({
          id: `t_${Date.now()}`,
          title,
          subject: subjectInput?.value.trim() || 'Chung',
          dueAt: new Date(Date.now() + hours * 3600 * 1000).toISOString(),
          priority: hours <= 24 ? 'high' : 'medium',
          completed: false,
        });
        Store.set(STORAGE_KEYS.TASKS, tasks);
        addForm.reset();
        drawTasks();
        syncDashboardQuickStats();
        showToast('Đã thêm bài tập mới với bộ đếm ngược thời gian thực!', 'success');
      });
    }

    drawTasks();
    setInterval(drawTasks, 60000);
  }

  /* ==========================================================================
   * 5. 5-Second Chat-Style Expense Parser & Finance Widget (Shared Helper)
   * ========================================================================== */

  function parseChatExpense(text) {
    const raw = text.trim();
    if (!raw) return null;

    // Extract amount like 30k, 1.5tr, 250000, 150.000
    const match = raw.match(/(\d+(?:[.,]\d+)?)\s*(k|nghin|nghìn|tr|trieu|triệu|m|d|đ)?\b/i);
    if (!match) return null;

    let num = parseFloat(match[1].replace(',', '.'));
    const unit = (match[2] || '').toLowerCase();
    if (unit === 'k' || unit === 'nghin' || unit === 'nghìn') num *= 1000;
    else if (unit === 'tr' || unit === 'trieu' || unit === 'triệu' || unit === 'm') num *= 1000000;
    else if (num < 1000 && !unit) num *= 1000; // shorthand e.g. "cơm 30" -> 30,000

    const desc = raw.replace(match[0], '').trim() || raw;
    const lower = desc.toLowerCase();

    let category = 'Khác';
    if (/cơm|bún|phở|trà|cà phê|cafe|ăn|bánh|uống|nước/.test(lower)) category = 'Ăn uống';
    else if (/trọ|điện|nước sinh hoạt|wifi|nhà|phòng/.test(lower)) category = 'Nhà trọ';
    else if (/in|sách|giáo trình|học|vở|bút|photo|đề cương/.test(lower)) category = 'Học tập';
    else if (/xăng|xe|grab|bus|vé|gửi xe/.test(lower)) category = 'Đi lại';

    return {
      id: `f_${Date.now()}`,
      desc: desc.charAt(0).toUpperCase() + desc.slice(1),
      amount: Math.round(num),
      category,
      type: 'expense',
      date: new Date().toISOString().slice(0, 10),
    };
  }

  function renderFinanceOverviewWidget() {
    const donut = document.getElementById('dashboardFinanceDonut');
    const legend = document.getElementById('dashboardFinanceLegend');
    const totalValEl = document.getElementById('dashboardFinanceTotalVal');
    const progressFill = document.getElementById('dashboardFinanceProgress');
    const progressLabel = document.getElementById('dashboardFinanceProgressText');
    const budgetWarn = document.getElementById('dashboardBurnoutWarning');
    const chatForm = document.getElementById('quickChatExpenseForm');
    if (!donut && !chatForm) return;

    const updateView = () => {
      const txs = Store.get(STORAGE_KEYS.FINANCE, []);
      const budgets = Store.get(STORAGE_KEYS.BUDGETS, { monthlyLimit: 3000000 });
      const expenses = txs.filter((t) => t.type === 'expense');
      const totalSpent = expenses.reduce((s, t) => s + Number(t.amount || 0), 0);
      const limit = budgets.monthlyLimit || 3000000;

      const cats = {
        'Nhà trọ': 0,
        'Ăn uống': 0,
        'Học tập': 0,
        'Đi lại': 0,
        'Khác': 0,
      };
      expenses.forEach((e) => {
        if (cats[e.category] !== undefined) cats[e.category] += Number(e.amount || 0);
        else cats['Khác'] += Number(e.amount || 0);
      });

      const pct = (v) => (totalSpent > 0 ? Math.round((v / totalSpent) * 100) : 0);
      const p1 = pct(cats['Nhà trọ']);
      const p2 = p1 + pct(cats['Ăn uống']);
      const p3 = p2 + pct(cats['Đi lại']);
      const p4 = p3 + pct(cats['Học tập']);

      if (donut) {
        donut.style.background = `conic-gradient(
          var(--primary) 0% ${p1}%,
          var(--secondary) ${p1}% ${p2}%,
          var(--accent) ${p2}% ${p3}%,
          var(--lavender) ${p3}% ${p4}%,
          var(--highlight) ${p4}% 100%
        )`;
      }
      if (totalValEl) totalValEl.textContent = formatVND(totalSpent);

      const usedPct = Math.min(100, Math.round((totalSpent / limit) * 100));
      if (progressFill) progressFill.style.width = `${usedPct}%`;
      if (progressLabel) progressLabel.textContent = `${formatVND(totalSpent)} / ${formatVND(limit)}`;

      if (legend) {
        const rows = [
          { name: 'Nhà trọ', color: 'var(--primary)', val: cats['Nhà trọ'] },
          { name: 'Ăn uống', color: 'var(--secondary)', val: cats['Ăn uống'] },
          { name: 'Đi lại', color: 'var(--accent)', val: cats['Đi lại'] },
          { name: 'Học tập & Khác', color: 'var(--lavender)', val: cats['Học tập'] + cats['Khác'] },
        ];
        legend.innerHTML = rows
          .map((r) => `
            <li class="finance-legend-item">
              <span class="finance-legend-left">
                <span class="finance-legend-dot" style="background-color:${r.color};"></span>
                <span>${r.name}</span>
              </span>
              <span class="finance-legend-right">
                <span class="finance-legend-amount">${formatVND(r.val)}</span>
                <span class="finance-legend-pct">${pct(r.val)}%</span>
              </span>
            </li>
          `)
          .join('');
      }

      if (budgetWarn) {
        const remaining = Math.max(0, limit - totalSpent);
        const today = new Date();
        const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
        const daysLeft = Math.max(1, daysInMonth - today.getDate() + 1);
        const dailyCap = Math.round(remaining / daysLeft);
        if (usedPct >= 80) {
          budgetWarn.innerHTML = `<i class="fa-solid fa-triangle-exclamation text-accent"></i> <span><strong>Cảnh báo cháy túi:</strong> Đã dùng ${usedPct}% ngân sách! Hạn mức an toàn còn lại: <strong>${formatVND(dailyCap)}/ngày</strong> (${daysLeft} ngày cuối tháng).</span>`;
          budgetWarn.className = 'alert alert-warning mt-3';
        } else {
          budgetWarn.innerHTML = `<i class="fa-solid fa-shield-check text-secondary"></i> <span>Nhịp chi tiêu ổn định (${usedPct}%). Bạn có thể tiêu tối đa <strong>${formatVND(dailyCap)}/ngày</strong> trong ${daysLeft} ngày tới.</span>`;
          budgetWarn.className = 'alert alert-info mt-3';
        }
      }
      syncDashboardQuickStats();
    };

    if (chatForm) {
      chatForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const input = document.getElementById('quickChatExpenseInput');
        if (!input) return;
        const parsed = parseChatExpense(input.value);
        if (!parsed) {
          showToast('Hãy nhập dạng: "cơm trưa 30k" hoặc "in đề cương 15k"', 'warning');
          return;
        }
        const txs = Store.get(STORAGE_KEYS.FINANCE, []);
        txs.unshift(parsed);
        Store.set(STORAGE_KEYS.FINANCE, txs);
        input.value = '';
        updateView();
        showToast(`Đã ghi "${parsed.desc}" (${formatVND(parsed.amount)}) vào nhóm ${parsed.category}!`, 'success');
      });
    }

    updateView();
  }

  function syncDashboardQuickStats() {
    const gpaEl = document.getElementById('statGpaValue');
    const tasksEl = document.getElementById('statTasksValue');
    const balanceEl = document.getElementById('statBalanceValue');
    const { cumGpa } = computeCurrentGpaSummary();
    if (gpaEl) gpaEl.textContent = cumGpa.toFixed(2);

    const tasks = Store.get(STORAGE_KEYS.TASKS, []);
    if (tasksEl) tasksEl.textContent = String(tasks.filter((t) => !t.completed).length);

    const txs = Store.get(STORAGE_KEYS.FINANCE, []);
    const income = txs.filter((t) => t.type === 'income').reduce((s, t) => s + Number(t.amount || 0), 0);
    const expense = txs.filter((t) => t.type === 'expense').reduce((s, t) => s + Number(t.amount || 0), 0);
    if (balanceEl) balanceEl.textContent = formatVND(income - expense);
  }

  /* ==========================================================================
   * 5b. Smart Exam & Study Reminders (Nhắc nhở Ngày thi & Học tập)
   * ========================================================================== */

  function initStudyExamReminders() {
    const grid = document.getElementById('studyRemindersGrid');
    const form = document.getElementById('studyReminderForm');
    const countBadge = document.getElementById('studyReminderCountBadge');
    const dtInput = document.getElementById('remDateTimeInput');
    if (!grid) return;

    const KEY = STORAGE_KEYS.STUDY_REMINDERS || 'campusmate_study_reminders';
    const plusDaysISO = (days, hour = 8) => {
      const d = new Date(Date.now() + days * 86400000);
      d.setHours(hour, 0, 0, 0);
      return d.toISOString().slice(0, 16);
    };

    const DEFAULTS = [
      { id: 'rem1', title: 'Thi Cuối kỳ Cơ sở dữ liệu', type: 'exam', datetime: plusDaysISO(5, 7), note: 'Phòng B204 • Không dùng tài liệu', enabled: true },
      { id: 'rem2', title: 'Ôn tập nhóm Trí tuệ nhân tạo', type: 'study', datetime: plusDaysISO(2, 19), note: 'Google Meet • Giải đề A* & Logic', enabled: true },
      { id: 'rem3', title: 'Bảo vệ Đồ án Lập trình Web', type: 'project', datetime: plusDaysISO(9, 13), note: 'Phòng Lab 3 • Mang laptop + báo cáo', enabled: true },
    ];

    if (dtInput && !dtInput.value) dtInput.value = plusDaysISO(3, 8);

    const TYPE_META = {
      exam: { label: '📝 Ngày thi', badge: 'badge-accent' },
      study: { label: '📚 Học tập', badge: 'badge-secondary' },
      project: { label: '💻 Đồ án', badge: 'badge-lavender' },
    };

    const render = () => {
      const list = Store.get(KEY, DEFAULTS);
      if (countBadge) countBadge.textContent = `${list.filter((x) => x.enabled !== false).length} nhắc nhở bật`;
      if (!list.length) {
        grid.innerHTML = `<div style="grid-column:1/-1;">${CM.createEmptyStateHTML('Chưa có nhắc nhở lịch thi hoặc học tập', 'Thêm ngày thi hoặc buổi ôn tập để CampusMate tự động đếm ngược nhắc bạn!')}</div>`;
        return;
      }

      const now = Date.now();
      grid.innerHTML = list
        .sort((a, b) => new Date(a.datetime).getTime() - new Date(b.datetime).getTime())
        .map((r) => {
          const diffMs = new Date(r.datetime).getTime() - now;
          const totalHours = Math.max(0, Math.floor(diffMs / 3600000));
          const days = Math.floor(totalHours / 24);
          const hours = totalHours % 24;
          const countdownText = diffMs <= 0 ? 'Đã tới giờ!' : days > 0 ? `Còn ${days} ngày ${hours}g` : `Còn ${hours} giờ`;
          const urgencyCls = diffMs <= 24 * 3600000 ? 'is-critical' : diffMs <= 72 * 3600000 ? 'is-soon' : 'is-safe';
          const meta = TYPE_META[r.type] || TYPE_META.study;
          const isOn = r.enabled !== false;

          return `
            <article class="card flex flex-col gap-2" style="box-shadow:var(--shadow-xs);opacity:${isOn ? '1' : '0.6'};">
              <div class="flex items-center justify-between gap-2">
                <span class="badge ${meta.badge}" style="font-size:0.7rem;">${meta.label}</span>
                <span class="deadline-badge ${urgencyCls}">${countdownText}</span>
              </div>
              <div class="font-bold text-small">${escapeHtml(r.title)}</div>
              <div class="text-xs text-muted"><i class="fa-regular fa-clock"></i> ${new Date(r.datetime).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' })}</div>
              ${r.note ? `<div class="text-xs text-muted">📍 ${escapeHtml(r.note)}</div>` : ''}
              <div class="flex items-center justify-between gap-2 mt-auto pt-2" style="border-top:1px solid var(--border-light);">
                <button type="button" class="btn btn-soft btn-sm js-toggle-rem" data-id="${r.id}" style="padding:3px 9px;font-size:0.74rem;">
                  <i class="fa-solid ${isOn ? 'fa-bell text-primary' : 'fa-bell-slash'}"></i> ${isOn ? 'Đang nhắc' : 'Đã tắt'}
                </button>
                <button type="button" class="btn btn-ghost btn-sm js-del-rem" data-id="${r.id}" style="padding:3px 7px;"><i class="fa-solid fa-trash text-accent"></i></button>
              </div>
            </article>
          `;
        })
        .join('');
    };

    form?.addEventListener('submit', (e) => {
      e.preventDefault();
      const title = document.getElementById('remTitleInput')?.value.trim();
      const type = document.getElementById('remTypeSelect')?.value || 'exam';
      const datetime = dtInput?.value;
      const note = document.getElementById('remNoteInput')?.value.trim() || '';
      if (!title || !datetime) return;
      const list = Store.get(KEY, DEFAULTS);
      list.unshift({ id: `rem_${Date.now()}`, title, type, datetime, note, enabled: true });
      Store.set(KEY, list);
      form.reset();
      if (dtInput) dtInput.value = plusDaysISO(3, 8);
      render();
      showToast(`Đã thêm nhắc nhở "${title}"!`, 'success');
    });

    grid.addEventListener('click', (e) => {
      const tog = e.target.closest('.js-toggle-rem');
      if (tog) {
        const list = Store.get(KEY, DEFAULTS);
        const it = list.find((x) => x.id === tog.dataset.id);
        if (it) {
          it.enabled = it.enabled === false ? true : false;
          Store.set(KEY, list);
          render();
          showToast(it.enabled ? `Đã bật nhắc nhở "${it.title}".` : `Đã tắt nhắc nhở "${it.title}".`, 'info');
        }
        return;
      }
      const del = e.target.closest('.js-del-rem');
      if (del) {
        const list = Store.get(KEY, DEFAULTS).filter((x) => x.id !== del.dataset.id);
        Store.set(KEY, list);
        render();
      }
    });

    render();
    let remInterval = setInterval(render, 60000);
    window.addEventListener('campusmate:powersave', (e) => {
      if (e.detail?.active) {
        clearInterval(remInterval);
        remInterval = null;
      } else if (!remInterval) {
        render();
        remInterval = setInterval(render, 60000);
      }
    });
  }

  /* ==========================================================================
   * 6. Bootstrap Workspace
   * ========================================================================== */

  document.addEventListener('DOMContentLoaded', () => {
    renderUniformSidebar();
    initHeaderShell();
    initDashboardOverview();
    initStudyExamReminders();

    // Pause background Pomodoro when entering 30-min Power-Saver mode
    window.addEventListener('campusmate:powersave', (e) => {
      if (e.detail?.active && window.CampusMatePomodoro?.pause) {
        window.CampusMatePomodoro.pause();
      }
    });
  });

  window.CampusMateWorkspace = {
    awardXP,
    getGamification,
    renderMascotWidget,
    parseChatExpense,
    updateSidebarBadges,
    computeCurrentGpaSummary,
  };
})();
