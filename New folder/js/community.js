/**
 * ============================================================================
 * CampusMate — Community & Inter-University Knowledge Hub (community.html)
 * ============================================================================
 * Powers:
 * - Persistent Forum with Likes, Replies, "Best Solution" & Karma points
 * - School-scoped Lost & Found forum (isolated by user's university)
 * - Multi-level Exam Bank (School -> Faculty -> Course -> Year -> Type) + PDF Preview
 * - "Săn tài liệu" Document Request Board
 * - Course & Lecturer Review Hub
 * - Study Buddy & Project Team Matching + Events & Clubs
 * ============================================================================
 */

'use strict';

(function () {
  const CM = window.CampusMate;
  if (!CM) return;

  const { STORAGE_KEYS, Store, getUser, getInitials, showToast, escapeHtml, createEmptyStateHTML } = CM;

  const EXAM_BANK_DATA = [
    {
      id: 'ex1',
      title: 'Bộ 5 Đề thi Cuối kỳ Cơ sở dữ liệu (2022–2026)',
      uni: 'Đại học Lạc Hồng',
      faculty: 'Công nghệ thông tin',
      courseCode: 'IT302',
      year: '2025-2026',
      type: 'Đề thi',
      verified: true,
      downloads: 985,
      previewText:
        'ĐỀ THI KẾT THÚC HỌC PHẦN: CƠ SỞ DỮ LIỆU (IT302)\nThời gian: 75 phút — Không sử dụng tài liệu\n\nCâu 1 (3.0đ): Cho lược đồ quan hệ SinhVien(MaSV, HoTen, MaLop), MonHoc(MaMH, TenMH, SoTC), KetQua(MaSV, MaMH, Diem).\n  a) Viết câu lệnh SQL tìm sinh viên có ĐTB >= 8.0.\n  b) Viết biểu thức Đại số quan hệ liệt kê sinh viên chưa rớt môn nào.\n\nCâu 2 (4.0đ): Xác định khóa và chuẩn hóa lược đồ về dạng chuẩn 3NF...\n\n[Đáp án chi tiết kèm lời giải chuẩn hóa có sẵn trong bản tải về]',
    },
    {
      id: 'ex2',
      title: 'Đề cương & Bài giải Cấu trúc dữ liệu & Giải thuật',
      uni: 'Đại học Bách khoa TP.HCM',
      faculty: 'Công nghệ thông tin',
      courseCode: 'CO2003',
      year: '2025-2026',
      type: 'Slide',
      verified: true,
      downloads: 1240,
      previewText:
        'TÓM TẮT CẤU TRÚC DỮ LIỆU & GIẢI THUẬT (CO2003)\nChương 3: Cây nhị phân tìm kiếm & Cây cân bằng AVL\n- Hệ số cân bằng BF = height(left) - height(right) ∈ {-1, 0, 1}\n- 4 phép xoay: LL, RR, LR, RL (Độ phức tạp O(log n))\n- Code minh họa C++ / JavaScript đầy đủ cho từng phép xoay.',
    },
    {
      id: 'ex3',
      title: 'Tiểu luận mẫu Kinh tế vĩ mô & Chính sách tiền tệ',
      uni: 'Đại học Kinh tế TP.HCM (UEH)',
      faculty: 'Kinh tế',
      courseCode: 'EC201',
      year: '2024-2025',
      type: 'Tiểu luận',
      verified: true,
      downloads: 642,
      previewText:
        'TIỂU LUẬN MÔN KINH TẾ VĨ MÔ\nĐề tài: Tác động của điều hành lãi suất đến kiểm soát lạm phát giai đoạn 2023–2025.\nMục lục:\n1. Cơ sở lý thuyết mô hình IS-LM & đường Phillips\n2. Số liệu thực nghiệm từ Ngân hàng Nhà nước\n3. Hàm ý chính sách & Danh mục tài liệu tham khảo chuẩn APA.',
    },
    {
      id: 'ex4',
      title: 'Tổng hợp đề thi Trí tuệ nhân tạo (Heuristic & Logic)',
      uni: 'Đại học Lạc Hồng',
      faculty: 'Công nghệ thông tin',
      courseCode: 'IT404',
      year: '2025-2026',
      type: 'Đề thi',
      verified: true,
      downloads: 518,
      previewText:
        'ĐỀ THI MÔN TRÍ TUỆ NHÂN TẠO (IT404)\nCâu 1: Áp dụng thuật toán tìm kiếm A* tìm đường đi ngắn nhất từ S đến G trên đồ thị có trọng số.\nCâu 2: Chứng minh mệnh đề bằng phương pháp phân giải Robinson.\nCâu 3: Tính entropy & Information Gain cho cây quyết định ID3.',
    },
  ];

  const STUDY_BUDDIES = [
    { name: 'Thảo Vy', uni: 'ĐH Lạc Hồng', goal: 'Luyện IELTS 7.0', free: 'Tối Thứ 2-4-6', mode: 'Thư viện CS1 / Online' },
    { name: 'Quốc Bảo', uni: 'ĐH Bách khoa TP.HCM', goal: 'Giải thuật toán LeetCode', free: 'Chiều Thứ 3-5-7', mode: 'Google Meet' },
    { name: 'Minh Thư', uni: 'ĐH Kinh tế TP.HCM (UEH)', goal: 'Nghiên cứu khoa học SPSS', free: 'Sáng Thứ 7', mode: 'Thư viện / Zoom' },
    { name: 'Hoàng Phúc', uni: 'ĐH Lạc Hồng', goal: 'Làm đồ án Web PHP/JS', free: 'Chiều Thứ 2-4', mode: 'Lab Tin học' },
  ];

  const PROJECT_TEAMS = [
    { id: 'pt1', title: 'Đồ án Web Quản lý Nhà trọ (Laravel + Vue)', have: 'Đã có Backend & Database', need: 'Cần 1 bạn thiết kế Slide & Thuyết trình', members: '2/3 SV', uni: 'ĐH Lạc Hồng' },
    { id: 'pt2', title: 'Đề tài NCKH Hành vi tiêu dùng xanh Gen Z', have: 'Đã có 2 bạn chạy SPSS & viết tổng quan', need: 'Cần 1 bạn thiết kế bảng hỏi & phân tích định tính', members: '2/3 SV', uni: 'Liên trường' },
  ];

  /* ==========================================================================
   * 1. Subtabs & Search
   * ========================================================================== */

  function initCommunityTabs() {
    const btns = document.querySelectorAll('.community-tabs .tab-btn');
    const panels = document.querySelectorAll('.community-tabs .tab-panel');
    const activate = (id) => {
      btns.forEach((b) => {
        const match = b.dataset.tab === id;
        b.classList.toggle('active', match);
        b.setAttribute('aria-selected', String(match));
      });
      panels.forEach((p) => p.classList.toggle('active', p.id === id));
    };

    btns.forEach((b) => b.addEventListener('click', () => activate(b.dataset.tab)));
    document.querySelectorAll('[data-switch-tab]').forEach((l) => {
      l.addEventListener('click', (e) => {
        e.preventDefault();
        activate(l.dataset.switchTab);
      });
    });

    const hash = window.location.hash.replace('#', '');
    if (hash === 'lecturer-forum') {
      activate('forum');
    } else if (hash && document.getElementById(hash)) {
      activate(hash);
    }
  }

  function addKarmaPoints(pts, reason) {
    const g = window.CampusMateWorkspace?.getGamification() || Store.get(STORAGE_KEYS.GAMIFICATION, { xp: 340, streakDays: 12, pomodoroCount: 9, karma: 125 });
    g.karma = (g.karma || 0) + pts;
    g.xp = (g.xp || 0) + pts;
    Store.set(STORAGE_KEYS.GAMIFICATION, g);
    window.CampusMateWorkspace?.updateSidebarBadges();
    const karmaBadge = document.getElementById('communityKarmaDisplay');
    if (karmaBadge) karmaBadge.textContent = `${g.karma} Karma`;
    if (reason) showToast(`+${pts} Karma (${reason})!`, 'success');
  }

  /* ==========================================================================
   * 2. Persistent 3-Zone Forum (Student / Lecturer & Staff / Shared) + Karma
   * ========================================================================== */

  function ensureThreeZonePosts() {
    let posts = Store.get(STORAGE_KEYS.FORUM_POSTS, []);
    let changed = false;

    posts.forEach((p) => {
      if (!p.zone) {
        p.zone = 'student';
        changed = true;
      }
    });

    const hasLecturer = posts.some((p) => p.zone === 'lecturer');
    if (!hasLecturer) {
      posts.push(
        {
          id: 'p_lec_1',
          zone: 'lecturer',
          author: 'TS. Nguyễn Minh Quân',
          authorRole: 'Lecturer',
          initials: 'MQ',
          avatarClass: 'avatar-blue',
          university: 'Đại học Lạc Hồng',
          category: 'Chuyên môn & Giảng dạy',
          content: 'Kính gửi Quý Thầy/Cô Khoa CNTT: Bộ môn đã cập nhật Rubric chấm điểm Đồ án Lập trình Web HK2 (2025-2026) bổ sung tiêu chí bảo mật XSS và Responsive. Thầy/Cô xem góp ý trước cuộc họp Thứ 5 nhé.',
          time: '1 giờ trước',
          likes: 11,
          liked: false,
          karma: 420,
          replies: [
            { author: 'ThS. Lê Thị Hồng Nhung', authorRole: 'Lecturer', text: 'Rất hợp lý ạ! Em đề xuất thêm 10% điểm thưởng cho nhóm triển khai PWA hoặc Dark Mode chuẩn.', helpful: true },
          ],
        },
        {
          id: 'p_lec_2',
          zone: 'lecturer',
          author: 'ThS. Trần Quốc Huy (Phòng Đào tạo)',
          authorRole: 'Lecturer',
          initials: 'QH',
          avatarClass: 'avatar-lavender',
          university: 'Đại học Lạc Hồng',
          category: 'Thông báo & Trao đổi',
          content: 'Nhắc lịch nội bộ: Hạn chót chốt điểm quá trình các lớp học phần đợt 1 là 17:00 Thứ 6 tuần này. Quý Thầy/Cô có sinh viên cần xử lý đơn bảo lưu/vắng có phép vui lòng duyệt trên mục Duyệt đơn SV.',
          time: '3 giờ trước',
          likes: 8,
          liked: false,
          karma: 310,
          replies: [],
        }
      );
      changed = true;
    }

    const hasShared = posts.some((p) => p.zone === 'shared');
    if (!hasShared) {
      posts.push(
        {
          id: 'p_shared_1',
          zone: 'shared',
          author: 'TS. Nguyễn Minh Quân',
          authorRole: 'Lecturer',
          initials: 'MQ',
          avatarClass: 'avatar-blue',
          university: 'Đại học Lạc Hồng',
          category: 'Hỏi đáp môn học',
          content: '[Q&A Chung] Thầy mở topic giải đáp thắc mắc về chọn đề tài Khóa luận Tốt nghiệp & Nghiên cứu khoa học sinh viên HK2. Các bạn sinh viên có thể để lại ý tưởng bên dưới để thầy và các giảng viên bộ môn góp ý trực tiếp!',
          time: '45 phút trước',
          likes: 29,
          liked: false,
          karma: 420,
          replies: [
            { author: 'Kerry Nguyen', authorRole: 'Student', text: 'Thưa thầy, nhóm em dự định làm nền tảng hỗ trợ sinh viên đa trường (CampusMate). Không biết phạm vi có vừa sức khóa luận không ạ?', helpful: false },
            { author: 'TS. Nguyễn Minh Quân', authorRole: 'Lecturer', text: 'Ý tưởng rất thực tế! Em nên tập trung sâu vào phân quyền đa vai trò (SV/GV) và luồng quản lý học tập cốt lõi nhé.', helpful: true },
          ],
        },
        {
          id: 'p_shared_2',
          zone: 'shared',
          author: 'Nguyễn Minh Anh',
          authorRole: 'Student',
          initials: 'MA',
          avatarClass: 'avatar-mint',
          university: 'Đại học Lạc Hồng',
          category: 'Thông báo & Trao đổi',
          content: 'Em chào Quý Thầy/Cô và các bạn! Cho em hỏi lịch thi chuẩn đầu ra Tin học văn phòng MOS đợt tháng 5 đã mở đăng ký chưa ạ?',
          time: '2 giờ trước',
          likes: 15,
          liked: false,
          karma: 180,
          replies: [
            { author: 'ThS. Lê Thị Hồng Nhung', authorRole: 'Lecturer', text: 'Trung tâm Tin học mở cổng đăng ký từ thứ Hai tuần tới (18/05) tại phòng A102 nhé em!', helpful: true },
          ],
        }
      );
      changed = true;
    }

    if (changed) Store.set(STORAGE_KEYS.FORUM_POSTS, posts);
    return posts;
  }

  function initForum() {
    const listEl = document.getElementById('forumList');
    const countBadge = document.getElementById('forumCountBadge');
    const createModal = document.getElementById('createPostModal');
    const createForm = document.getElementById('createPostForm');
    const zoneBar = document.getElementById('forumZoneBar');
    const zoneBanner = document.getElementById('forumZoneBanner');
    const postZoneSelect = document.getElementById('postZone');
    const postZoneLecOpt = document.getElementById('postZoneLecturerOption');
    if (!listEl) return;

    const user = getUser() || { fullName: 'Kerry Nguyen', university: 'Đại học Lạc Hồng', role: 'Student' };
    const isLec = CM.isLecturer(user);

    // Hide lecturer-only option in create modal for Students
    if (postZoneLecOpt && !isLec) {
      postZoneLecOpt.hidden = true;
      postZoneLecOpt.disabled = true;
    }

    const karmaBadge = document.getElementById('communityKarmaDisplay');
    if (karmaBadge) {
      const g = window.CampusMateWorkspace?.getGamification() || { karma: 125 };
      karmaBadge.textContent = `${g.karma} Karma`;
    }

    let activeZone = window.location.hash === '#lecturer-forum' ? 'lecturer' : isLec ? 'shared' : 'student';

    const ZONE_META = {
      student: {
        icon: 'fa-user-graduate',
        alertClass: 'alert-info',
        title: 'Phân khu Sinh viên',
        desc: 'Không gian trao đổi bài tập, chia sẻ tài liệu, kinh nghiệm học tập và đời sống sinh viên.',
      },
      lecturer: {
        icon: 'fa-chalkboard-user',
        alertClass: 'alert-warning',
        title: 'Phân khu Nội bộ Giảng viên & Nhân viên trường',
        desc: 'Trao đổi chuyên môn, lịch họp hội đồng, rubric chấm điểm và công tác giảng dạy nội bộ.',
      },
      shared: {
        icon: 'fa-handshake',
        alertClass: 'alert-success',
        title: 'Phân khu Chung (Sinh viên & Giảng viên)',
        desc: 'Cầu nối trực tiếp giữa Giảng viên và Sinh viên: hỏi đáp học thuật, khóa luận và thông báo mở.',
      },
    };

    const syncZoneUI = () => {
      zoneBar?.querySelectorAll('.js-forum-zone').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.zone === activeZone);
      });
      const meta = ZONE_META[activeZone] || ZONE_META.student;
      if (zoneBanner) {
        zoneBanner.className = `alert ${meta.alertClass} mb-4`;
        zoneBanner.innerHTML = `<i class="fa-solid ${meta.icon}"></i><div><strong>${meta.title}:</strong> ${meta.desc}</div>`;
      }
      if (postZoneSelect) {
        if (activeZone === 'lecturer' && !isLec) {
          postZoneSelect.value = 'student';
        } else {
          postZoneSelect.value = activeZone;
        }
      }
    };

    const renderPosts = (filterText = '') => {
      const posts = ensureThreeZonePosts();
      const studentCount = posts.filter((p) => (p.zone || 'student') === 'student').length;
      const lecCount = posts.filter((p) => p.zone === 'lecturer').length;
      const sharedCount = posts.filter((p) => p.zone === 'shared').length;

      if (countBadge) countBadge.textContent = String(posts.length);
      const cStu = document.getElementById('zoneCountStudent');
      const cLec = document.getElementById('zoneCountLecturer');
      const cShr = document.getElementById('zoneCountShared');
      if (cStu) cStu.textContent = String(studentCount);
      if (cLec) cLec.textContent = isLec ? String(lecCount) : '🔒';
      if (cShr) cShr.textContent = String(sharedCount);

      syncZoneUI();

      // Access gate for Lecturer & Staff private zone
      if (activeZone === 'lecturer' && !isLec) {
        listEl.innerHTML = `
          <div class="widget-card" style="text-align:center;padding:32px 24px;">
            <div style="width:56px;height:56px;border-radius:16px;background:var(--primary-soft);color:var(--primary);display:inline-flex;align-items:center;justify-content:center;font-size:1.5rem;margin-bottom:14px;">
              <i class="fa-solid fa-lock"></i>
            </div>
            <h3 class="h4 mb-2">Khu vực nội bộ Giảng viên &amp; Nhân viên trường</h3>
            <p class="text-sm text-light mb-4" style="max-width:460px;margin-left:auto;margin-right:auto;">
              Tài khoản hiện tại của bạn đang ở phiên <strong>Sinh viên</strong>. Để thảo luận trực tiếp với Giảng viên, hãy chuyển sang phân khu <strong>Chung (SV &amp; Giảng viên)</strong> hoặc đăng nhập bằng tài khoản Giảng viên.
            </p>
            <div class="flex justify-center gap-3 flex-wrap">
              <button type="button" class="btn btn-secondary btn-sm" id="switchToSharedZoneBtn">
                <i class="fa-solid fa-handshake"></i> Sang Diễn đàn Chung
              </button>
              <a href="login.html" class="btn btn-outline-primary btn-sm">
                <i class="fa-solid fa-chalkboard-user"></i> Chuyển phiên Giảng viên
              </a>
            </div>
          </div>
        `;
        document.getElementById('switchToSharedZoneBtn')?.addEventListener('click', () => {
          activeZone = 'shared';
          renderPosts(document.getElementById('communitySearchInput')?.value || '');
        });
        return;
      }

      const zonePosts = posts.filter((p) => (p.zone || 'student') === activeZone);
      const q = filterText.trim().toLowerCase();
      const visible = q
        ? zonePosts.filter((p) => `${p.author} ${p.university} ${p.category} ${p.content}`.toLowerCase().includes(q))
        : zonePosts;

      if (visible.length === 0) {
        listEl.innerHTML = createEmptyStateHTML(
          'Chưa có bài viết phù hợp trong phân khu này',
          'Thử tìm từ khóa khác hoặc bấm "Tạo bài viết mới" để bắt đầu cuộc thảo luận.',
          'clearForumSearchBtn'
        );
        document.getElementById('clearForumSearchBtn')?.addEventListener('click', () => {
          const si = document.getElementById('communitySearchInput');
          if (si) si.value = '';
          renderPosts('');
        });
        return;
      }

      listEl.innerHTML = visible
        .map((p) => {
          const authorRoleBadge = p.authorRole === 'Lecturer'
            ? '<span class="badge badge-primary" style="font-size:0.68rem;"><i class="fa-solid fa-chalkboard-user"></i> Giảng viên</span>'
            : '';

          const repliesHtml = (p.replies || [])
            .map((r, rIdx) => `
              <div class="forum-reply-item" style="${r.helpful ? 'border-left:3px solid var(--secondary);background:var(--secondary-soft);' : ''}">
                <div class="flex items-center justify-between gap-2 flex-wrap">
                  <div>
                    <strong>${escapeHtml(r.author)}</strong>
                    ${r.authorRole === 'Lecturer' ? '<span class="badge badge-primary" style="font-size:0.65rem;margin-left:4px;">GV</span>' : ''}:
                    ${escapeHtml(r.text)}
                  </div>
                  ${
                    r.helpful
                      ? '<span class="badge badge-secondary"><i class="fa-solid fa-check-double"></i> Giải pháp hữu ích nhất</span>'
                      : `<button type="button" class="btn btn-ghost btn-sm js-mark-helpful" data-post="${p.id}" data-ridx="${rIdx}" style="padding:2px 8px;font-size:0.72rem;"><i class="fa-regular fa-thumbs-up"></i> Đánh dấu hữu ích</button>`
                  }
                </div>
              </div>
            `)
            .join('');

          return `
            <article class="forum-post" data-id="${p.id}">
              <div class="forum-post-header">
                <div class="forum-author-wrap">
                  <div class="avatar ${p.avatarClass || 'avatar-blue'}">${escapeHtml(p.initials || getInitials(p.author))}</div>
                  <div class="forum-author-meta">
                    <div class="forum-author-name">
                      ${escapeHtml(p.author)}
                      ${authorRoleBadge}
                      <span class="badge badge-neutral" style="font-size:0.68rem;">${p.karma || 50} Karma</span>
                    </div>
                    <div class="forum-author-sub">
                      <span class="forum-uni-tag"><i class="fa-solid fa-graduation-cap"></i> ${escapeHtml(p.university)}</span>
                      <span>•</span>
                      <span class="badge badge-secondary">${escapeHtml(p.category)}</span>
                    </div>
                  </div>
                </div>
                <span class="forum-time"><i class="fa-regular fa-clock"></i> ${escapeHtml(p.time)}</span>
              </div>
              <p class="forum-post-content">${escapeHtml(p.content)}</p>
              <div class="forum-post-footer">
                <div class="forum-stats">
                  <span class="forum-stat-item"><i class="fa-solid fa-heart text-accent"></i> <span class="like-count">${p.likes || 0}</span> lượt thích</span>
                  <span class="forum-stat-item"><i class="fa-regular fa-comment-dots text-primary"></i> <span class="reply-count">${(p.replies || []).length}</span> phản hồi</span>
                </div>
                <div class="forum-actions">
                  <button type="button" class="forum-action-btn btn-like ${p.liked ? 'is-liked' : ''}" data-id="${p.id}">
                    <i class="${p.liked ? 'fa-solid' : 'fa-regular'} fa-heart"></i> <span>Thích</span>
                  </button>
                  <button type="button" class="forum-action-btn btn-reply" data-id="${p.id}">
                    <i class="fa-regular fa-comment"></i> <span>Trả lời</span>
                  </button>
                </div>
              </div>
              <div class="forum-reply-box ${p.replies && p.replies.length ? 'open' : ''}">
                <div class="forum-reply-list">${repliesHtml}</div>
                <form class="forum-reply-form" data-id="${p.id}">
                  <input type="text" class="form-control" placeholder="Viết câu trả lời của bạn..." required>
                  <button type="submit" class="btn btn-secondary btn-sm">Gửi</button>
                </form>
              </div>
            </article>
          `;
        })
        .join('');
    };

    zoneBar?.addEventListener('click', (e) => {
      const btn = e.target.closest('.js-forum-zone');
      if (!btn) return;
      activeZone = btn.dataset.zone;
      renderPosts(document.getElementById('communitySearchInput')?.value || '');
    });

    listEl.addEventListener('click', (e) => {
      const likeBtn = e.target.closest('.btn-like');
      if (likeBtn) {
        const posts = Store.get(STORAGE_KEYS.FORUM_POSTS, []);
        const post = posts.find((x) => x.id === likeBtn.dataset.id);
        if (post) {
          post.liked = !post.liked;
          post.likes = Math.max(0, (post.likes || 0) + (post.liked ? 1 : -1));
          Store.set(STORAGE_KEYS.FORUM_POSTS, posts);
          renderPosts(document.getElementById('communitySearchInput')?.value || '');
        }
        return;
      }

      const replyBtn = e.target.closest('.btn-reply');
      if (replyBtn) {
        const box = replyBtn.closest('.forum-post')?.querySelector('.forum-reply-box');
        if (box) {
          box.classList.toggle('open');
          box.querySelector('input')?.focus();
        }
        return;
      }

      const helpfulBtn = e.target.closest('.js-mark-helpful');
      if (helpfulBtn) {
        const posts = Store.get(STORAGE_KEYS.FORUM_POSTS, []);
        const post = posts.find((x) => x.id === helpfulBtn.dataset.post);
        const rIdx = parseInt(helpfulBtn.dataset.ridx, 10);
        if (post && post.replies[rIdx]) {
          post.replies[rIdx].helpful = true;
          Store.set(STORAGE_KEYS.FORUM_POSTS, posts);
          addKarmaPoints(15, 'Đánh dấu Giải pháp hữu ích nhất');
          renderPosts(document.getElementById('communitySearchInput')?.value || '');
        }
      }
    });

    listEl.addEventListener('submit', (e) => {
      const form = e.target.closest('.forum-reply-form');
      if (!form) return;
      e.preventDefault();
      const input = form.querySelector('input');
      const text = input?.value.trim();
      if (!text) return;
      const posts = Store.get(STORAGE_KEYS.FORUM_POSTS, []);
      const post = posts.find((x) => x.id === form.dataset.id);
      if (post) {
        post.replies = post.replies || [];
        post.replies.push({ author: user.fullName, authorRole: isLec ? 'Lecturer' : 'Student', text, helpful: false });
        Store.set(STORAGE_KEYS.FORUM_POSTS, posts);
        addKarmaPoints(5, 'Đóng góp câu trả lời trên diễn đàn');
        renderPosts(document.getElementById('communitySearchInput')?.value || '');
      }
    });

    // Create post modal
    const openModal = () => {
      syncZoneUI();
      createModal?.classList.add('open');
    };
    const closeModal = () => createModal?.classList.remove('open');
    document.getElementById('openCreatePostBtn')?.addEventListener('click', openModal);
    document.getElementById('closeCreatePostModal')?.addEventListener('click', closeModal);
    document.getElementById('cancelCreatePostBtn')?.addEventListener('click', closeModal);
    createModal?.addEventListener('click', (e) => {
      if (e.target === createModal) closeModal();
    });

    createForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      let zone = postZoneSelect?.value || activeZone || 'student';
      if (zone === 'lecturer' && !isLec) zone = 'shared';
      const cat = document.getElementById('postCategory')?.value || 'Hỏi đáp môn học';
      const content = document.getElementById('postContent')?.value.trim();
      if (!content) return;

      const posts = Store.get(STORAGE_KEYS.FORUM_POSTS, []);
      posts.unshift({
        id: `p_${Date.now()}`,
        zone,
        author: user.fullName,
        authorRole: isLec ? 'Lecturer' : 'Student',
        initials: getInitials(user.fullName),
        avatarClass: isLec ? 'avatar-blue' : 'avatar-mint',
        university: user.university,
        category: cat,
        content,
        time: 'Vừa xong',
        likes: 0,
        liked: false,
        karma: (window.CampusMateWorkspace?.getGamification()?.karma || 125),
        replies: [],
      });
      Store.set(STORAGE_KEYS.FORUM_POSTS, posts);
      activeZone = zone;
      createForm.reset();
      closeModal();
      addKarmaPoints(10, 'Đăng bài chia sẻ cộng đồng');
      renderPosts('');
    });

    document.getElementById('communitySearchInput')?.addEventListener('input', (e) => renderPosts(e.target.value));
    renderPosts('');
  }

  /* ==========================================================================
   * 3. School-Scoped Lost & Found Forum (Chỉ sinh viên cùng trường)
   * ========================================================================== */

  function initLostAndFound() {
    const listEl = document.getElementById('lostFoundList');
    const form = document.getElementById('lostFoundForm');
    const typeFilter = document.getElementById('lostFoundFilter');
    const scopeLabel = document.getElementById('lostFoundSchoolScope');
    if (!listEl) return;

    const user = getUser() || { fullName: 'Kerry Nguyen', university: 'Đại học Lạc Hồng' };
    if (scopeLabel) scopeLabel.textContent = user.university;

    const render = () => {
      const allItems = Store.get(STORAGE_KEYS.LOST_FOUND, []);
      const filter = typeFilter?.value || 'all';
      // Strictly filter by student's university so outsiders cannot view campus items
      const scoped = allItems.filter((item) => item.university === user.university);
      const visible = filter === 'all' ? scoped : scoped.filter((i) => i.type === filter);

      if (visible.length === 0) {
        listEl.innerHTML = createEmptyStateHTML(
          `Chưa có tin thất lạc tại ${user.university}`,
          'Nếu bạn làm rơi đồ hoặc nhặt được đồ trong khuôn viên trường, hãy đăng tin ngay bên trên!',
          'resetLostFoundFilter'
        );
        document.getElementById('resetLostFoundFilter')?.addEventListener('click', () => {
          if (typeFilter) typeFilter.value = 'all';
          render();
        });
        return;
      }

      listEl.innerHTML = visible
        .map((it) => `
          <article class="card flex flex-col gap-3" style="box-shadow:var(--shadow-xs);${it.resolved ? 'opacity:0.72;' : ''}">
            <div class="flex items-center justify-between flex-wrap gap-2">
              <div class="flex items-center gap-2">
                <span class="badge ${it.type === 'found' ? 'badge-secondary' : 'badge-accent'}">
                  ${it.type === 'found' ? '🎁 Nhặt được' : '🔍 Tìm đồ mất'}
                </span>
                <span class="badge badge-primary"><i class="fa-solid fa-lock"></i> Nội bộ ${escapeHtml(it.university)}</span>
              </div>
              <span class="text-xs text-muted">${escapeHtml(it.time)}</span>
            </div>
            <h3 class="h6 m-0">${escapeHtml(it.title)}</h3>
            <p class="text-small text-muted m-0">${escapeHtml(it.description)}</p>
            <div class="flex items-center justify-between flex-wrap gap-2 pt-2" style="border-top:1px solid var(--border-light);">
              <span class="text-xs font-semibold">
                <i class="fa-solid fa-location-dot text-accent"></i> ${escapeHtml(it.area)} • Đăng bởi ${escapeHtml(it.author)}
                ${it.authorRole === 'Lecturer' ? '<span class="badge badge-primary" style="font-size:0.65rem;margin-left:4px;">Giảng viên</span>' : '<span class="badge badge-neutral" style="font-size:0.65rem;margin-left:4px;">Sinh viên</span>'}
              </span>
              ${
                it.resolved
                  ? '<span class="badge badge-neutral">✅ Đã trao trả / tìm thấy</span>'
                  : `<div class="flex gap-2">
                      <button type="button" class="btn btn-soft btn-sm js-claim-lf" data-id="${it.id}">Liên hệ nhận/trả</button>
                      <button type="button" class="btn btn-outline-neutral btn-sm js-resolve-lf" data-id="${it.id}">Đánh dấu đã xong</button>
                    </div>`
              }
            </div>
          </article>
        `)
        .join('');
    };

    listEl.addEventListener('click', (e) => {
      const claim = e.target.closest('.js-claim-lf');
      if (claim) {
        showToast('Đã mở kênh nhắn tin nội bộ xác minh MSSV để nhận/trả đồ an toàn!', 'info');
        return;
      }
      const resBtn = e.target.closest('.js-resolve-lf');
      if (resBtn) {
        const items = Store.get(STORAGE_KEYS.LOST_FOUND, []);
        const found = items.find((i) => i.id === resBtn.dataset.id);
        if (found) {
          found.resolved = true;
          Store.set(STORAGE_KEYS.LOST_FOUND, items);
          addKarmaPoints(20, 'Hỗ trợ tìm/trả đồ thất lạc trong trường');
          render();
        }
      }
    });

    form?.addEventListener('submit', (e) => {
      e.preventDefault();
      const type = document.getElementById('lfTypeSelect')?.value || 'lost';
      const title = document.getElementById('lfTitleInput')?.value.trim();
      const area = document.getElementById('lfAreaInput')?.value.trim() || 'Khuôn viên trường';
      const desc = document.getElementById('lfDescInput')?.value.trim();
      if (!title || !desc) return;

      const items = Store.get(STORAGE_KEYS.LOST_FOUND, []);
      items.unshift({
        id: `lf_${Date.now()}`,
        type,
        title,
        area,
        university: user.university,
        description: desc,
        author: user.fullName,
        authorRole: CM.isLecturer(user) ? 'Lecturer' : 'Student',
        time: 'Vừa xong',
        resolved: false,
      });
      Store.set(STORAGE_KEYS.LOST_FOUND, items);
      form.reset();
      showToast(`Đã đăng tin lên bảng Lost & Found nội bộ ${user.university}!`, 'success');
      render();
    });

    typeFilter?.addEventListener('change', render);
    render();
  }

  /* ==========================================================================
   * 4. Multi-level Exam Bank + PDF Preview + "Săn tài liệu"
   * ========================================================================== */

  function initMaterialsAndHunt() {
    const grid = document.getElementById('examBankGrid');
    const uniSel = document.getElementById('matUniFilter');
    const facSel = document.getElementById('matFacFilter');
    const typeSel = document.getElementById('matTypeFilter');
    const previewModal = document.getElementById('docPreviewModal');
    const previewTitle = document.getElementById('docPreviewTitle');
    const previewContent = document.getElementById('docPreviewContent');

    const renderBank = () => {
      if (!grid) return;
      const u = uniSel?.value || 'all';
      const f = facSel?.value || 'all';
      const t = typeSel?.value || 'all';

      const filtered = EXAM_BANK_DATA.filter((d) => {
        return (u === 'all' || d.uni === u) && (f === 'all' || d.faculty === f) && (t === 'all' || d.type === t);
      });

      if (filtered.length === 0) {
        grid.innerHTML = `<div style="grid-column:1/-1;">${createEmptyStateHTML('Không tìm thấy tài liệu theo bộ lọc', 'Thử chọn "Tất cả" hoặc đăng yêu cầu lên Bảng tin Săn tài liệu bên dưới!', 'resetMatFilters')}</div>`;
        document.getElementById('resetMatFilters')?.addEventListener('click', () => {
          if (uniSel) uniSel.value = 'all';
          if (facSel) facSel.value = 'all';
          if (typeSel) typeSel.value = 'all';
          renderBank();
        });
        return;
      }

      grid.innerHTML = filtered
        .map((d) => `
          <article class="card flex flex-col gap-3" style="box-shadow:var(--shadow-xs);">
            <div class="flex items-center justify-between gap-2">
              <span class="badge badge-primary">${escapeHtml(d.courseCode)} • ${escapeHtml(d.type)}</span>
              <span class="badge badge-secondary"><i class="fa-solid fa-circle-check"></i> Đã kiểm duyệt</span>
            </div>
            <h3 class="h6 m-0">${escapeHtml(d.title)}</h3>
            <div class="text-xs text-muted">${escapeHtml(d.uni)} → ${escapeHtml(d.faculty)} • ${escapeHtml(d.year)}</div>
            <div class="flex items-center justify-between gap-2 mt-auto pt-2" style="border-top:1px solid var(--border-light);">
              <button type="button" class="btn btn-soft btn-sm js-preview-doc" data-id="${d.id}"><i class="fa-regular fa-eye"></i> Xem trước PDF</button>
              <button type="button" class="btn btn-primary btn-sm js-dl-exam" data-title="${escapeHtml(d.title)}"><i class="fa-solid fa-download"></i> Tải (${d.downloads})</button>
            </div>
          </article>
        `)
        .join('');
    };

    grid?.addEventListener('click', (e) => {
      const prev = e.target.closest('.js-preview-doc');
      if (prev && previewModal) {
        const doc = EXAM_BANK_DATA.find((d) => d.id === prev.dataset.id);
        if (doc) {
          if (previewTitle) previewTitle.textContent = doc.title;
          if (previewContent) previewContent.textContent = doc.previewText;
          previewModal.classList.add('open');
        }
        return;
      }
      const dl = e.target.closest('.js-dl-exam');
      if (dl) showToast(`Đang tải tài liệu: ${dl.dataset.title}`, 'success');
    });

    document.getElementById('closeDocPreviewModal')?.addEventListener('click', () => previewModal?.classList.remove('open'));
    previewModal?.addEventListener('click', (e) => {
      if (e.target === previewModal) previewModal.classList.remove('open');
    });

    [uniSel, facSel, typeSel].forEach((el) => el?.addEventListener('change', renderBank));
    renderBank();

    // Săn tài liệu Request Board
    const reqList = document.getElementById('docRequestList');
    const reqForm = document.getElementById('docRequestForm');
    const user = getUser() || { fullName: 'Kerry Nguyen', university: 'Đại học Lạc Hồng' };

    const renderReqs = () => {
      if (!reqList) return;
      const reqs = Store.get(STORAGE_KEYS.DOC_REQUESTS, []);
      reqList.innerHTML = reqs
        .map((r) => `
          <div class="mini-list-item">
            <div class="mini-list-left">
              <span class="mini-list-icon bg-highlight-soft text-accent"><i class="fa-solid fa-bullhorn"></i></span>
              <div>
                <div class="mini-list-title">${escapeHtml(r.course)} — ${escapeHtml(r.university)}</div>
                <div class="mini-list-sub">${escapeHtml(r.note)} • Bởi ${escapeHtml(r.requester)}</div>
              </div>
            </div>
            ${
              r.fulfilled
                ? '<span class="badge badge-secondary">Đã có người hỗ trợ</span>'
                : `<button type="button" class="btn btn-secondary btn-sm js-fulfill-req" data-id="${r.id}">Gửi tài liệu (+20 Karma)</button>`
            }
          </div>
        `)
        .join('');
    };

    reqList?.addEventListener('click', (e) => {
      const btn = e.target.closest('.js-fulfill-req');
      if (!btn) return;
      const reqs = Store.get(STORAGE_KEYS.DOC_REQUESTS, []);
      const found = reqs.find((r) => r.id === btn.dataset.id);
      if (found) {
        found.fulfilled = true;
        Store.set(STORAGE_KEYS.DOC_REQUESTS, reqs);
        addKarmaPoints(20, 'Chia sẻ tài liệu hiếm cho bạn học');
        renderReqs();
      }
    });

    reqForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      const course = document.getElementById('reqCourseInput')?.value.trim();
      const note = document.getElementById('reqNoteInput')?.value.trim();
      if (!course || !note) return;
      const reqs = Store.get(STORAGE_KEYS.DOC_REQUESTS, []);
      reqs.unshift({ id: `dr_${Date.now()}`, course, university: user.university, note, requester: user.fullName, fulfilled: false });
      Store.set(STORAGE_KEYS.DOC_REQUESTS, reqs);
      reqForm.reset();
      showToast('Đã đăng tin Săn tài liệu! Sinh viên cùng trường sẽ nhận được thông báo.', 'success');
      renderReqs();
    });

    renderReqs();
  }

  /* ==========================================================================
   * 5. Course & Lecturer Reviews + Study Buddy & Project Teams
   * ========================================================================== */

  function initReviewsAndMatching() {
    const revList = document.getElementById('reviewsList');
    const revForm = document.getElementById('reviewForm');
    const user = getUser() || { fullName: 'Kerry Nguyen', university: 'Đại học Lạc Hồng' };

    const renderReviews = () => {
      if (!revList) return;
      const reviews = Store.get(STORAGE_KEYS.REVIEWS, []);
      revList.innerHTML = reviews
        .map((r) => `
          <article class="card flex flex-col gap-2" style="box-shadow:var(--shadow-xs);">
            <div class="flex items-center justify-between flex-wrap gap-2">
              <div>
                <h3 class="h6 m-0">${escapeHtml(r.course)} — ${escapeHtml(r.lecturer)}</h3>
                <div class="text-xs text-muted">${escapeHtml(r.university)} • Đóng góp bởi ${escapeHtml(r.author)}</div>
              </div>
              <span class="badge badge-highlight">Độ khó: ${'★'.repeat(r.difficulty)}${'☆'.repeat(5 - r.difficulty)}</span>
            </div>
            <div class="flex flex-wrap gap-2">
              <span class="badge badge-primary">Hình thức: ${escapeHtml(r.examFormat)}</span>
              <span class="badge badge-lavender">Điểm: ${escapeHtml(r.grading)}</span>
            </div>
            <p class="text-small text-muted m-0"><strong>Kinh nghiệm ôn thi:</strong> ${escapeHtml(r.tip)}</p>
          </article>
        `)
        .join('');
    };

    revForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      const course = document.getElementById('revCourseInput')?.value.trim();
      const lecturer = document.getElementById('revLecturerInput')?.value.trim();
      const format = document.getElementById('revFormatSelect')?.value || 'Trắc nghiệm';
      const diff = parseInt(document.getElementById('revDiffSelect')?.value || '3', 10);
      const tip = document.getElementById('revTipInput')?.value.trim();
      if (!course || !tip) return;

      const reviews = Store.get(STORAGE_KEYS.REVIEWS, []);
      reviews.unshift({
        id: `rv_${Date.now()}`,
        course,
        lecturer: lecturer || 'Giảng viên Bộ môn',
        university: user.university,
        difficulty: diff,
        examFormat: format,
        grading: '10% CC – 30% GK – 60% CK',
        tip,
        author: user.fullName,
      });
      Store.set(STORAGE_KEYS.REVIEWS, reviews);
      revForm.reset();
      addKarmaPoints(10, 'Review môn học văn minh');
      renderReviews();
    });
    renderReviews();

    // Study Buddy Matching
    const buddyGrid = document.getElementById('studyBuddyGrid');
    const buddyFilter = document.getElementById('buddyGoalFilter');
    const renderBuddies = () => {
      if (!buddyGrid) return;
      const g = buddyFilter?.value || 'all';
      const matched = g === 'all' ? STUDY_BUDDIES : STUDY_BUDDIES.filter((b) => b.goal.toLowerCase().includes(g));
      buddyGrid.innerHTML = matched
        .map((b) => `
          <div class="mini-list-item">
            <div class="mini-list-left">
              <span class="avatar avatar-sm">${getInitials(b.name)}</span>
              <div>
                <div class="mini-list-title">${escapeHtml(b.name)} (${escapeHtml(b.uni)})</div>
                <div class="mini-list-sub">🎯 ${escapeHtml(b.goal)} • 🕒 ${escapeHtml(b.free)} • ${escapeHtml(b.mode)}</div>
              </div>
            </div>
            <button type="button" class="btn btn-secondary btn-sm js-invite-buddy" data-name="${escapeHtml(b.name)}">Ghép học</button>
          </div>
        `)
        .join('');
    };
    buddyGrid?.addEventListener('click', (e) => {
      const btn = e.target.closest('.js-invite-buddy');
      if (btn) showToast(`Đã gửi lời mời ghép đôi học chung tới ${btn.dataset.name}!`, 'success');
    });
    buddyFilter?.addEventListener('change', renderBuddies);
    renderBuddies();

    // Project Teams
    const projGrid = document.getElementById('projectTeamGrid');
    if (projGrid) {
      projGrid.innerHTML = PROJECT_TEAMS.map((pt) => `
        <article class="card flex flex-col gap-2" style="box-shadow:var(--shadow-xs);">
          <div class="flex justify-between items-center">
            <span class="badge badge-lavender">${escapeHtml(pt.uni)}</span>
            <span class="badge badge-primary">${pt.members}</span>
          </div>
          <h4 class="h6 m-0">${escapeHtml(pt.title)}</h4>
          <p class="text-xs text-muted m-0">✅ ${escapeHtml(pt.have)}</p>
          <p class="text-xs font-semibold text-accent m-0">🔍 ${escapeHtml(pt.need)}</p>
          <button type="button" class="btn btn-soft btn-sm mt-2 js-join-project" data-title="${escapeHtml(pt.title)}">Ứng tuyển vào nhóm</button>
        </article>
      `).join('');
      projGrid.addEventListener('click', (e) => {
        const btn = e.target.closest('.js-join-project');
        if (btn) showToast(`Đã gửi hồ sơ kỹ năng tham gia "${btn.dataset.title}"!`, 'success');
      });
    }

    // Join groups / events / clubs / friends buttons
    document.querySelectorAll('.btn-join-group, .btn-register-event, .btn-follow-club, .btn-add-friend').forEach((btn) => {
      btn.addEventListener('click', () => {
        const active = btn.classList.toggle('is-active');
        showToast(active ? 'Đã xác nhận tham gia / kết nối!' : 'Đã cập nhật trạng thái.', 'success');
        if (active) btn.textContent = '✓ Đã xác nhận';
      });
    });
  }

  /* ==========================================================================
   * 2b. Messenger / Zalo-Style Class & Faculty Chat with Lecturer Permissions
   * ========================================================================== */

  function initClassFacultyChat() {
    const roomListEl = document.getElementById('classChatRoomList');
    const msgsEl = document.getElementById('classChatMessages');
    const titleEl = document.getElementById('activeChatRoomTitle');
    const metaEl = document.getElementById('activeChatRoomMeta');
    const permPanel = document.getElementById('chatPermPanel');
    const pinnedBar = document.getElementById('chatPinnedBar');
    const form = document.getElementById('classChatForm');
    const input = document.getElementById('classChatInput');
    const sendBtn = document.getElementById('classChatSendBtn');
    const attachBtn = document.getElementById('chatAttachLinkBtn');
    if (!roomListEl || !msgsEl) return;

    const user = getUser() || { fullName: 'Kerry Nguyen', role: 'Student', university: 'Đại học Lạc Hồng' };
    const isLec = CM.isLecturer(user);
    const KEY = STORAGE_KEYS.CLASS_CHAT_ROOMS || 'campusmate_class_chat_rooms';

    const DEFAULT_ROOMS = [
      {
        id: 'room_22ct111',
        name: 'Lớp 22CT111 — Lập trình Web',
        group: 'Lớp học phần',
        members: 42,
        admin: 'TS. Nguyễn Minh Quân',
        perms: { onlyLecturer: false, allowLinks: true, allowStudentPin: false, slowMode: false },
        pinned: '📌 Nhắc lớp: Nộp báo cáo Đồ án Web trước 23:59 Thứ 6 tại Lab 3.',
        messages: [
          { id: 'm1', author: 'TS. Nguyễn Minh Quân', role: 'Lecturer', text: 'Chào cả lớp 22CT111! Tuần này chúng ta kiểm tra tiến độ giao diện Responsive nhé.', time: '08:15' },
          { id: 'm2', author: 'Kerry Nguyen', role: 'Student', text: 'Dạ thưa thầy, nhóm em đã xong phần Dark Mode và Chatbot AI rồi ạ!', time: '08:18' },
        ],
      },
      {
        id: 'room_it_faculty',
        name: 'Khoa Công nghệ thông tin',
        group: 'Kênh Khoa',
        members: 320,
        admin: 'Ban Chủ nhiệm Khoa CNTT',
        perms: { onlyLecturer: false, allowLinks: true, allowStudentPin: false, slowMode: true },
        pinned: '📌 Đăng ký Hackathon Liên trường 2026 hạn chót 25/12.',
        messages: [
          { id: 'm3', author: 'ThS. Lê Thị Hồng Nhung', role: 'Lecturer', text: 'Các bạn sinh viên năm 3 chuẩn bị đăng ký thực tập doanh nghiệp xem danh sách ở mục Nghề nghiệp nhé.', time: '09:00' },
        ],
      },
      {
        id: 'room_22ct112',
        name: 'Lớp 22CT112 — Cơ sở dữ liệu',
        group: 'Lớp học phần',
        members: 38,
        admin: 'TS. Nguyễn Minh Quân',
        perms: { onlyLecturer: true, allowLinks: false, allowStudentPin: false, slowMode: false },
        pinned: '📌 Phòng đang bật chế độ Chỉ Giảng viên gửi thông báo ôn thi.',
        messages: [
          { id: 'm4', author: 'TS. Nguyễn Minh Quân', role: 'Lecturer', text: 'Thầy đã đăng bộ 5 đề thi mẫu Cơ sở dữ liệu ở mục Lưu trữ tài liệu. Các em vào làm bài thi thử nhé!', time: '10:30' },
        ],
      },
      {
        id: 'room_econ_faculty',
        name: 'Khoa Kinh tế & Quản trị',
        group: 'Kênh Khoa',
        members: 215,
        admin: 'ThS. Trần Quốc Huy',
        perms: { onlyLecturer: false, allowLinks: true, allowStudentPin: false, slowMode: false },
        pinned: '',
        messages: [
          { id: 'm5', author: 'ThS. Trần Quốc Huy', role: 'Lecturer', text: 'Workshop Power BI tuần này còn 15 suất cuối cùng cho sinh viên đăng ký sớm.', time: '11:05' },
        ],
      },
    ];

    let rooms = Store.get(KEY, null);
    if (!Array.isArray(rooms) || !rooms.length) {
      rooms = DEFAULT_ROOMS;
      Store.set(KEY, rooms);
    }

    let activeRoomId = rooms[0].id;
    let lastSentAt = 0;

    const getActiveRoom = () => rooms.find((r) => r.id === activeRoomId) || rooms[0];

    const renderRooms = () => {
      roomListEl.innerHTML = `
        <div class="text-xs font-bold text-muted px-2 py-1">PHÒNG CHAT LỚP &amp; KHOA</div>
        ${rooms
          .map((r) => `
            <button type="button" class="cm-chat-room-btn ${r.id === activeRoomId ? 'active' : ''}" data-room="${r.id}">
              <span class="avatar avatar-sm ${r.group === 'Kênh Khoa' ? 'avatar-mint' : 'avatar-blue'}">${r.group === 'Kênh Khoa' ? 'K' : 'L'}</span>
              <div style="min-width:0;flex:1;">
                <div class="font-semibold text-xs" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(r.name)}</div>
                <div class="text-xs text-muted">${r.perms.onlyLecturer ? '🔒 Chỉ GV nhắn' : `💬 ${r.members} thành viên`}</div>
              </div>
            </button>
          `)
          .join('')}
      `;
    };

    const renderPermPanel = (room) => {
      if (!permPanel) return;
      const p = room.perms;
      if (!isLec) {
        permPanel.innerHTML = `
          <div class="text-xs text-muted flex items-center justify-between flex-wrap gap-2">
            <span><i class="fa-solid fa-lock text-primary"></i> <strong>Quyền hiện tại do Giảng viên thiết lập:</strong>
              ${p.onlyLecturer ? '🔒 Chỉ GV được nhắn tin' : '✅ Sinh viên được nhắn tin'} •
              ${p.allowLinks ? '📎 Cho phép gửi link' : '🚫 Khóa gửi link'} •
              ${p.slowMode ? '🐢 Chế độ chậm 10s' : '⚡ Nhắn bình thường'}
            </span>
          </div>
        `;
        return;
      }

      permPanel.innerHTML = `
        <div class="text-xs font-bold text-primary mb-2"><i class="fa-solid fa-sliders"></i> Điều chỉnh Quyền Phòng Chat (Quyền Giảng viên — kiểu Messenger / Zalo)</div>
        <div class="grid-2" style="gap:8px;">
          <label class="form-check text-xs"><input type="checkbox" class="js-chat-perm" data-perm="onlyLecturer" ${p.onlyLecturer ? 'checked' : ''}> 🔒 Chỉ Giảng viên được nhắn tin (Tắt chat SV)</label>
          <label class="form-check text-xs"><input type="checkbox" class="js-chat-perm" data-perm="allowLinks" ${p.allowLinks ? 'checked' : ''}> 📎 Cho phép SV gửi đường Link / Tài liệu</label>
          <label class="form-check text-xs"><input type="checkbox" class="js-chat-perm" data-perm="allowStudentPin" ${p.allowStudentPin ? 'checked' : ''}> 📌 Cho phép SV ghim tin nhắn</label>
          <label class="form-check text-xs"><input type="checkbox" class="js-chat-perm" data-perm="slowMode" ${p.slowMode ? 'checked' : ''}> 🐢 Bật chế độ chậm (10 giây/tin chống spam)</label>
        </div>
      `;
    };

    const renderActiveChat = () => {
      const room = getActiveRoom();
      if (!room) return;
      if (titleEl) titleEl.textContent = room.name;
      if (metaEl) metaEl.textContent = `${room.group} • ${room.members} thành viên • Quản trị: ${room.admin}`;

      if (pinnedBar) {
        if (room.pinned) {
          pinnedBar.style.display = 'flex';
          pinnedBar.innerHTML = `<span>${escapeHtml(room.pinned)}</span>${isLec ? '<button type="button" class="btn btn-ghost btn-sm" id="unpinMsgBtn" style="padding:1px 6px;font-size:0.7rem;">Bỏ ghim</button>' : ''}`;
          document.getElementById('unpinMsgBtn')?.addEventListener('click', () => {
            room.pinned = '';
            Store.set(KEY, rooms);
            renderActiveChat();
          });
        } else {
          pinnedBar.style.display = 'none';
        }
      }

      renderPermPanel(room);

      const canChat = isLec || !room.perms.onlyLecturer;
      if (input) {
        input.disabled = !canChat;
        input.placeholder = canChat
          ? room.perms.slowMode && !isLec
            ? 'Chế độ chậm 10s đang bật — Nhập tin nhắn...'
            : 'Nhắn tin vào nhóm lớp / khoa...'
          : '🔒 Giảng viên đang bật chế độ Chỉ Giảng viên được nhắn tin';
      }
      if (sendBtn) sendBtn.disabled = !canChat;
      if (attachBtn) attachBtn.disabled = !canChat || (!isLec && !room.perms.allowLinks);

      msgsEl.innerHTML = room.messages
        .map((m) => {
          const isMine = m.author === user.fullName;
          const canPin = isLec || room.perms.allowStudentPin;
          return `
            <div class="cm-msg-row ${isMine ? 'mine' : 'other'}">
              <div class="text-xs text-muted" style="display:flex;align-items:center;gap:6px;">
                <strong>${escapeHtml(m.author)}</strong>
                ${m.role === 'Lecturer' ? '<span class="badge badge-primary" style="font-size:0.62rem;">Giảng viên</span>' : ''}
                <span>${escapeHtml(m.time)}</span>
                ${canPin ? `<button type="button" class="btn btn-ghost btn-sm js-pin-msg" data-text="${escapeHtml(m.text)}" style="padding:0 4px;font-size:0.68rem;" title="Ghim tin nhắn">📌</button>` : ''}
              </div>
              <div class="cm-msg-bubble">${escapeHtml(m.text)}</div>
            </div>
          `;
        })
        .join('');
      msgsEl.scrollTop = msgsEl.scrollHeight;
    };

    roomListEl.addEventListener('click', (e) => {
      const btn = e.target.closest('.cm-chat-room-btn');
      if (!btn) return;
      activeRoomId = btn.dataset.room;
      renderRooms();
      renderActiveChat();
    });

    document.getElementById('toggleChatPermPanelBtn')?.addEventListener('click', () => {
      if (!permPanel) return;
      permPanel.style.display = permPanel.style.display === 'none' ? 'block' : 'none';
    });

    permPanel?.addEventListener('change', (e) => {
      const cb = e.target.closest('.js-chat-perm');
      if (!cb || !isLec) return;
      const room = getActiveRoom();
      room.perms[cb.dataset.perm] = cb.checked;
      Store.set(KEY, rooms);
      renderRooms();
      renderActiveChat();
      showToast('Đã cập nhật quyền phòng chat ngay lập tức!', 'success');
    });

    msgsEl.addEventListener('click', (e) => {
      const pinBtn = e.target.closest('.js-pin-msg');
      if (!pinBtn) return;
      const room = getActiveRoom();
      room.pinned = `📌 ${pinBtn.dataset.text}`;
      Store.set(KEY, rooms);
      renderActiveChat();
      showToast('Đã ghim tin nhắn lên đầu phòng chat!', 'success');
    });

    attachBtn?.addEventListener('click', () => {
      const link = window.prompt('Nhập đường link tài liệu / bài tập muốn gửi vào nhóm:', 'https://');
      if (link && link.trim() && input) {
        input.value = `${input.value} 🔗 ${link.trim()}`.trim();
        input.focus();
      }
    });

    form?.addEventListener('submit', (e) => {
      e.preventDefault();
      const room = getActiveRoom();
      if (!isLec && room.perms.onlyLecturer) {
        showToast('Giảng viên đang tắt quyền nhắn tin của sinh viên trong phòng này.', 'warning', true);
        return;
      }
      if (!isLec && room.perms.slowMode && Date.now() - lastSentAt < 10000) {
        showToast('Phòng đang bật Chế độ chậm (10 giây/tin). Vui lòng đợi vài giây!', 'warning');
        return;
      }
      const text = input?.value.trim();
      if (!text) return;
      if (!isLec && !room.perms.allowLinks && /https?:\/\//i.test(text)) {
        showToast('Giảng viên hiện đang khóa quyền gửi đường link trong phòng này.', 'warning', true);
        return;
      }
      lastSentAt = Date.now();
      room.messages.push({
        id: `m_${Date.now()}`,
        author: user.fullName,
        role: isLec ? 'Lecturer' : 'Student',
        text,
        time: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
      });
      Store.set(KEY, rooms);
      input.value = '';
      renderActiveChat();
    });

    renderRooms();
    renderActiveChat();
  }

  document.addEventListener('DOMContentLoaded', () => {
    initCommunityTabs();
    initForum();
    initClassFacultyChat();
    initLostAndFound();
    initMaterialsAndHunt();
    initReviewsAndMatching();
  });
})();
