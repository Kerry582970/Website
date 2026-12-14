/**
 * ============================================================================
 * CampusMate — Unified Core Application Script
 * ============================================================================
 * Single source of truth for:
 * - Storage keys & persistent seeded student store (CampusMateStore)
 * - University GPA regulation presets
 * - Unified authentication & multi-page student profile hydration
 * - Dark mode persistence
 * - Global Command Palette (Ctrl + K) & CampusMate AI Assistant
 * - Toast notifications, navigation, hero counters & scroll animations
 * ============================================================================
 */

'use strict';

/* ============================================================================
 * 1. Configuration, Keys & University Grading Scales
 * ========================================================================== */

const STORAGE_KEYS = Object.freeze({
  USER: 'campusmate_user',
  USERS_DB: 'campusmate_users',
  REMEMBER_EMAIL: 'campusmate_remember_email',
  THEME: 'campusmate_theme',
  SIDEBAR_COLLAPSED: 'campusmate_sidebar_collapsed',
  GPA_COURSES: 'campusmate_gpa_courses',
  GPA_SCALE: 'campusmate_gpa_scale',
  TASKS: 'campusmate_tasks',
  SCHEDULE: 'campusmate_schedule',
  SANDBOX: 'campusmate_sandbox',
  EXAMS: 'campusmate_exams',
  SCRATCHPAD: 'campusmate_scratchpad',
  FINANCE: 'campusmate_finance',
  BUDGETS: 'campusmate_budgets',
  ROOM_BILLS: 'campusmate_room_bills',
  FORUM_POSTS: 'campusmate_forum_posts',
  LOST_FOUND: 'campusmate_lost_found',
  REVIEWS: 'campusmate_reviews',
  DOC_REQUESTS: 'campusmate_doc_requests',
  APPLICATIONS: 'campusmate_applications',
  ROADMAP: 'campusmate_roadmap',
  CV_PROFILE: 'campusmate_cv',
  MOODS: 'campusmate_moods',
  FIVE_TOT: 'campusmate_5tot',
  FRESHER_CHECK: 'campusmate_fresher_check',
  TICKETS: 'campusmate_tickets',
  CONFESSIONS: 'campusmate_confessions',
  GAMIFICATION: 'campusmate_gamification',
  WIFI_LIST: 'campusmate_wifi',
  NOTIFICATIONS: 'campusmate_notifications',
  POMODORO: 'campusmate_pomodoro',
  CHORES: 'campusmate_chores',
  CARPOOL: 'campusmate_carpool',
  MARKETPLACE: 'campusmate_marketplace',
  FOOD_SPOTS: 'campusmate_food_spots',
  SETTINGS: 'campusmate_settings',
  LECTURES: 'campusmate_lectures',
  TEACHING_SCHEDULE: 'campusmate_teaching_schedule',
  MEETINGS: 'campusmate_meetings',
  STUDENT_REQUESTS: 'campusmate_student_requests',
  CHAT_HISTORY: 'campusmate_chat_history',
  COURSE_NOTES: 'campusmate_course_notes',
  SAVINGS_GOALS: 'campusmate_savings_goals',
  SKILLS_CERTS: 'campusmate_skills_certs',
  SCHOOL_REPORTS: 'campusmate_school_reports',
  STUDY_REMINDERS: 'campusmate_study_reminders',
  LECTURER_PROFILE: 'campusmate_lecturer_profile',
  SCHOOL_NEWS: 'campusmate_school_news',
  SEO_ARTICLES: 'campusmate_seo_articles',
  CLASS_CHAT_ROOMS: 'campusmate_class_chat_rooms',
  USER_DOCS: 'campusmate_user_docs',
  MOCK_EXAMS: 'campusmate_mock_exams',
});

const PROTECTED_PAGES = Object.freeze([
  'dashboard.html',
  'lecturer.html',
]);

const DEFAULT_SETTINGS = Object.freeze({
  reduceMotion: false,
  fontSize: 'md',
  showPomodoroHeader: true,
  pomodoroMinutes: 25,
  absenceThresholdPct: 20,
  showChatbot: true,
  notifMaster: true,
  notifSchedule: true,
  notifDeadlines: true,
  notifMeetings: true,
  notifForum: true,
  notifFinance: true,
  burnoutThresholdPct: 80,
  hidePublicEmail: false,
  allowStudyBuddy: true,
});

const UNIVERSITY_GRADE_SCALES = Object.freeze({
  'Đại học Lạc Hồng': {
    label: 'ĐH Lạc Hồng (LHU) — Thang 4 chuẩn',
    passMin10: 4.0,
    rules: [
      { letter: 'A', min10: 8.5, gpa4: 4.0 },
      { letter: 'B+', min10: 8.0, gpa4: 3.5 },
      { letter: 'B', min10: 7.0, gpa4: 3.0 },
      { letter: 'C+', min10: 6.5, gpa4: 2.5 },
      { letter: 'C', min10: 5.5, gpa4: 2.0 },
      { letter: 'D+', min10: 5.0, gpa4: 1.5 },
      { letter: 'D', min10: 4.0, gpa4: 1.0 },
      { letter: 'F', min10: 0.0, gpa4: 0.0 },
    ],
  },
  'Đại học Bách khoa TP.HCM': {
    label: 'ĐH Bách khoa TP.HCM (HCMUT) — Có A+ (9.5+)',
    passMin10: 4.0,
    rules: [
      { letter: 'A+', min10: 9.5, gpa4: 4.0 },
      { letter: 'A', min10: 8.5, gpa4: 4.0 },
      { letter: 'B+', min10: 8.0, gpa4: 3.5 },
      { letter: 'B', min10: 7.0, gpa4: 3.0 },
      { letter: 'C+', min10: 6.5, gpa4: 2.5 },
      { letter: 'C', min10: 5.5, gpa4: 2.0 },
      { letter: 'D+', min10: 5.0, gpa4: 1.5 },
      { letter: 'D', min10: 4.0, gpa4: 1.0 },
      { letter: 'F', min10: 0.0, gpa4: 0.0 },
    ],
  },
  'Đại học Bách khoa Hà Nội': {
    label: 'ĐH Bách khoa Hà Nội (HUST) — Có A+ (9.5+)',
    passMin10: 4.0,
    rules: [
      { letter: 'A+', min10: 9.5, gpa4: 4.0 },
      { letter: 'A', min10: 8.5, gpa4: 4.0 },
      { letter: 'B+', min10: 8.0, gpa4: 3.5 },
      { letter: 'B', min10: 7.0, gpa4: 3.0 },
      { letter: 'C+', min10: 6.5, gpa4: 2.5 },
      { letter: 'C', min10: 5.5, gpa4: 2.0 },
      { letter: 'D+', min10: 5.0, gpa4: 1.5 },
      { letter: 'D', min10: 4.0, gpa4: 1.0 },
      { letter: 'F', min10: 0.0, gpa4: 0.0 },
    ],
  },
  'Đại học Quốc gia TP.HCM': {
    label: 'ĐHQG TP.HCM — Mốc A+ từ 9.0',
    passMin10: 5.0,
    rules: [
      { letter: 'A+', min10: 9.0, gpa4: 4.0 },
      { letter: 'A', min10: 8.0, gpa4: 3.7 },
      { letter: 'B+', min10: 7.5, gpa4: 3.5 },
      { letter: 'B', min10: 7.0, gpa4: 3.0 },
      { letter: 'C+', min10: 6.0, gpa4: 2.5 },
      { letter: 'C', min10: 5.5, gpa4: 2.0 },
      { letter: 'D', min10: 5.0, gpa4: 1.0 },
      { letter: 'F', min10: 0.0, gpa4: 0.0 },
    ],
  },
  'Đại học Quốc gia Hà Nội': {
    label: 'ĐHQG Hà Nội (VNU) — Chuẩn A+ (9.0+)',
    passMin10: 4.0,
    rules: [
      { letter: 'A+', min10: 9.0, gpa4: 4.0 },
      { letter: 'A', min10: 8.5, gpa4: 3.7 },
      { letter: 'B+', min10: 8.0, gpa4: 3.5 },
      { letter: 'B', min10: 7.0, gpa4: 3.0 },
      { letter: 'C+', min10: 6.5, gpa4: 2.5 },
      { letter: 'C', min10: 5.5, gpa4: 2.0 },
      { letter: 'D+', min10: 5.0, gpa4: 1.5 },
      { letter: 'D', min10: 4.0, gpa4: 1.0 },
      { letter: 'F', min10: 0.0, gpa4: 0.0 },
    ],
  },
  'Đại học Kinh tế TP.HCM (UEH)': {
    label: 'ĐH Kinh tế TP.HCM (UEH) — Mốc B+ từ 7.8',
    passMin10: 4.0,
    rules: [
      { letter: 'A', min10: 8.5, gpa4: 4.0 },
      { letter: 'B+', min10: 7.8, gpa4: 3.5 },
      { letter: 'B', min10: 7.0, gpa4: 3.0 },
      { letter: 'C+', min10: 6.3, gpa4: 2.5 },
      { letter: 'C', min10: 5.5, gpa4: 2.0 },
      { letter: 'D+', min10: 4.8, gpa4: 1.5 },
      { letter: 'D', min10: 4.0, gpa4: 1.0 },
      { letter: 'F', min10: 0.0, gpa4: 0.0 },
    ],
  },
  'Đại học FPT': {
    label: 'ĐH FPT — Không có C+/D+, qua môn từ 5.0',
    passMin10: 5.0,
    rules: [
      { letter: 'A+', min10: 9.0, gpa4: 4.0 },
      { letter: 'A', min10: 8.0, gpa4: 3.5 },
      { letter: 'B', min10: 7.0, gpa4: 3.0 },
      { letter: 'C', min10: 6.0, gpa4: 2.0 },
      { letter: 'D', min10: 5.0, gpa4: 1.0 },
      { letter: 'F', min10: 0.0, gpa4: 0.0 },
    ],
  },
  'Quy chuẩn chung Bộ GD&ĐT': {
    label: 'Quy chuẩn chung Bộ GD&ĐT',
    passMin10: 4.0,
    rules: [
      { letter: 'A', min10: 8.5, gpa4: 4.0 },
      { letter: 'B+', min10: 8.0, gpa4: 3.5 },
      { letter: 'B', min10: 7.0, gpa4: 3.0 },
      { letter: 'C+', min10: 6.5, gpa4: 2.5 },
      { letter: 'C', min10: 5.5, gpa4: 2.0 },
      { letter: 'D+', min10: 5.0, gpa4: 1.5 },
      { letter: 'D', min10: 4.0, gpa4: 1.0 },
      { letter: 'F', min10: 0.0, gpa4: 0.0 },
    ],
  },
});

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TOAST_DURATION_MS = 3200;
const HEADER_SCROLL_THRESHOLD = 40;

/* Apply theme & performance settings immediately before paint to eliminate flicker */
function getSettings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    const parsed = raw ? JSON.parse(raw) : {};
    return { ...DEFAULT_SETTINGS, ...(parsed && typeof parsed === 'object' ? parsed : {}) };
  } catch (e) {
    return { ...DEFAULT_SETTINGS };
  }
}

function saveSettings(partial) {
  const next = { ...getSettings(), ...partial };
  try {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(next));
  } catch (e) {
    /* ignore */
  }
  applySettingsToDOM(next);
  return next;
}

function applySettingsToDOM(settingsObj) {
  const s = settingsObj || getSettings();
  try {
    const savedTheme = localStorage.getItem(STORAGE_KEYS.THEME);
    if (savedTheme === 'dark') document.documentElement.setAttribute('data-theme', 'dark');
    else document.documentElement.removeAttribute('data-theme');
  } catch (e) {
    /* ignore */
  }

  document.documentElement.setAttribute('data-font-size', s.fontSize || 'md');
  document.documentElement.classList.toggle('reduce-motion', Boolean(s.reduceMotion));

  const pomoEl = document.getElementById('headerPomodoroPill');
  if (pomoEl) pomoEl.style.display = s.showPomodoroHeader ? '' : 'none';

  const chatFab = document.getElementById('cmChatbotFab');
  if (chatFab) chatFab.style.display = s.showChatbot ? '' : 'none';

  // Update notification bell icon to reflect master toggle
  document.querySelectorAll('#notificationBtn i').forEach((ic) => {
    ic.className = s.notifMaster ? 'fa-regular fa-bell' : 'fa-regular fa-bell-slash';
  });
  document.querySelectorAll('#notificationBtn .notification-badge').forEach((b) => {
    if (!s.notifMaster) b.style.display = 'none';
  });
}

applySettingsToDOM();

/* ============================================================================
 * 2. Persistent Store & Seeded Multi-Campus Student Data
 * ========================================================================== */

const CampusMateStore = {
  get(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (raw === null) return fallback;
      const parsed = JSON.parse(raw);
      return parsed !== null && parsed !== undefined ? parsed : fallback;
    } catch (e) {
      return fallback;
    }
  },

  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      console.warn('[CampusMate] Storage write error:', e);
      return false;
    }
  },

  ensureSeeded() {
    const now = Date.now();
    const hourMs = 3600 * 1000;
    const dayMs = 24 * hourMs;

    if (!localStorage.getItem(STORAGE_KEYS.GPA_COURSES)) {
      this.set(STORAGE_KEYS.GPA_COURSES, [
        { id: 'c1', name: 'Trí tuệ nhân tạo', credits: 4, gpa4: '4.0', score10: 8.9 },
        { id: 'c2', name: 'Công nghệ phần mềm', credits: 4, gpa4: '3.5', score10: 8.2 },
        { id: 'c3', name: 'Hệ điều hành', credits: 4, gpa4: '3.5', score10: 8.1 },
        { id: 'c4', name: 'Đồ án chuyên ngành', credits: 5, gpa4: '3.5', score10: 8.3 },
        { id: 'c5', name: 'Pháp luật đại cương', credits: 3, gpa4: '2.5', score10: 6.7 },
      ]);
    }

    if (!localStorage.getItem(STORAGE_KEYS.TASKS)) {
      this.set(STORAGE_KEYS.TASKS, [
        {
          id: 't1',
          title: 'Nộp Slide & Báo cáo Đồ án CSDL - Phần 2',
          subject: 'Cơ sở dữ liệu',
          dueAt: new Date(now + 2.4 * hourMs).toISOString(),
          priority: 'high',
          completed: false,
        },
        {
          id: 't2',
          title: 'Lab 4: REST API & Xác thực JWT',
          subject: 'Lập trình Web',
          dueAt: new Date(now + 18 * hourMs).toISOString(),
          priority: 'high',
          completed: false,
        },
        {
          id: 't3',
          title: 'Báo cáo đọc hiểu Tiếng Anh chuyên ngành',
          subject: 'Tiếng Anh CNTT',
          dueAt: new Date(now + 4 * dayMs).toISOString(),
          priority: 'medium',
          completed: false,
        },
        {
          id: 't4',
          title: 'Bài tập Chương 5: PHP & PDO',
          subject: 'Lập trình Web',
          dueAt: new Date(now - 1 * dayMs).toISOString(),
          priority: 'low',
          completed: true,
        },
      ]);
    }

    if (!localStorage.getItem(STORAGE_KEYS.SCHEDULE)) {
      this.set(STORAGE_KEYS.SCHEDULE, [
        { id: 's1', day: 1, start: '07:30', end: '09:30', subject: 'Lập trình Web', room: 'A305', note: 'HTML/CSS & JS', absent: 1, totalSessions: 15, color: 'primary' },
        { id: 's2', day: 1, start: '09:45', end: '11:45', subject: 'Cơ sở dữ liệu', room: 'B201', note: 'SQL & Lược đồ', absent: 2, totalSessions: 15, color: 'mint' },
        { id: 's3', day: 1, start: '13:30', end: '15:30', subject: 'Tiếng Anh chuyên ngành', room: 'C102', note: 'Đọc hiểu tài liệu IT', absent: 0, totalSessions: 12, color: 'lavender' },
        { id: 's4', day: 2, start: '07:30', end: '09:30', subject: 'Trí tuệ nhân tạo', room: 'I204', note: 'Tìm kiếm Heuristic', absent: 1, totalSessions: 15, color: 'primary' },
        { id: 's5', day: 3, start: '09:45', end: '11:45', subject: 'Hệ điều hành', room: 'B108', note: 'Lập lịch CPU', absent: 2, totalSessions: 10, color: 'coral' },
        { id: 's6', day: 4, start: '07:30', end: '10:30', subject: 'Công nghệ phần mềm', room: 'A402', note: 'Agile & Scrum', absent: 0, totalSessions: 15, color: 'mint' },
        { id: 's7', day: 5, start: '08:30', end: '11:00', subject: 'Pháp luật đại cương', room: 'C205', note: 'Thảo luận nhóm', absent: 1, totalSessions: 10, color: 'lavender' },
      ]);
    }

    if (!localStorage.getItem(STORAGE_KEYS.EXAMS)) {
      this.set(STORAGE_KEYS.EXAMS, [
        { id: 'e1', subject: 'Cơ sở dữ liệu', date: new Date(now + 11 * dayMs).toISOString().slice(0, 10), room: 'A301', format: 'Tự luận + SQL' },
        { id: 'e2', subject: 'Trí tuệ nhân tạo', date: new Date(now + 16 * dayMs).toISOString().slice(0, 10), room: 'I102', format: 'Trắc nghiệm 60p' },
        { id: 'e3', subject: 'Lập trình Web', date: new Date(now + 21 * dayMs).toISOString().slice(0, 10), room: 'Lab B202', format: 'Bảo vệ đồ án' },
      ]);
    }

    if (!localStorage.getItem(STORAGE_KEYS.SCRATCHPAD)) {
      this.set(STORAGE_KEYS.SCRATCHPAD, '• Pass tải slide CSDL: LHU2026@\n• Mã Google Classroom AI: k7x9p2m\n• Nhớ mang thẻ SV khi vào thư viện tầng 3');
    }

    if (!localStorage.getItem(STORAGE_KEYS.BUDGETS)) {
      this.set(STORAGE_KEYS.BUDGETS, {
        monthlyIncome: 3800000,
        monthlyLimit: 3000000,
        jars: {
          'Nhà trọ': 40,
          'Ăn uống': 35,
          'Học tập': 10,
          'Tiết kiệm': 15,
        },
      });
    }

    if (!localStorage.getItem(STORAGE_KEYS.FINANCE)) {
      this.set(STORAGE_KEYS.FINANCE, [
        { id: 'f1', desc: 'Trợ cấp gia đình tháng này', amount: 3000000, category: 'Thu nhập', type: 'income', date: new Date(now - 12 * dayMs).toISOString().slice(0, 10) },
        { id: 'f2', desc: 'Lương trợ giảng lab tuần 1-2', amount: 800000, category: 'Thu nhập', type: 'income', date: new Date(now - 5 * dayMs).toISOString().slice(0, 10) },
        { id: 'f3', desc: 'Tiền thuê trọ + điện nước', amount: 1200000, category: 'Nhà trọ', type: 'expense', date: new Date(now - 10 * dayMs).toISOString().slice(0, 10) },
        { id: 'f4', desc: 'Cơm trưa căn tin & đi chợ tuần', amount: 720000, category: 'Ăn uống', type: 'expense', date: new Date(now - 3 * dayMs).toISOString().slice(0, 10) },
        { id: 'f5', desc: 'In đề cương + mua sách cấu trúc dữ liệu', amount: 185000, category: 'Học tập', type: 'expense', date: new Date(now - 2 * dayMs).toISOString().slice(0, 10) },
        { id: 'f6', desc: 'Đổ xăng & vé xe buýt tháng', amount: 245000, category: 'Đi lại', type: 'expense', date: new Date(now - 1 * dayMs).toISOString().slice(0, 10) },
      ]);
    }

    if (!localStorage.getItem(STORAGE_KEYS.ROOM_BILLS)) {
      this.set(STORAGE_KEYS.ROOM_BILLS, [
        { id: 'rb1', title: 'Tiền điện tháng 11 (142 kWh)', total: 497000, people: 3, paidBy: 'Kerry', settled: false },
        { id: 'rb2', title: 'Internet Wifi FPT 300Mbps', total: 225000, people: 3, paidBy: 'Minh', settled: true },
        { id: 'rb3', title: 'Tiền nước sinh hoạt & rác', total: 150000, people: 3, paidBy: 'Kerry', settled: false },
      ]);
    }

    if (!localStorage.getItem(STORAGE_KEYS.CHORES)) {
      this.set(STORAGE_KEYS.CHORES, [
        { id: 'ch1', task: 'Đổ rác & lau bếp tối Thứ 2-4-6', assignee: 'Kerry', done: true },
        { id: 'ch2', task: 'Cọ nhà vệ sinh cuối tuần', assignee: 'Minh', done: false },
        { id: 'ch3', task: 'Mua nước uống bình 20L & giấy', assignee: 'Hùng', done: false },
      ]);
    }

    if (!localStorage.getItem(STORAGE_KEYS.FORUM_POSTS)) {
      this.set(STORAGE_KEYS.FORUM_POSTS, [
        {
          id: 'p1',
          author: 'Minh Trần',
          initials: 'MT',
          avatarClass: 'avatar-blue',
          university: 'Đại học Bách khoa TP.HCM',
          category: 'Tài liệu học tập',
          content: 'Có bạn nào có bộ đề thi môn Cấu trúc dữ liệu & Giải thuật các năm gần đây không ạ? Mình cần ôn phần Cây AVL và Đồ thị có trọng số.',
          time: '2 giờ trước',
          likes: 23,
          liked: false,
          karma: 140,
          replies: [
            { author: 'Hương Lê', text: 'Mình vừa up 5 đề có lời giải chi tiết trong mục Ngân hàng đề thi rồi nhé!', helpful: true },
            { author: 'Nam Phạm', text: 'Nhớ xem thêm phần quy hoạch động ở đề 2024 nha bạn.', helpful: false },
          ],
        },
        {
          id: 'p2',
          author: 'Hương Lê',
          initials: 'HL',
          avatarClass: 'avatar-mint',
          university: 'Đại học Lạc Hồng',
          category: 'Kinh nghiệm học tập',
          content: 'Chia sẻ lộ trình tự ôn TOEIC từ 450 lên 800+ trong 4 tháng vừa học trên lớp vừa đi làm thêm: mỗi ngày dành 45 phút nghe Part 3-4 tốc độ 1.1x kết hợp flashcard 20 từ.',
          time: '5 giờ trước',
          likes: 89,
          liked: true,
          karma: 310,
          replies: [
            { author: 'Linh Nguyễn', text: 'Quá đỉnh luôn! Cảm ơn bạn đã chia sẻ rất chi tiết.', helpful: true },
          ],
        },
        {
          id: 'p3',
          author: 'Nam Phạm',
          initials: 'NP',
          avatarClass: 'avatar-coral',
          university: 'Đại học Kinh tế TP.HCM (UEH)',
          category: 'Tìm đồng đội',
          content: 'Nhóm mình đang làm đề tài Nghiên cứu khoa học về Thương mại điện tử xanh, đã có 2 bạn chuyên phân tích dữ liệu SPSS, cần tìm thêm 1 bạn hỗ trợ viết tổng quan & thiết kế slide.',
          time: '1 ngày trước',
          likes: 17,
          liked: false,
          karma: 95,
          replies: [],
        },
      ]);
    }

    if (!localStorage.getItem(STORAGE_KEYS.LOST_FOUND)) {
      this.set(STORAGE_KEYS.LOST_FOUND, [
        {
          id: 'lf1',
          type: 'found',
          title: 'Nhặt được thẻ sinh viên + chìa khóa xe máy Honda',
          area: 'Nhà xe Cơ sở 1',
          university: 'Đại học Lạc Hồng',
          description: 'Mình nhặt được ở gần cổng ra vào lúc 11:30 sáng nay, có móc khóa hình chú mèo xanh. Bạn nào mất nhắn MSSV để nhận lại nhé.',
          author: 'Thảo Vy',
          time: '45 phút trước',
          resolved: false,
        },
        {
          id: 'lf2',
          type: 'lost',
          title: 'Làm rơi máy tính Casio fx-580VNX màu đen',
          area: 'Giảng đường A305',
          university: 'Đại học Lạc Hồng',
          description: 'Mình để quên ở hộc bàn dãy 3 sau tiết Cơ sở dữ liệu sáng nay. Mặt sau có dán sticker CampusMate.',
          author: 'Kerry Nguyen',
          time: '3 giờ trước',
          resolved: false,
        },
        {
          id: 'lf3',
          type: 'found',
          title: 'Nhặt được bình giữ nhiệt Lock&Lock trắng',
          area: 'Thư viện tầng 2',
          university: 'Đại học Bách khoa TP.HCM',
          description: 'Hiện mình đã gửi lại tại quầy thủ thư tầng 2, bạn liên hệ cô thủ thư nhận lại nhé.',
          author: 'Quốc Bảo',
          time: 'Hôm qua',
          resolved: false,
        },
      ]);
    }

    if (!localStorage.getItem(STORAGE_KEYS.REVIEWS)) {
      this.set(STORAGE_KEYS.REVIEWS, [
        {
          id: 'rv1',
          course: 'Cơ sở dữ liệu (IT302)',
          lecturer: 'TS. Nguyễn Văn Hùng',
          university: 'Đại học Lạc Hồng',
          difficulty: 3,
          examFormat: 'Thực hành SQL + Tự luận',
          grading: '10% Chuyên cần – 30% Giữa kỳ – 60% Cuối kỳ',
          tip: 'Thầy giảng rất kỹ phần chuẩn hóa 1NF-3NF. Ôn kỹ các câu truy vấn JOIN lồng nhau là chắc chắn qua và dễ đạt B+ trở lên.',
          author: 'Khóa K22',
        },
        {
          id: 'rv2',
          course: 'Kinh tế vi mô (EC101)',
          lecturer: 'ThS. Trần Thị Mai',
          university: 'Đại học Kinh tế TP.HCM (UEH)',
          difficulty: 2,
          examFormat: 'Trắc nghiệm 50 câu',
          grading: '20% Điểm danh & Quiz – 30% Giữa kỳ – 50% Cuối kỳ',
          tip: 'Cô hay cho điểm cộng khi phát biểu. Vẽ đồ thị cung cầu chuẩn là giải quyết được 70% đề.',
          author: 'Khóa K48',
        },
        {
          id: 'rv3',
          course: 'Cấu trúc dữ liệu & Giải thuật',
          lecturer: 'PGS.TS Lê Hoàng Minh',
          university: 'Đại học Bách khoa TP.HCM',
          difficulty: 5,
          examFormat: 'Vấn đáp + Live coding',
          grading: '20% Lab – 30% Giữa kỳ – 50% Cuối kỳ',
          tip: 'Môn nặng thuật toán nhưng cực kỳ bổ ích cho phỏng vấn thực tập. Làm hết bài tập trên BKeL sẽ qua môn nhẹ nhàng.',
          author: 'Khóa K21',
        },
      ]);
    }

    if (!localStorage.getItem(STORAGE_KEYS.DOC_REQUESTS)) {
      this.set(STORAGE_KEYS.DOC_REQUESTS, [
        { id: 'dr1', course: 'Mạng máy tính (IT401)', university: 'Đại học Lạc Hồng', note: 'Cần đề thi cuối kỳ năm 2024-2025 phần chia Subnetting', requester: 'Minh Khôi', fulfilled: false },
        { id: 'dr2', course: 'Nguyên lý kế toán', university: 'Đại học Kinh tế TP.HCM (UEH)', note: 'Tìm slide tóm tắt định khoản các nghiệp vụ cơ bản', requester: 'Ngọc Hân', fulfilled: true },
      ]);
    }

    if (!localStorage.getItem(STORAGE_KEYS.APPLICATIONS)) {
      this.set(STORAGE_KEYS.APPLICATIONS, [
        { id: 'app1', title: 'Trợ giảng môn Lập trình Web', org: 'ĐH Lạc Hồng', type: 'Việc làm thêm', status: 'Phỏng vấn', appliedAt: '28/11/2026' },
        { id: 'app2', title: 'Thực tập sinh Frontend React', org: 'FPT Software', type: 'Thực tập', status: 'Đang xét duyệt', appliedAt: '25/11/2026' },
        { id: 'app3', title: 'Học bổng Khuyến khích học tập', org: 'Phòng CTSV', type: 'Học bổng', status: 'Đã nộp hồ sơ', appliedAt: '20/11/2026' },
      ]);
    }

    if (!localStorage.getItem(STORAGE_KEYS.GAMIFICATION)) {
      this.set(STORAGE_KEYS.GAMIFICATION, {
        xp: 340,
        streakDays: 12,
        pomodoroCount: 9,
        karma: 125,
      });
    }

    if (!localStorage.getItem(STORAGE_KEYS.MOODS)) {
      this.set(STORAGE_KEYS.MOODS, [
        { date: 'Hôm qua', mood: 'Tích cực', icon: '😊', note: 'Hoàn thành xong lab lập trình web sớm hơn dự kiến!' },
        { date: '2 ngày trước', mood: 'Hơi áp lực', icon: '😮‍💨', note: 'Deadline CSDL dồn nhưng chia nhỏ ra làm ổn.' },
      ]);
    }

    if (!localStorage.getItem(STORAGE_KEYS.CONFESSIONS)) {
      this.set(STORAGE_KEYS.CONFESSIONS, [
        {
          id: 'cf1',
          topic: 'Áp lực thi cử',
          content: 'Sắp thi cuối kỳ mà mình cảm thấy hơi ngợp vì học 7 môn cùng lúc. Mọi người có cách nào giữ bình tĩnh khi ôn thi không?',
          time: '3 giờ trước',
          reply: 'Cố vấn CampusMate: Hãy chia mục tiêu theo từng phiên 25 phút Pomodoro và ưu tiên ngủ đủ 7 tiếng. Bạn làm tốt hơn bạn nghĩ đấy!',
        },
        {
          id: 'cf2',
          topic: 'Định hướng ngành học',
          content: 'Mình học năm 2 ngành CNTT nhưng chưa rõ nên theo Frontend hay Data Analyst. Làm sao để biết mình hợp mảng nào?',
          time: '1 ngày trước',
          reply: 'Anh/chị K20: Thử làm 2 mini project trong 2 tuần cho mỗi mảng, xem mảng nào khiến bạn quên thời gian khi làm nhé!',
        },
      ]);
    }

    if (!localStorage.getItem(STORAGE_KEYS.WIFI_LIST)) {
      this.set(STORAGE_KEYS.WIFI_LIST, [
        { university: 'Đại học Lạc Hồng', area: 'Thư viện Trung tâm CS1', ssid: 'LHU-Library-5G', pass: 'lhu@thuviensinhvien', updated: '11/2026' },
        { university: 'Đại học Lạc Hồng', area: 'Dãy giảng đường A & B', ssid: 'LHU-Student', pass: 'Đăng nhập bằng MSSV', updated: '11/2026' },
        { university: 'Đại học Bách khoa TP.HCM', area: 'Tòa B4 & Thư viện H6', ssid: 'BK-Student', pass: 'BKnet tài khoản myBK', updated: '11/2026' },
        { university: 'Đại học Kinh tế TP.HCM (UEH)', area: 'Cơ sở B - Nguyễn Tri Phương', ssid: 'UEH-FreeWifi', pass: 'ueh2026connect', updated: '10/2026' },
      ]);
    }

    if (!localStorage.getItem(STORAGE_KEYS.TICKETS)) {
      this.set(STORAGE_KEYS.TICKETS, [
        { id: 'TK-1024', category: 'Học vụ & Đăng ký môn', subject: 'Hỏi thủ tục xin chuyển nhóm thực hành', status: 'Đã tiếp nhận', createdAt: '29/11/2026' },
      ]);
    }

    // Lecturer seeded datasets
    if (!localStorage.getItem(STORAGE_KEYS.LECTURES)) {
      this.set(STORAGE_KEYS.LECTURES, [
        { id: 'lec1', title: 'Chương 4: Chuẩn hóa lược đồ CSDL (1NF – BCNF)', course: 'Cơ sở dữ liệu (IT302)', type: 'Slide PDF', updated: '10/12/2026', views: 142, status: 'Đã công bố' },
        { id: 'lec2', title: 'Lab 5: Xây dựng RESTful API & Xác thực JWT', course: 'Lập trình Web (IT305)', type: 'Bài thực hành', updated: '09/12/2026', views: 98, status: 'Đã công bố' },
        { id: 'lec3', title: 'Đề cương ôn tập cuối kỳ Trí tuệ nhân tạo', course: 'Trí tuệ nhân tạo (IT404)', type: 'Đề cương', updated: '08/12/2026', views: 215, status: 'Bản nháp' },
      ]);
    }

    if (!localStorage.getItem(STORAGE_KEYS.TEACHING_SCHEDULE)) {
      this.set(STORAGE_KEYS.TEACHING_SCHEDULE, [
        { id: 'ts1', day: 'Thứ Hai', time: '07:30 - 09:30', course: 'Lập trình Web (22CT111)', room: 'A305', students: 48, atRisk: 2, attended: 45 },
        { id: 'ts2', day: 'Thứ Hai', time: '09:45 - 11:45', course: 'Cơ sở dữ liệu (22CT112)', room: 'B201', students: 52, atRisk: 4, attended: 47 },
        { id: 'ts3', day: 'Thứ Tư', time: '13:30 - 16:00', course: 'Trí tuệ nhân tạo (21CT114)', room: 'Lab I204', students: 36, atRisk: 1, attended: 35 },
        { id: 'ts4', day: 'Thứ Sáu', time: '07:30 - 10:00', course: 'Hướng dẫn Đồ án chuyên ngành', room: 'Phòng Bộ môn C1', students: 12, atRisk: 0, attended: 12 },
      ]);
    }

    if (!localStorage.getItem(STORAGE_KEYS.MEETINGS)) {
      this.set(STORAGE_KEYS.MEETINGS, [
        { id: 'mt1', title: 'Họp Bộ môn Công nghệ phần mềm — Rà soát đề thi HK1', date: '12/12/2026', time: '14:00', location: 'Phòng họp Khoa CNTT / MS Teams', type: 'Bộ môn', status: 'Sắp diễn ra' },
        { id: 'mt2', title: 'Hội đồng duyệt đề cương Khóa luận tốt nghiệp K22', date: '15/12/2026', time: '08:30', location: 'Hội trường B102', type: 'Hội đồng', status: 'Sắp diễn ra' },
        { id: 'mt3', title: 'Sinh hoạt Cố vấn học tập lớp 22CT111', date: '18/12/2026', time: '16:00', location: 'Phòng A305', type: 'Cố vấn', status: 'Đã lên lịch' },
      ]);
    }

    if (!localStorage.getItem(STORAGE_KEYS.STUDENT_REQUESTS)) {
      this.set(STORAGE_KEYS.STUDENT_REQUESTS, [
        { id: 'sr1', student: 'Nguyễn Hoàng Nam (123001122)', course: 'Cơ sở dữ liệu', reason: 'Xin phép nghỉ buổi 12/12 do trùng lịch khám sức khỏe (có giấy xác nhận)', status: 'Chờ duyệt' },
        { id: 'sr2', student: 'Trần Thảo Vy (123001489)', course: 'Lập trình Web', reason: 'Xin gia hạn nộp Lab 4 thêm 24 giờ do sự cố máy tính', status: 'Chờ duyệt' },
        { id: 'sr3', student: 'Kerry Nguyen (123001456)', course: 'Trí tuệ nhân tạo', reason: 'Đăng ký bảo vệ đồ án sớm nhóm 2', status: 'Đã duyệt' },
      ]);
    }
  },
};

/* ============================================================================
 * 3. Authentication & Unified Student Profile Hydration
 * ========================================================================== */

function getUser() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.USER);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch (e) {
    return null;
  }
}

function setUser(user) {
  if (!user || typeof user !== 'object') return false;
  const normalized = {
    id: user.id || `usr_${Date.now()}`,
    fullName: user.fullName || user.name || 'Kerry Nguyen',
    name: user.fullName || user.name || 'Kerry Nguyen',
    email: user.email || 'kerry.nguyen@lhu.edu.vn',
    university: user.university || 'Đại học Lạc Hồng',
    studentId: user.studentId || '123001456',
    major: user.major || 'Công nghệ thông tin',
    year: user.year || 'Năm 3',
    role: user.role || 'Student',
    loggedInAt: user.loggedInAt || new Date().toISOString(),
  };
  return CampusMateStore.set(STORAGE_KEYS.USER, normalized);
}

function isLoggedIn() {
  const user = getUser();
  return Boolean(user && (user.email || user.fullName || user.name));
}

function getCurrentPage() {
  const path = (window.location.pathname || '').replace(/\\/g, '/').toLowerCase();
  return path.split('/').pop() || 'index.html';
}

const LHU_STUDENT_ID_REGEX = /^1260\d{5}$/;

function isValidLhuStudentId(val) {
  return LHU_STUDENT_ID_REGEX.test(String(val || '').trim());
}

function logout() {
  try {
    localStorage.removeItem(STORAGE_KEYS.USER);
    localStorage.removeItem(STORAGE_KEYS.LECTURER_PROFILE);
    sessionStorage.clear();
  } catch (e) {
    /* ignore */
  }
  window.location.replace('login.html?logged_out=1');
}

function getInitials(name) {
  const clean = String(name || 'CM').trim();
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'CM';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function getRegisteredUsers() {
  return CampusMateStore.get(STORAGE_KEYS.USERS_DB, []);
}

function isLecturer(user) {
  const u = user || getUser();
  return Boolean(u && (u.role === 'Lecturer' || u.role === 'Staff'));
}

function getHomePageForUser(user) {
  return isLecturer(user) ? 'lecturer.html' : 'dashboard.html';
}

function getBrandLogoHTML(sizeClass = '') {
  return `<img src="assets/logo.svg" alt="UniNexo" class="cm-brand-svg ${sizeClass}" loading="eager" decoding="async">`;
}

function hydrateUserProfileUI(user) {
  const u = user || getUser();
  if (!u) return;

  const fullName = u.fullName || u.name || 'Thành viên CampusMate';
  const nameParts = fullName.trim().split(/\s+/);
  const shortName = nameParts.length > 1 ? nameParts.slice(-2).join(' ') : fullName;
  const university = u.university || 'Đại học Lạc Hồng';
  const studentId = u.studentId || 'SV2026001';
  const email = u.email || 'sinhvien@campusmate.edu.vn';
  const rolePrefix =
    u.role === 'Lecturer' ? 'Giảng viên' : u.role === 'Staff' ? 'Nhân viên' : u.role === 'Club Organizer' ? 'Chủ nhiệm CLB' : 'Sinh viên';
  const roleLabel = `${rolePrefix} - ${university}`;
  const initials = getInitials(fullName);

  document.querySelectorAll('[data-user-name], .sidebar-user-name, .profile-dropdown-name').forEach((el) => {
    el.textContent = fullName;
  });

  document.querySelectorAll('[data-user-short-name], .profile-trigger-name').forEach((el) => {
    el.textContent = shortName;
  });

  document.querySelectorAll('[data-user-university]').forEach((el) => {
    el.textContent = university;
  });

  document.querySelectorAll('[data-user-role], .sidebar-user-role, .profile-trigger-role').forEach((el) => {
    el.textContent = roleLabel;
  });

  document.querySelectorAll('[data-user-email], .profile-dropdown-email').forEach((el) => {
    el.textContent = email;
  });

  document.querySelectorAll('[data-user-id]').forEach((el) => {
    el.textContent = studentId;
  });

  document.querySelectorAll('[data-user-initials], .sidebar-user .avatar, .profile-trigger .avatar, .profile-dropdown-header .avatar, .nav-avatar').forEach((el) => {
    if (!el.querySelector('img')) {
      el.textContent = initials;
    }
  });

  // Update public landing page auth actions when logged in
  const portalGuestActions = document.querySelectorAll('.js-portal-guest-only');
  const portalUserActions = document.querySelectorAll('.js-portal-user-only');
  portalGuestActions.forEach((el) => el.classList.add('hidden'));
  portalUserActions.forEach((el) => {
    el.classList.remove('hidden');
    if (el.tagName === 'A' && el.getAttribute('href') === 'dashboard.html') {
      el.setAttribute('href', getHomePageForUser(u));
    }
  });
}

function checkAuthState() {
  CampusMateStore.ensureSeeded();

  const currentFile = getCurrentPage();
  const isProtectedByRoute = PROTECTED_PAGES.some((page) => currentFile === page.toLowerCase());

  if (isProtectedByRoute && !isLoggedIn()) {
    const redirectTarget = encodeURIComponent(currentFile + window.location.hash);
    window.location.replace(`login.html?redirect=${redirectTarget}`);
    return false;
  }

  if (isLoggedIn()) {
    hydrateUserProfileUI(getUser());
  } else {
    // Cho phép Googlebot lập chỉ mục & khách trải nghiệm các trang tính năng công khai
    document.querySelectorAll('.js-portal-guest-only').forEach((el) => el.classList.remove('hidden'));
    document.querySelectorAll('.js-portal-user-only').forEach((el) => el.classList.add('hidden'));
    document.querySelectorAll('[data-user-name], .sidebar-user-name, .profile-dropdown-name').forEach((el) => {
      el.textContent = 'Khách trải nghiệm';
    });
    document.querySelectorAll('[data-user-role], .sidebar-user-role, .profile-trigger-role').forEach((el) => {
      el.textContent = 'Chế độ xem trước • Đăng nhập để lưu';
    });
  }

  return true;
}

  if (isLoggedIn()) {
    hydrateUserProfileUI(getUser());
  } else {
    // Ensure guest view on public landing page when logged out
    document.querySelectorAll('.js-portal-guest-only').forEach((el) => el.classList.remove('hidden'));
    document.querySelectorAll('.js-portal-user-only').forEach((el) => el.classList.add('hidden'));
  }

  return true;
}

// Re-verify auth state on Back/Forward bfcache restore so logged-out users cannot return to old screens
window.addEventListener('pageshow', (e) => {
  if (e.persisted) {
    checkAuthState();
  }
});

// Global capture-phase logout handler so every [data-logout] button always exits cleanly
if (!window.__uninexoLogoutBound) {
  window.__uninexoLogoutBound = true;
  document.addEventListener(
    'click',
    (e) => {
      const btn = e.target.closest('[data-logout], .logout-btn, #logout-btn');
      if (btn) {
        e.preventDefault();
        e.stopPropagation();
        logout();
      }
    },
    true
  );
}

/* ============================================================================
 * 4. Toast Notification System (Single Shared Source)
 * ========================================================================== */

function ensureToastStyles() {
  if (document.getElementById('campusmate-toast-styles')) return;
  const style = document.createElement('style');
  style.id = 'campusmate-toast-styles';
  style.textContent = `
    #toast-container {
      position: fixed;
      top: 24px;
      right: 24px;
      z-index: 2800;
      display: flex;
      flex-direction: column;
      gap: 10px;
      max-width: 380px;
      width: calc(100% - 32px);
      pointer-events: none;
    }
    .cm-toast {
      pointer-events: auto;
      display: flex;
      align-items: flex-start;
      gap: 12px;
      padding: 13px 16px;
      border-radius: 14px;
      background-color: var(--surface, #FFFFFF);
      color: var(--text, #24344D);
      border: 1px solid var(--border, #E2E8F0);
      border-left: 4px solid #3984F5;
      box-shadow: 0 12px 32px rgba(36, 52, 77, 0.16);
      font-family: 'Inter', sans-serif;
      font-size: 0.88rem;
      line-height: 1.45;
      opacity: 0;
      transform: translateX(24px);
      transition: opacity 0.24s ease, transform 0.24s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .cm-toast.cm-toast-visible { opacity: 1; transform: translateX(0); }
    .cm-toast.cm-toast-hiding { opacity: 0; transform: translateX(28px); }
    .cm-toast-success { border-left-color: #29C6AE; }
    .cm-toast-error { border-left-color: #FF6B6B; }
    .cm-toast-warning { border-left-color: #FFD66E; }
    .cm-toast-info { border-left-color: #3984F5; }
    .cm-toast-badge {
      width: 22px; height: 22px; border-radius: 9999px;
      display: inline-flex; align-items: center; justify-content: center;
      font-size: 0.78rem; font-weight: 700; flex-shrink: 0; margin-top: 1px;
    }
    .cm-toast-success .cm-toast-badge { background: rgba(41,198,174,0.16); color: #169480; }
    .cm-toast-error .cm-toast-badge { background: rgba(255,107,107,0.16); color: #D94848; }
    .cm-toast-warning .cm-toast-badge { background: rgba(255,214,110,0.3); color: #9A6B00; }
    .cm-toast-info .cm-toast-badge { background: rgba(57,132,245,0.16); color: #2570E3; }
    .cm-toast-message { flex: 1 1 auto; word-break: break-word; }
    .cm-toast-close {
      background: none; border: none; color: var(--text-light, #718096);
      font-size: 1.1rem; line-height: 1; padding: 2px 5px; cursor: pointer; border-radius: 6px;
    }
    .cm-toast-close:hover { background-color: var(--surface-muted, #F4F8FF); color: var(--text, #24344D); }
  `;
  document.head.appendChild(style);
}

function showToast(message, type = 'success', force = false) {
  if (!message) return null;
  const settings = getSettings();
  if (!force && !settings.notifMaster && type !== 'error') {
    return null;
  }
  ensureToastStyles();

  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    container.setAttribute('aria-live', 'polite');
    document.body.appendChild(container);
  }

  const validTypes = ['success', 'error', 'info', 'warning'];
  const normType = validTypes.includes(type) ? type : 'info';
  const icons = { success: '✓', error: '✕', warning: '!', info: 'i' };

  const toast = document.createElement('div');
  toast.className = `cm-toast cm-toast-${normType}`;
  toast.setAttribute('role', normType === 'error' ? 'alert' : 'status');

  const badge = document.createElement('span');
  badge.className = 'cm-toast-badge';
  badge.textContent = icons[normType];

  const msgEl = document.createElement('div');
  msgEl.className = 'cm-toast-message';
  msgEl.textContent = String(message);

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'cm-toast-close';
  closeBtn.setAttribute('aria-label', 'Đóng thông báo');
  closeBtn.textContent = '×';

  toast.append(badge, msgEl, closeBtn);
  container.appendChild(toast);

  requestAnimationFrame(() => toast.classList.add('cm-toast-visible'));

  let dismissed = false;
  let timer = null;

  const dismiss = () => {
    if (dismissed) return;
    dismissed = true;
    clearTimeout(timer);
    toast.classList.remove('cm-toast-visible');
    toast.classList.add('cm-toast-hiding');
    setTimeout(() => {
      toast.remove();
      if (container.childElementCount === 0) container.remove();
    }, 250);
  };

  timer = setTimeout(dismiss, TOAST_DURATION_MS);
  closeBtn.addEventListener('click', dismiss);
  toast.addEventListener('mouseenter', () => clearTimeout(timer));
  toast.addEventListener('mouseleave', () => {
    if (!dismissed) timer = setTimeout(dismiss, 1400);
  });

  return toast;
}

/* ============================================================================
 * 5. Dark Mode Theme Toggle
 * ========================================================================== */

function isDarkMode() {
  return document.documentElement.getAttribute('data-theme') === 'dark';
}

function setTheme(theme) {
  const next = theme === 'dark' ? 'dark' : 'light';
  if (next === 'dark') {
    document.documentElement.setAttribute('data-theme', 'dark');
    document.documentElement.style.colorScheme = 'dark';
    document.body?.classList.add('dark-mode');
  } else {
    document.documentElement.removeAttribute('data-theme');
    document.documentElement.style.colorScheme = 'light';
    document.body?.classList.remove('dark-mode');
  }
  try {
    localStorage.setItem(STORAGE_KEYS.THEME, next);
  } catch (e) {
    /* ignore */
  }
  updateThemeButtonsUI();
}

function toggleTheme() {
  const next = isDarkMode() ? 'light' : 'dark';
  setTheme(next);
  showToast(next === 'dark' ? '🌙 Đã bật Chế độ tối dịu mắt!' : '☀️ Đã chuyển sang Chế độ sáng!', 'info', true);
}

function updateThemeButtonsUI() {
  const dark = isDarkMode();
  document.querySelectorAll('.js-theme-toggle').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(dark));
    btn.title = dark ? 'Chuyển sang chế độ sáng' : 'Bật chế độ tối';
    const icon = btn.querySelector('i');
    if (icon) {
      icon.className = dark ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
    }
    const label = btn.querySelector('.js-theme-label');
    if (label) {
      label.textContent = dark ? 'Chế độ sáng' : 'Chế độ tối';
    }
  });
}

function initThemeToggle() {
  updateThemeButtonsUI();
  if (window.__uninexoThemeBound) return;
  window.__uninexoThemeBound = true;
  document.addEventListener(
    'click',
    (e) => {
      const btn = e.target.closest('.js-theme-toggle');
      if (btn) {
        e.preventDefault();
        e.stopPropagation();
        toggleTheme();
      }
    },
    true
  );
}
// Bind theme toggle immediately so it works even before full DOMContentLoaded
initThemeToggle();

/* ============================================================================
 * 6. Navigation, Counters & Card Animations
 * ========================================================================== */

function initNavigation() {
  const header = document.querySelector('.header, .navbar');
  const navToggle = document.querySelector('.nav-toggle, [data-nav-toggle]');
  const navMenu = document.querySelector('.nav-menu, [data-nav-menu]');

  if (header) {
    const onScroll = () => {
      header.classList.toggle('scrolled', window.scrollY > HEADER_SCROLL_THRESHOLD);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  const closeMenu = () => {
    if (!navToggle || !navMenu) return;
    navToggle.classList.remove('active');
    navMenu.classList.remove('open', 'active');
    navToggle.setAttribute('aria-expanded', 'false');
  };

  if (navToggle && navMenu) {
    navToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      const open = navMenu.classList.toggle('open');
      navMenu.classList.toggle('active', open);
      navToggle.classList.toggle('active', open);
      navToggle.setAttribute('aria-expanded', String(open));
    });

    document.addEventListener('click', (e) => {
      if (navMenu.classList.contains('open') && !navMenu.contains(e.target) && !navToggle.contains(e.target)) {
        closeMenu();
      }
    });
  }

  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const id = link.getAttribute('href');
      if (!id || id === '#' || id.length < 2) return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      closeMenu();
      const offset = header ? header.offsetHeight + 16 : 24;
      const y = target.getBoundingClientRect().top + window.pageYOffset - offset;
      window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
    });
  });

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-logout], .logout-btn, #logout-btn');
    if (btn) {
      e.preventDefault();
      logout();
    }
  });
}

function initHeroCounters() {
  const counters = Array.from(document.querySelectorAll('[data-count], [data-counter], [data-target]')).filter((el) =>
    el.closest('.hero, .hero-landing, .stats-grid')
  );
  if (counters.length === 0) return;

  const animate = (el) => {
    if (el.dataset.animated === 'true') return;
    el.dataset.animated = 'true';
    const target = Number(el.dataset.count || el.dataset.target || el.dataset.counter || 0);
    const suffix = el.dataset.suffix !== undefined ? el.dataset.suffix : '+';
    if (!target) return;

    const start = performance.now();
    const duration = 1200;
    const step = (now) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased).toLocaleString('en-US') + suffix;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  if (!('IntersectionObserver' in window)) {
    counters.forEach(animate);
    return;
  }

  const obs = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animate(entry.target);
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.25 }
  );
  counters.forEach((c) => obs.observe(c));
}

function initCardAnimations() {
  // Only run gentle reveal on public landing page; skip in workspace to guarantee zero flicker
  if (document.body.classList.contains('dashboard-body') || getSettings().reduceMotion) return;
  const cards = document.querySelectorAll('.card, .feature-card');
  if (cards.length === 0 || !('IntersectionObserver' in window)) return;

  const obs = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('animate-in');
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1 }
  );
  cards.forEach((card) => obs.observe(card));
}

function initInstantPrefetch() {
  const prefetched = new Set();
  document.addEventListener('pointerenter', (e) => {
    const link = e.target.closest?.('a[href$=".html"], a[href*=".html#"]');
    if (!link) return;
    const href = link.getAttribute('href')?.split('#')[0]?.split('?')[0];
    if (!href || href.startsWith('http') || prefetched.has(href)) return;
    prefetched.add(href);
    const prefetchLink = document.createElement('link');
    prefetchLink.rel = 'prefetch';
    prefetchLink.href = href;
    document.head.appendChild(prefetchLink);
  }, true);
}

/* ============================================================================
 * 7. Unified Auth Page Controller (login.html)
 * ========================================================================== */

function evaluatePasswordStrength(password) {
  if (!password) return { level: 'empty', label: '', hint: '', percent: 0 };
  let score = 0;
  if (password.length >= 6) score += 1;
  if (password.length >= 8) score += 1;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  if (password.length < 6 || score <= 2) {
    return { level: 'weak', label: 'Yếu', hint: 'Nên dùng tối thiểu 8 ký tự, gồm chữ hoa và số', percent: 33 };
  }
  if (score <= 3) {
    return { level: 'medium', label: 'Trung bình', hint: 'Khá ổn, thêm ký tự đặc biệt để mạnh hơn', percent: 66 };
  }
  return { level: 'strong', label: 'Mạnh', hint: 'Mật khẩu an toàn cho tài khoản của bạn', percent: 100 };
}

function switchAuthTab(targetTab, preserveFeedback = false) {
  const isRegister = targetTab === 'register';
  document.querySelectorAll('.auth-tab-btn, .auth-tab').forEach((btn) => {
    const active = (btn.dataset.tab || btn.dataset.authTab) === targetTab;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-selected', String(active));
  });

  const loginPanel = document.getElementById('loginPanel');
  const registerPanel = document.getElementById('registerPanel');
  if (loginPanel) {
    loginPanel.classList.toggle('active', !isRegister);
    loginPanel.hidden = isRegister;
  }
  if (registerPanel) {
    registerPanel.classList.toggle('active', isRegister);
    registerPanel.hidden = !isRegister;
  }

  if (!preserveFeedback) {
    const feedback = document.getElementById('authFeedback');
    if (feedback) feedback.className = 'alert auth-feedback';
  }
}

function initAuthPage() {
  const loginForm = document.getElementById('loginForm') || document.getElementById('login-form');
  const registerForm = document.getElementById('registerForm') || document.getElementById('register-form');
  if (!loginForm && !registerForm) return;

  const authFeedback = document.getElementById('authFeedback');
  const authFeedbackIcon = document.getElementById('authFeedbackIcon');
  const authFeedbackText = document.getElementById('authFeedbackText');

  const showAuthFeedback = (message, type = 'info') => {
    if (!authFeedback || !authFeedbackText) {
      showToast(message, type === 'danger' ? 'error' : type);
      return;
    }
    authFeedback.className = 'alert auth-feedback show';
    if (type === 'success') {
      authFeedback.classList.add('alert-success');
      if (authFeedbackIcon) authFeedbackIcon.className = 'fa-solid fa-circle-check';
    } else if (type === 'danger' || type === 'error') {
      authFeedback.classList.add('alert-danger');
      if (authFeedbackIcon) authFeedbackIcon.className = 'fa-solid fa-circle-exclamation';
    } else {
      authFeedback.classList.add('alert-info');
      if (authFeedbackIcon) authFeedbackIcon.className = 'fa-solid fa-circle-info';
    }
    authFeedbackText.textContent = message;
  };

  const setFieldErr = (inputEl, errorId, message) => {
    const errEl = document.getElementById(errorId);
    if (inputEl && inputEl.type !== 'checkbox') {
      inputEl.classList.add('is-invalid');
      inputEl.classList.remove('is-valid');
    }
    if (errEl) {
      errEl.innerHTML = `<i class="fa-solid fa-circle-exclamation" aria-hidden="true"></i><span>${message}</span>`;
      errEl.classList.add('show');
    }
  };

  const clearFieldErr = (inputEl, errorId, markValid = false) => {
    const errEl = document.getElementById(errorId);
    if (inputEl && inputEl.type !== 'checkbox') {
      inputEl.classList.remove('is-invalid');
      inputEl.classList.toggle('is-valid', Boolean(markValid));
    }
    if (errEl) {
      errEl.textContent = '';
      errEl.classList.remove('show');
    }
  };

  const getRedirectDestination = (userObj) => {
    const params = new URLSearchParams(window.location.search);
    const target = params.get('redirect');
    if (target && /^[a-zA-Z0-9._#-]+$/.test(target)) return target;
    return getHomePageForUser(userObj);
  };

  // Role pills for Login & Register (Student vs Lecturer)
  let selectedLoginRole = 'Student';
  let selectedRegRole = 'Student';

  const loginUniSelect = document.getElementById('loginUniversity');
  const regUniSelect = document.getElementById('regUniversity');

  const syncLoginIdHint = () => {
    const emailInput = document.getElementById('loginEmail');
    const idLabel = document.getElementById('loginIdentifierLabel');
    const isLhuStu = selectedLoginRole === 'Student' && (loginUniSelect?.value || 'Đại học Lạc Hồng') === 'Đại học Lạc Hồng';
    if (idLabel) {
      idLabel.textContent = selectedLoginRole === 'Lecturer' ? 'Email hoặc Mã Giảng viên' : 'Mã sinh viên hoặc Email';
    }
    if (emailInput) {
      emailInput.placeholder =
        selectedLoginRole === 'Lecturer'
          ? 'giangvien@university.edu.vn hoặc GV-CNTT-018'
          : isLhuStu
          ? 'MSSV ĐH Lạc Hồng (126000--- / 12600---- / 1260-----) hoặc Email'
          : 'Nhập Mã số sinh viên hoặc Email trường';
    }
  };

  const syncRegIdHint = () => {
    const idLabel = document.getElementById('regIdLabel');
    const idInput = document.getElementById('regStudentId');
    const isLhuStu = selectedRegRole === 'Student' && regUniSelect?.value === 'Đại học Lạc Hồng';
    if (idLabel) idLabel.textContent = selectedRegRole === 'Lecturer' ? 'Mã Giảng viên / Khoa' : 'Mã số sinh viên';
    if (idInput) {
      idInput.placeholder =
        selectedRegRole === 'Lecturer'
          ? 'VD: GV-CNTT-018'
          : isLhuStu
          ? 'VD: 126000123 (Mẫu 1260-----)'
          : 'VD: 202400123';
    }
  };

  loginUniSelect?.addEventListener('change', syncLoginIdHint);
  regUniSelect?.addEventListener('change', syncRegIdHint);

  document.querySelectorAll('.js-login-role-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedLoginRole = btn.dataset.role || 'Student';
      document.querySelectorAll('.js-login-role-pill').forEach((b) => b.classList.toggle('active', b === btn));
      syncLoginIdHint();
    });
  });

  document.querySelectorAll('.js-reg-role-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedRegRole = btn.dataset.role || 'Student';
      document.querySelectorAll('.js-reg-role-pill').forEach((b) => b.classList.toggle('active', b === btn));
      syncRegIdHint();
    });
  });

  syncLoginIdHint();
  syncRegIdHint();

  // Show logged-out notice if redirected from logout
  if (new URLSearchParams(window.location.search).get('logged_out') === '1') {
    showAuthFeedback('Bạn đã đăng xuất hoàn toàn khỏi tài khoản.', 'info');
  }

  // Tab buttons & inline triggers
  document.querySelectorAll('.auth-tab-btn, .js-switch-tab, [data-switch-tab]').forEach((el) => {
    el.addEventListener('click', (e) => {
      const target = el.dataset.tab || el.dataset.switchTab;
      if (!target) return;
      if (el.tagName === 'A') e.preventDefault();
      switchAuthTab(target, false);
    });
  });

  // Check URL params for register tab
  const urlParams = new URLSearchParams(window.location.search);
  if (urlParams.get('tab') === 'register' || window.location.hash === '#register') {
    switchAuthTab('register', false);
  }

  // Already logged in banner check
  if (isLoggedIn() && document.getElementById('alreadyLoggedBanner')) {
    const banner = document.getElementById('alreadyLoggedBanner');
    const u = getUser();
    banner.classList.remove('hidden');
    const nameSpan = banner.querySelector('.js-logged-name');
    if (nameSpan && u) nameSpan.textContent = `${u.fullName} (${u.university})`;
  }

  // Password visibility toggles (unified selector)
  document.querySelectorAll('.js-toggle-password, .toggle-password').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.dataset.target;
      const input = targetId ? document.getElementById(targetId) : btn.closest('.input-group')?.querySelector('input');
      if (!input) return;
      const show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      btn.setAttribute('aria-pressed', String(show));
      btn.setAttribute('aria-label', show ? 'Ẩn mật khẩu' : 'Hiện mật khẩu');
      const icon = btn.querySelector('i');
      if (icon) icon.className = show ? 'fa-regular fa-eye-slash' : 'fa-regular fa-eye';
    });
  });

  // Restore remembered email
  const loginEmail = document.getElementById('loginEmail');
  const loginPassword = document.getElementById('loginPassword');
  const rememberMe = document.getElementById('rememberMe');
  try {
    const savedEmail = localStorage.getItem(STORAGE_KEYS.REMEMBER_EMAIL);
    if (savedEmail && loginEmail) {
      loginEmail.value = savedEmail;
      if (rememberMe) rememberMe.checked = true;
    }
  } catch (e) {
    /* ignore */
  }

  // Register password strength meter
  const regPassword = document.getElementById('regPassword');
  const regConfirmPassword = document.getElementById('regConfirmPassword');
  const strengthBox = document.getElementById('passwordStrength');
  const strengthLabel = document.getElementById('strengthLabel');
  const strengthHint = document.getElementById('strengthHint');

  if (regPassword) {
    regPassword.addEventListener('input', () => {
      const res = evaluatePasswordStrength(regPassword.value);
      if (strengthBox) {
        if (res.level === 'empty') {
          strengthBox.classList.remove('visible');
        } else {
          strengthBox.classList.add('visible');
          strengthBox.setAttribute('data-level', res.level);
          if (strengthLabel) strengthLabel.textContent = res.label;
          if (strengthHint) strengthHint.textContent = res.hint;
        }
      }
      clearFieldErr(regPassword, 'regPasswordError', false);
      if (regConfirmPassword && regConfirmPassword.value) {
        if (regConfirmPassword.value !== regPassword.value) {
          setFieldErr(regConfirmPassword, 'regConfirmPasswordError', 'Mật khẩu xác nhận chưa khớp.');
        } else {
          clearFieldErr(regConfirmPassword, 'regConfirmPasswordError', true);
        }
      }
    });
  }

  if (regConfirmPassword && regPassword) {
    regConfirmPassword.addEventListener('input', () => {
      if (!regConfirmPassword.value) {
        clearFieldErr(regConfirmPassword, 'regConfirmPasswordError', false);
      } else if (regConfirmPassword.value !== regPassword.value) {
        setFieldErr(regConfirmPassword, 'regConfirmPasswordError', 'Mật khẩu xác nhận chưa khớp.');
      } else {
        clearFieldErr(regConfirmPassword, 'regConfirmPasswordError', true);
      }
    });
  }

  // CAPTCHA Anti-Bot Setup for Login & Register
  const generateCaptcha = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let out = '';
    for (let i = 0; i < 5; i++) out += chars[Math.floor(Math.random() * chars.length)];
    return out;
  };

  let loginCaptchaCode = generateCaptcha();
  let regCaptchaCode = generateCaptcha();

  const loginCaptchaVisual = document.getElementById('loginCaptchaVisual');
  const loginCaptchaInput = document.getElementById('loginCaptchaInput');
  const refreshLoginCaptcha = document.getElementById('refreshLoginCaptcha');
  const regCaptchaVisual = document.getElementById('regCaptchaVisual');
  const regCaptchaInput = document.getElementById('regCaptchaInput');
  const refreshRegCaptcha = document.getElementById('refreshRegCaptcha');

  const renderLoginCaptcha = () => {
    loginCaptchaCode = generateCaptcha();
    if (loginCaptchaVisual) loginCaptchaVisual.textContent = loginCaptchaCode;
    if (loginCaptchaInput) loginCaptchaInput.value = '';
    clearFieldErr(loginCaptchaInput, 'loginCaptchaError', false);
  };

  const renderRegCaptcha = () => {
    regCaptchaCode = generateCaptcha();
    if (regCaptchaVisual) regCaptchaVisual.textContent = regCaptchaCode;
    if (regCaptchaInput) regCaptchaInput.value = '';
    clearFieldErr(regCaptchaInput, 'regCaptchaError', false);
  };

  if (loginCaptchaVisual) loginCaptchaVisual.textContent = loginCaptchaCode;
  if (regCaptchaVisual) regCaptchaVisual.textContent = regCaptchaCode;
  refreshLoginCaptcha?.addEventListener('click', renderLoginCaptcha);
  refreshRegCaptcha?.addEventListener('click', renderRegCaptcha);

  // Login Form Submit (supports both Student ID & Email, enforcing LHU format 1260-----)
  if (loginForm && loginEmail && loginPassword) {
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const identifierVal = loginEmail.value.trim();
      const passVal = loginPassword.value;
      const chosenUni = loginUniSelect?.value || 'Đại học Lạc Hồng';
      const isEmailLogin = identifierVal.includes('@');
      let valid = true;

      if (!identifierVal) {
        setFieldErr(loginEmail, 'loginEmailError', 'Vui lòng nhập Mã sinh viên hoặc Email.');
        valid = false;
      } else if (isEmailLogin && !EMAIL_REGEX.test(identifierVal)) {
        setFieldErr(loginEmail, 'loginEmailError', 'Định dạng Email chưa hợp lệ.');
        valid = false;
      } else if (!isEmailLogin && selectedLoginRole === 'Student' && chosenUni === 'Đại học Lạc Hồng' && !isValidLhuStudentId(identifierVal)) {
        setFieldErr(
          loginEmail,
          'loginEmailError',
          'Mã sinh viên Đại học Lạc Hồng phải gồm 9 chữ số theo mẫu: 126000--- / 12600---- / 1260----- (VD: 126000123).'
        );
        valid = false;
      } else if (!isEmailLogin && !/^[A-Za-z0-9_-]{4,20}$/.test(identifierVal)) {
        setFieldErr(loginEmail, 'loginEmailError', 'Mã tài khoản gồm 4–20 ký tự chữ hoặc số.');
        valid = false;
      } else {
        clearFieldErr(loginEmail, 'loginEmailError', true);
      }

      if (!passVal || passVal.length < 6) {
        setFieldErr(loginPassword, 'loginPasswordError', 'Mật khẩu cần ít nhất 6 ký tự.');
        valid = false;
      } else {
        clearFieldErr(loginPassword, 'loginPasswordError', true);
      }

      if (loginCaptchaInput) {
        const entered = loginCaptchaInput.value.trim().toUpperCase();
        if (!entered || entered !== loginCaptchaCode) {
          setFieldErr(loginCaptchaInput, 'loginCaptchaError', 'Mã CAPTCHA chống Bot chưa chính xác. Vui lòng nhập lại!');
          renderLoginCaptcha();
          valid = false;
        } else {
          clearFieldErr(loginCaptchaInput, 'loginCaptchaError', true);
        }
      }

      if (!valid) return;

      // Brute-force login protection: block for 60s after 5 failed attempts
      const LOCK_KEY = 'uninexo_login_lockout';
      const lockState = CampusMateStore.get(LOCK_KEY, { fails: 0, until: 0 });
      if (lockState.until && Date.now() < lockState.until) {
        const secs = Math.ceil((lockState.until - Date.now()) / 1000);
        showAuthFeedback(`Tài khoản đang tạm khóa do nhập sai nhiều lần. Vui lòng thử lại sau ${secs} giây!`, 'danger');
        return;
      }

      const users = getRegisteredUsers();
      const matched = users.find(
        (u) =>
          (isEmailLogin && u.email?.toLowerCase() === identifierVal.toLowerCase()) ||
          (!isEmailLogin && String(u.studentId || '').toLowerCase() === identifierVal.toLowerCase())
      );

      // If matched LHU student account has non-LHU ID, also enforce LHU student ID format
      if (
        matched &&
        (matched.role || selectedLoginRole) === 'Student' &&
        (matched.university || chosenUni) === 'Đại học Lạc Hồng' &&
        matched.studentId &&
        !isValidLhuStudentId(matched.studentId)
      ) {
        setFieldErr(
          loginEmail,
          'loginEmailError',
          'Tài khoản Sinh viên ĐH Lạc Hồng cần có MSSV theo mẫu 126000--- / 12600---- / 1260-----.'
        );
        return;
      }

      if (matched && matched.password && matched.password !== passVal) {
        const nextFails = (lockState.fails || 0) + 1;
        if (nextFails >= 5) {
          CampusMateStore.set(LOCK_KEY, { fails: 0, until: Date.now() + 60000 });
          setFieldErr(loginPassword, 'loginPasswordError', 'Nhập sai 5 lần liên tiếp! Đã khóa đăng nhập 60 giây để bảo vệ tài khoản.');
          showAuthFeedback('Đã chặn đăng nhập tạm thời trong 60 giây do nhập sai mật khẩu quá 5 lần.', 'danger');
        } else {
          CampusMateStore.set(LOCK_KEY, { fails: nextFails, until: 0 });
          setFieldErr(loginPassword, 'loginPasswordError', `Mật khẩu chưa chính xác (lần sai ${nextFails}/5).`);
          showAuthFeedback(`Thông tin đăng nhập không đúng (còn ${5 - nextFails} lần thử).`, 'danger');
        }
        renderLoginCaptcha();
        return;
      }
      CampusMateStore.set(LOCK_KEY, { fails: 0, until: 0 });

      const uni = matched?.university || chosenUni || 'Đại học Lạc Hồng';
      const resolvedRole = matched?.role || selectedLoginRole || 'Student';
      const resolvedStudentId =
        matched?.studentId ||
        (!isEmailLogin
          ? identifierVal
          : resolvedRole === 'Lecturer'
          ? 'GV-CNTT-018'
          : uni === 'Đại học Lạc Hồng'
          ? '126000123'
          : '202600123');
      const resolvedEmail = matched?.email || (isEmailLogin ? identifierVal : `${resolvedStudentId}@lhu.edu.vn`);

      const userObj = {
        id: matched?.id || `usr_${Date.now()}`,
        fullName: matched?.fullName || matched?.name || (isEmailLogin ? identifierVal.split('@')[0] : `SV ${resolvedStudentId}`),
        email: resolvedEmail,
        university: uni,
        studentId: resolvedStudentId,
        major: matched?.major || 'Công nghệ thông tin',
        year: matched?.year || (resolvedRole === 'Lecturer' ? 'Khoa CNTT' : 'Năm 3'),
        role: resolvedRole,
      };
      setUser(userObj);

      if (UNIVERSITY_GRADE_SCALES[uni]) {
        CampusMateStore.set(STORAGE_KEYS.GPA_SCALE, uni);
      }

      if (rememberMe?.checked) {
        localStorage.setItem(STORAGE_KEYS.REMEMBER_EMAIL, identifierVal);
      } else {
        localStorage.removeItem(STORAGE_KEYS.REMEMBER_EMAIL);
      }

      showAuthFeedback(
        resolvedRole === 'Lecturer'
          ? 'Đăng nhập Giảng viên thành công! Đang mở Không gian Giảng dạy...'
          : 'Đăng nhập thành công! Đang mở Không gian sinh viên...',
        'success'
      );
      showToast('Chào mừng bạn quay lại UniNexo!', 'success', true);
      setTimeout(() => {
        window.location.href = getRedirectDestination(userObj);
      }, 280);
    });
  }

  // Register Form Submit
  if (registerForm) {
    registerForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const regFullName = document.getElementById('regFullName');
      const regEmail = document.getElementById('regEmail');
      const regUniversity = document.getElementById('regUniversity');
      const regStudentId = document.getElementById('regStudentId');
      const regTerms = document.getElementById('regTerms');

      const fullNameVal = regFullName?.value.trim() || '';
      const emailVal = regEmail?.value.trim() || '';
      const uniVal = regUniversity?.value || '';
      const mssvVal = regStudentId?.value.trim() || '';
      const passVal = regPassword?.value || '';
      const confirmVal = regConfirmPassword?.value || '';
      let valid = true;

      if (fullNameVal.length < 2) {
        setFieldErr(regFullName, 'regFullNameError', 'Vui lòng nhập họ và tên.');
        valid = false;
      } else {
        clearFieldErr(regFullName, 'regFullNameError', true);
      }

      if (!EMAIL_REGEX.test(emailVal)) {
        setFieldErr(regEmail, 'regEmailError', 'Email sinh viên chưa đúng định dạng.');
        valid = false;
      } else {
        clearFieldErr(regEmail, 'regEmailError', true);
      }

      if (!uniVal) {
        setFieldErr(regUniversity, 'regUniversityError', 'Vui lòng chọn trường đại học.');
        valid = false;
      } else {
        clearFieldErr(regUniversity, 'regUniversityError', true);
      }

      if (selectedRegRole === 'Student' && uniVal === 'Đại học Lạc Hồng') {
        if (!isValidLhuStudentId(mssvVal)) {
          setFieldErr(
            regStudentId,
            'regStudentIdError',
            'Mã sinh viên Đại học Lạc Hồng phải gồm 9 chữ số theo mẫu: 126000--- / 12600---- / 1260----- (VD: 126000123).'
          );
          valid = false;
        } else {
          clearFieldErr(regStudentId, 'regStudentIdError', true);
        }
      } else if (!/^[A-Za-z0-9_-]{4,20}$/.test(mssvVal)) {
        setFieldErr(regStudentId, 'regStudentIdError', 'Mã số gồm 4–20 ký tự chữ hoặc số.');
        valid = false;
      } else {
        clearFieldErr(regStudentId, 'regStudentIdError', true);
      }

      // Enforce strong password on registration: >=8 chars, upper, lower, digit, special char
      const isStrongPass =
        passVal.length >= 8 &&
        /[A-Z]/.test(passVal) &&
        /[a-z]/.test(passVal) &&
        /[0-9]/.test(passVal) &&
        /[^A-Za-z0-9]/.test(passVal);

      if (!isStrongPass) {
        setFieldErr(
          regPassword,
          'regPasswordError',
          'Mật khẩu mạnh cần ít nhất 8 ký tự gồm chữ HOA, chữ thường, số và ký tự đặc biệt (VD: UniNexo@2026).'
        );
        valid = false;
      } else {
        clearFieldErr(regPassword, 'regPasswordError', true);
      }

      if (confirmVal !== passVal || !confirmVal) {
        setFieldErr(regConfirmPassword, 'regConfirmPasswordError', 'Mật khẩu xác nhận không khớp.');
        valid = false;
      } else {
        clearFieldErr(regConfirmPassword, 'regConfirmPasswordError', true);
      }

      if (regCaptchaInput) {
        const enteredReg = regCaptchaInput.value.trim().toUpperCase();
        if (!enteredReg || enteredReg !== regCaptchaCode) {
          setFieldErr(regCaptchaInput, 'regCaptchaError', 'Mã xác thực CAPTCHA chống Bot chưa đúng.');
          renderRegCaptcha();
          valid = false;
        } else {
          clearFieldErr(regCaptchaInput, 'regCaptchaError', true);
        }
      }

      if (regTerms && !regTerms.checked) {
        setFieldErr(regTerms, 'regTermsError', 'Bạn cần đồng ý với điều khoản sử dụng.');
        valid = false;
      } else if (regTerms) {
        clearFieldErr(regTerms, 'regTermsError', false);
      }

      if (!valid) return;

      const users = getRegisteredUsers().filter((u) => u.email?.toLowerCase() !== emailVal.toLowerCase());
      users.push({
        id: `usr_${Date.now()}`,
        fullName: fullNameVal,
        email: emailVal,
        university: uniVal,
        studentId: mssvVal,
        password: passVal,
        major: 'Công nghệ thông tin',
        year: selectedRegRole === 'Lecturer' ? 'Khoa CNTT' : 'Năm 1',
        role: selectedRegRole || 'Student',
        createdAt: new Date().toISOString(),
      });
      CampusMateStore.set(STORAGE_KEYS.USERS_DB, users);
      if (UNIVERSITY_GRADE_SCALES[uniVal]) {
        CampusMateStore.set(STORAGE_KEYS.GPA_SCALE, uniVal);
      }

      registerForm.reset();
      if (strengthBox) strengthBox.classList.remove('visible');
      if (loginEmail) loginEmail.value = emailVal;
      if (loginPassword) loginPassword.value = '';
      switchAuthTab('login', true);
      showAuthFeedback(`Đăng ký tài khoản ${selectedRegRole === 'Lecturer' ? 'Giảng viên' : 'Sinh viên'} tại ${uniVal} thành công! Vui lòng đăng nhập.`, 'success');
      showToast('Tạo tài khoản thành công!', 'success', true);
      loginPassword?.focus();
    });
  }

  // 1-Click Demo Login (Student & Lecturer) & Social Login
  const demoBtn = document.getElementById('demoLoginBtn');
  if (demoBtn) {
    demoBtn.addEventListener('click', () => {
      const studentObj = {
        id: 'usr_demo_kerry',
        fullName: 'Lê Chí Khang',
        email: '126000123@lhu.edu.vn',
        university: 'Đại học Lạc Hồng',
        studentId: '126000123',
        major: 'Công nghệ thông tin',
        year: 'Năm 3',
        role: 'Student',
      };
      setUser(studentObj);
      CampusMateStore.set(STORAGE_KEYS.GPA_SCALE, 'Đại học Lạc Hồng');
      showAuthFeedback('Đã đăng nhập tài khoản Sinh viên mẫu (Kerry Nguyen — ĐH Lạc Hồng)!', 'success');
      setTimeout(() => {
        window.location.href = getRedirectDestination(studentObj);
      }, 250);
    });
  }

  const demoLecturerBtn = document.getElementById('demoLecturerBtn');
  if (demoLecturerBtn) {
    demoLecturerBtn.addEventListener('click', () => {
      const lecObj = {
        id: 'usr_demo_lecturer',
        fullName: 'TS. Nguyễn Minh Quân',
        email: 'minhquan.gv@lhu.edu.vn',
        university: 'Đại học Lạc Hồng',
        studentId: 'GV-CNTT-018',
        major: 'Khoa Công nghệ thông tin',
        year: 'Giảng viên chính',
        role: 'Lecturer',
      };
      setUser(lecObj);
      CampusMateStore.set(STORAGE_KEYS.GPA_SCALE, 'Đại học Lạc Hồng');
      showAuthFeedback('Đã đăng nhập tài khoản Giảng viên mẫu (TS. Nguyễn Minh Quân)!', 'success');
      setTimeout(() => {
        window.location.href = 'lecturer.html';
      }, 250);
    });
  }

  document.querySelectorAll('.js-social-login').forEach((btn) => {
    btn.addEventListener('click', () => {
      const provider = btn.dataset.provider || 'Google';
      setUser({
        id: `usr_${provider.toLowerCase()}`,
        fullName: `Kerry Nguyen (${provider})`,
        email: `kerry.${provider.toLowerCase()}@lhu.edu.vn`,
        university: 'Đại học Lạc Hồng',
        studentId: '123001456',
        major: 'Công nghệ thông tin',
        year: 'Năm 3',
        role: 'Student',
      });
      showAuthFeedback(`Đang kết nối bằng ${provider}...`, 'info');
      setTimeout(() => {
        window.location.href = getRedirectDestination();
      }, 400);
    });
  });

  const forgotLink = document.getElementById('forgotPasswordLink');
  if (forgotLink && loginEmail) {
    forgotLink.addEventListener('click', (e) => {
      e.preventDefault();
      const val = loginEmail.value.trim();
      if (EMAIL_REGEX.test(val)) {
        showAuthFeedback(`Liên kết đặt lại mật khẩu đã được gửi tới ${val}.`, 'info');
      } else {
        showAuthFeedback('Vui lòng nhập email của bạn vào ô Email để nhận hướng dẫn đặt lại mật khẩu.', 'info');
        loginEmail.focus();
      }
    });
  }

  const termsLink = document.getElementById('termsLink');
  if (termsLink) {
    termsLink.addEventListener('click', (e) => {
      e.preventDefault();
      showAuthFeedback('Điều khoản CampusMate: Tôn trọng cộng đồng, bảo mật thông tin tài chính & học tập cá nhân, không đăng tin lừa đảo.', 'info');
    });
  }
}

/* ============================================================================
 * 8. Global Command Palette (Ctrl + K) & CampusMate AI Assistant
 * ========================================================================== */

function buildGlobalSearchIndex() {
  const user = getUser();
  const userUni = user?.university || 'Đại học Lạc Hồng';

  const staticItems = [
    { group: 'Trang & Phân hệ', title: 'Tổng quan Workspace', sub: 'Lịch học, tiết tiếp theo, nháp nhanh, deadline & linh vật', href: 'dashboard.html', icon: 'fa-house', keywords: 'dashboard tong quan lich hoc deadline nhap linh vat' },
    { group: 'Trang & Phân hệ', title: 'Trung tâm Học tập & GPA', sub: 'Quy đổi điểm ĐH, GPA Target, Sandbox TKB, Flashcard, Pomodoro, Trích dẫn', href: 'learning.html', icon: 'fa-graduation-cap', keywords: 'gpa tin chi sandbox thoi khoa bieu pomodoro flashcard quiz trich dan doi ten file 5 tot diem ren luyen' },
    { group: 'Học tập & GPA', title: 'Giả lập xếp thời khóa biểu (Sandbox)', sub: 'Thử đăng ký tín chỉ & cảnh báo trùng tiết', href: 'learning.html#sandbox-section', icon: 'fa-calendar-days', keywords: 'sandbox dang ky tin chi trung tiet lich tuan' },
    { group: 'Học tập & GPA', title: 'Tính điểm cần đạt cuối kỳ (10-30-60)', sub: 'Tính điểm thi cuối kỳ tối thiểu để qua môn hoặc đạt A/B+', href: 'learning.html#final-calc-section', icon: 'fa-percent', keywords: 'cuoi ky qua mon trong so diem thanh phan' },
    { group: 'Học tập & GPA', title: 'Phòng học ảo & Nhạc tập trung', sub: 'Đồng hồ Pomodoro, Lo-fi/Tiếng mưa & bạn học online', href: 'learning.html#study-room-section', icon: 'fa-headphones', keywords: 'pomodoro lo-fi tieng mua phong hoc ao streak' },
    { group: 'Học tập & GPA', title: 'Trợ thủ nộp bài & Trích dẫn APA/IEEE', sub: 'Đổi tên file chuẩn 1 chạm, đếm từ & trích dẫn tự động', href: 'learning.html#homework-tools-section', icon: 'fa-wand-magic-sparkles', keywords: 'doi ten file apa ieee trich dan dem tu tieu luan' },
    { group: 'Nghề nghiệp & CV', title: 'Trung tâm Nghề nghiệp & Xuất CV 1 chạm', sub: 'Việc làm thêm, thực tập, học bổng, Roadmap Y1-Y4 & tạo CV', href: 'career.html', icon: 'fa-briefcase', keywords: 'viec lam thuc tap hoc bong cv builder roadmap phong van' },
    { group: 'Nghề nghiệp & CV', title: 'Trợ giảng môn Lập trình Web — 50.000đ/giờ', sub: 'ĐH Lạc Hồng • Part-time linh hoạt buổi chiều', href: 'career.html#jobs', icon: 'fa-chalkboard-user', keywords: 'tro giang lap trinh web part time viec lam' },
    { group: 'Nghề nghiệp & CV', title: 'Học bổng Toàn phần & Khuyến khích học tập', sub: 'Tổng hợp học bổng POSCO, Vallet, doanh nghiệp 2026-2027', href: 'career.html#scholarships', icon: 'fa-award', keywords: 'hoc bong posco vallet toan phan' },
    { group: 'Cộng đồng & Tài liệu', title: 'Diễn đàn Sinh viên & Điểm Karma', sub: 'Hỏi đáp liên trường, đánh dấu Giải pháp hữu ích nhất', href: 'community.html#forum', icon: 'fa-comments', keywords: 'dien dan karma cau tra loi huu ich' },
    { group: 'Cộng đồng & Tài liệu', title: 'Tìm đồ thất lạc nội bộ trường (Lost & Found)', sub: `Phạm vi riêng sinh viên ${userUni}`, href: 'community.html#lost-found', icon: 'fa-magnifying-glass-location', keywords: 'tim do that lac nhat duoc mat do the sinh vien casio' },
    { group: 'Cộng đồng & Tài liệu', title: 'Ngân hàng đề thi & Bảng tin Săn tài liệu', sub: 'Lọc Trường → Khoa → Mã HP & Xem trước PDF', href: 'community.html#materials', icon: 'fa-file-pdf', keywords: 'tai lieu de thi giao trinh preview pdf san tai lieu' },
    { group: 'Cộng đồng & Tài liệu', title: 'Góc Review môn học & Giảng viên', sub: 'Độ khó, hình thức thi, cách tính điểm & kinh nghiệm ôn thi', href: 'community.html#reviews', icon: 'fa-star-half-stroke', keywords: 'review mon hoc giang vien van dap trac nghiem' },
    { group: 'Đời sống & Tài chính', title: 'Hũ sinh viên & Ghi chi tiêu 5 giây', sub: 'Nhắn tin "cơm trưa 30k", cảnh báo cháy túi, VietQR chia tiền', href: 'life.html#finance-hub', icon: 'fa-wallet', keywords: 'tai chinh hu sinh vien chay tui vietqr chia tien phong tro' },
    { group: 'Đời sống & Tài chính', title: 'Bản đồ nhà trọ 1–5km & Tìm bạn ở ghép', sub: 'Giá điện nước nhà nước, ngập nước, ghép lối sống hợp %', href: 'life.html#housing-hub', icon: 'fa-house-chimney', keywords: 'nha tro phong tro o ghep gia dien nuoc' },
    { group: 'Đời sống & Tài chính', title: 'Chợ sinh viên .edu.vn & Thuê đồ sự kiện', sub: 'Pass giáo trình, Casio, thuê áo dài/vest & Carpool về quê', href: 'life.html#market-hub', icon: 'fa-store', keywords: 'cho sinh vien pass do thue ao dai vest carpool di nho' },
    { group: 'Đời sống & Tài chính', title: 'Vòng quay Trưa nay ăn gì?', sub: 'Chọn quán cơm, bún, bánh mì 20k-35k quanh cổng trường', href: 'life.html#food-wheel-section', icon: 'fa-utensils', keywords: 'trua nay an gi com tam bun bo vong quay' },
    { group: 'Hỗ trợ & Cá nhân', title: 'Cẩm nang Tân sinh viên & Pass Wifi', sub: 'Checklist nhập học, Pass Wifi từng tòa, Giải mã phòng học', href: 'support.html#fresher-guide', icon: 'fa-wifi', keywords: 'wifi pass wifi ky hieu phong hoc tan sinh vien bhyt' },
    { group: 'Hỗ trợ & Cá nhân', title: 'Wellbeing Center & Tâm sự ẩn danh', sub: 'Nhật ký cảm xúc, hít thở 4-7-8, hỏi đáp cố vấn ẩn danh', href: 'support.html#wellbeing-hub', icon: 'fa-heart-pulse', keywords: 'wellbeing tam su an danh cam xuc stress ho tro' },
    { group: 'Hỗ trợ & Cá nhân', title: 'Hồ sơ đa trường & Phân quyền tài khoản', sub: 'Chuyển trường tham gia, xuất dữ liệu JSON, bảo mật', href: 'support.html#settings-hub', icon: 'fa-user-gear', keywords: 'cai dat ho so da truong phan quyen bao mat' },
  ];

  // Add live items from localStorage
  const tasks = CampusMateStore.get(STORAGE_KEYS.TASKS, []);
  tasks.forEach((t) => {
    staticItems.push({
      group: 'Bài tập của bạn',
      title: t.title,
      sub: `${t.subject} • ${t.completed ? 'Đã hoàn thành' : 'Chưa nộp'}`,
      href: 'dashboard.html#tasks',
      icon: 'fa-list-check',
      keywords: `bai tap deadline ${t.title} ${t.subject}`,
    });
  });

  const lostItems = CampusMateStore.get(STORAGE_KEYS.LOST_FOUND, []);
  lostItems
    .filter((i) => i.university === userUni)
    .forEach((i) => {
      staticItems.push({
        group: `Đồ thất lạc (${userUni})`,
        title: i.title,
        sub: `${i.type === 'found' ? 'Nhặt được' : 'Tìm đồ'} tại ${i.area}`,
        href: 'community.html#lost-found',
        icon: 'fa-box-open',
        keywords: `lost found do that lac ${i.title} ${i.area}`,
      });
    });

  return staticItems;
}

function answerNaturalQueryAI(query) {
  const q = query.trim().toLowerCase();
  if (!q) return null;

  const schedule = CampusMateStore.get(STORAGE_KEYS.SCHEDULE, []);
  const courses = CampusMateStore.get(STORAGE_KEYS.GPA_COURSES, []);
  const finance = CampusMateStore.get(STORAGE_KEYS.FINANCE, []);
  const budgets = CampusMateStore.get(STORAGE_KEYS.BUDGETS, { monthlyLimit: 3000000 });
  const wifiList = CampusMateStore.get(STORAGE_KEYS.WIFI_LIST, []);
  const user = getUser();

  // 1. Free afternoon / part-time schedule query
  if (q.includes('rảnh') || q.includes('buổi chiều') || q.includes('làm thêm')) {
    const dayNames = { 1: 'Thứ 2', 2: 'Thứ 3', 3: 'Thứ 4', 4: 'Thứ 5', 5: 'Thứ 6', 6: 'Thứ 7' };
    const busyAfternoons = new Set(
      schedule
        .filter((s) => parseInt(s.start.split(':')[0], 10) >= 12)
        .map((s) => s.day)
    );
    const freeDays = [1, 2, 3, 4, 5, 6].filter((d) => !busyAfternoons.has(d)).map((d) => dayNames[d]);
    return {
      title: 'Trợ lý AI CampusMate — Phân tích lịch rảnh làm thêm',
      answer: `Dựa trên thời khóa biểu hiện tại của bạn, bạn đang rảnh các buổi chiều: <strong>${freeDays.join(', ')}</strong>. Bạn có thể nhận ca Part-time từ 13:00–17:30 vào các ngày này mà không bị trùng tiết!`,
      linkText: 'Xem việc làm phù hợp lịch rảnh →',
      href: 'career.html',
    };
  }

  // 2. GPA improvement / Target calculation
  if (q.includes('cải thiện') || q.includes('tăng gpa') || q.includes('gpa') || q.includes('mục tiêu')) {
    const baseCredits = 78;
    const baseGpa = 3.45;
    let lowest = courses[0] || { name: 'Pháp luật đại cương', credits: 3, gpa4: '2.5' };
    courses.forEach((c) => {
      if (parseFloat(c.gpa4) < parseFloat(lowest.gpa4)) lowest = c;
    });
    const oldVal = parseFloat(lowest.gpa4) || 2.5;
    const newVal = 3.5;
    const gain = (((newVal - oldVal) * lowest.credits) / (baseCredits + 20)).toFixed(3);
    const neededFor36 = (((3.6 * 150) - (baseGpa * baseCredits)) / (150 - baseCredits)).toFixed(2);
    return {
      title: 'Trợ lý AI CampusMate — Mô phỏng chiến lược GPA',
      answer: `Môn thấp nhất hiện tại trong bảng của bạn là <strong>${lowest.name} (${lowest.credits} TC, ${oldVal} điểm)</strong>. Nếu học cải thiện lên <strong>B+ (3.5)</strong>, GPA tích lũy tăng thêm <strong>+${gain}</strong>. Ngoài ra, để đạt mốc Xuất sắc <strong>3.60</strong> khi tốt nghiệp (150 TC), 72 TC còn lại bạn cần trung bình <strong>${neededFor36}/4.0</strong>.`,
      linkText: 'Mở GPA Target & Mô phỏng học cải thiện →',
      href: 'learning.html#gpa-calculator',
    };
  }

  // 3. Finance / Budget remaining query
  if (q.includes('tiêu') || q.includes('tiền') || q.includes('cháy túi') || q.includes('ngân sách')) {
    const spent = finance.filter((f) => f.type === 'expense').reduce((s, f) => s + Number(f.amount || 0), 0);
    const limit = budgets.monthlyLimit || 3000000;
    const remaining = Math.max(0, limit - spent);
    const today = new Date();
    const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
    const daysLeft = Math.max(1, daysInMonth - today.getDate() + 1);
    const perDay = Math.round(remaining / daysLeft);
    return {
      title: 'Trợ lý AI CampusMate — Kiểm tra ngân sách tháng',
      answer: `Bạn đã chi <strong>${spent.toLocaleString('vi-VN')}đ</strong> / hạn mức <strong>${limit.toLocaleString('vi-VN')}đ</strong>. Còn lại <strong>${remaining.toLocaleString('vi-VN')}đ</strong> cho ${daysLeft} ngày cuối tháng (tương đương tối đa <strong>${perDay.toLocaleString('vi-VN')}đ/ngày</strong> để không bị cháy túi!).`,
      linkText: 'Mở Hũ sinh viên & Ghi chi tiêu 5 giây →',
      href: 'life.html#finance-hub',
    };
  }

  // 4. Wifi / Room code query
  if (q.includes('wifi') || q.includes('mật khẩu') || q.includes('phòng')) {
    const uni = user?.university || 'Đại học Lạc Hồng';
    const match = wifiList.find((w) => w.university === uni) || wifiList[0];
    return {
      title: `Trợ lý AI CampusMate — Tra cứu Wifi (${uni})`,
      answer: `Wifi phổ biến tại <strong>${match.area}</strong>: SSID <code>${match.ssid}</code> — Mật khẩu: <code>${match.pass}</code>. Mẹo mã phòng: <code>C2-305</code> nghĩa là Tòa C2, Tầng 3, Phòng 05.`,
      linkText: 'Tra cứu đầy đủ Wifi & Mã phòng →',
      href: 'support.html#wifi-decoder',
    };
  }

  // 5. Fallback general helpful AI hint when query looks like a question
  if (q.includes('?') || q.split(/\s+/).length >= 4) {
    return {
      title: 'Trợ lý AI CampusMate',
      answer: `Mình đã tìm trên toàn bộ hệ thống cho câu hỏi <em>"${query}"</em>. Bạn có thể thử hỏi cụ thể hơn như: <strong>"Tuần này tớ rảnh buổi chiều nào?"</strong>, <strong>"Tăng GPA khi học cải thiện?"</strong>, <strong>"Còn bao nhiêu tiền mỗi ngày?"</strong> hoặc <strong>"Pass wifi thư viện?"</strong>.`,
      linkText: 'Mở Không gian tổng quan →',
      href: 'dashboard.html',
    };
  }

  return null;
}

function initCommandPalette() {
  if (document.getElementById('cmPaletteOverlay')) return;

  const overlay = document.createElement('div');
  overlay.id = 'cmPaletteOverlay';
  overlay.className = 'cm-palette-overlay';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-label', 'Tìm kiếm toàn cục & Trợ lý AI CampusMate');

  overlay.innerHTML = `
    <div class="cm-palette">
      <div class="cm-palette-header">
        <i class="fa-solid fa-magnifying-glass"></i>
        <input type="search" id="cmPaletteInput" class="cm-palette-input" placeholder="Tìm nhanh chức năng (Tin tức, Chat lớp, Thi thử, GPA, Đồ thất lạc) hoặc hỏi AI..." autocomplete="off">
        <span class="cm-palette-kbd">ESC</span>
        <button type="button" class="cm-palette-close-btn" id="cmPaletteCloseBtn" aria-label="Đóng tìm kiếm"><i class="fa-solid fa-xmark"></i></button>
      </div>
      <div class="cm-palette-mode-bar">
        <div class="cm-palette-chips">
          <button type="button" class="cm-palette-chip" data-quick="Tin tức">📰 Tin tức &amp; 30 bài SEO</button>
          <button type="button" class="cm-palette-chip" data-quick="Chat lớp">💬 Chat Lớp/Khoa</button>
          <button type="button" class="cm-palette-chip" data-quick="Thi thử">📝 Tạo đề thi thử</button>
          <button type="button" class="cm-palette-chip" data-quick="Đồ thất lạc">🔍 Đồ thất lạc</button>
          <button type="button" class="cm-palette-chip" data-quick="Tuần này tớ rảnh buổi chiều nào để làm thêm?">✨ Rảnh chiều nào?</button>
        </div>
        <span class="text-xs text-muted">Tìm toàn hệ thống</span>
      </div>
      <div class="cm-palette-body" id="cmPaletteBody"></div>
    </div>
  `;
  document.body.appendChild(overlay);

  const input = document.getElementById('cmPaletteInput');
  const body = document.getElementById('cmPaletteBody');
  const normalizeVi = (s) =>
    String(s || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd');

  const renderResults = (query = '') => {
    const q = normalizeVi(query.trim());
    const index = buildGlobalSearchIndex();
    // Append newest features so search always finds every tool
    const extraFeatures = [
      { group: 'Tin tức & Báo chí', title: 'Kênh Tin tức Trường, Giảng viên & Khoa/Lớp', sub: 'Xem tin, thiết kế bài viết có ảnh & đường link', href: 'news.html', icon: 'fa-newspaper', keywords: 'tin tuc bao truong kenh chinh giang vien khoa lop dang bai' },
      { group: 'Tin tức & Báo chí', title: '30 Bài báo Giáo dục & Học tập chuẩn SEO', sub: 'Kiến thức học tập quan trọng do Nhà trường & GV phê duyệt', href: 'news.html#seo-articles', icon: 'fa-book-open', keywords: '30 bai bao giao duc hoc tap chuan seo phe duyet' },
      { group: 'Cộng đồng & Chat', title: 'Chat nhóm Lớp & Khoa (Messenger / Zalo)', sub: 'Trò chuyện theo lớp/khoa có phân quyền của Giảng viên', href: 'community.html#class-chat', icon: 'fa-comments', keywords: 'chat lop khoa messenger zalo phan quyen giang vien ban luan' },
      { group: 'Cộng đồng & Chat', title: 'Tìm đồ thất lạc & Nhặt được (SV & GV)', sub: 'Đăng tin tìm đồ mất hoặc báo nhặt được trong khuôn viên trường', href: 'community.html#lost-found', icon: 'fa-magnifying-glass-location', keywords: 'do that lac tim do mat nhat duoc khuon vien truong' },
      { group: 'Học tập & Thi cử', title: 'Lưu trữ Tài liệu & Tạo Đề Thi Thử từ Tài liệu', sub: 'Tải tài liệu lên để hệ thống tự sinh bài thi thử trắc nghiệm', href: 'learning.html#doc-exam-lab', icon: 'fa-file-circle-check', keywords: 'luu tru tai lieu thi thu tao de kiem tra tu tai lieu' },
      { group: 'Học tập & Thi cử', title: 'Nhắc nhở Ngày thi & Lịch học tập', sub: 'Đếm ngược ngày thi cuối kỳ, lịch ôn tập và hạn đồ án', href: 'dashboard.html#study-reminders-hub', icon: 'fa-bell-concierge', keywords: 'nhac nho ngay thi hoc tap on thi lich thi' },
      { group: 'An toàn & Bảo vệ SV', title: 'Trung tâm An toàn & Bảo vệ Sinh viên (SafeCampus)', sub: 'Chống lừa đảo, phòng chống bạo lực học đường, hỗ trợ khó khăn & y tế 24/7', href: 'safety.html', icon: 'fa-shield-heart', keywords: 'an toan bao ve sinh vien lua dao bao luc hoc duong kho khan benh tat y te khan cap' },
      { group: 'Hỗ trợ & Vai trò', title: 'Báo cáo Vấn đề lên Nhà trường', sub: 'Gửi phản ánh sự cố phòng học, Wi-Fi, học vụ cho SV & GV', href: '#report-school', icon: 'fa-flag', keywords: 'bao cao van de nha truong phan anh su co', action: 'report' },
      { group: 'Hỗ trợ & Vai trò', title: 'Chuyển giao diện Sinh viên ↔ Giảng viên', sub: 'Đăng ký xác minh tài khoản Giảng viên hoặc chuyển giao diện', href: '#switch-role', icon: 'fa-chalkboard-user', keywords: 'chuyen giao dien giang vien sinh vien dang ky', action: 'switch-role' },
    ];
    const fullIndex = [...extraFeatures, ...index];
    const aiReply = answerNaturalQueryAI(query);

    const matched = q
      ? fullIndex.filter((item) => normalizeVi(`${item.title} ${item.sub} ${item.group} ${item.keywords}`).includes(q))
      : fullIndex.slice(0, 12);

    let html = '';
    if (aiReply) {
      html += `
        <div class="cm-ai-box">
          <div class="cm-ai-box-title"><i class="fa-solid fa-robot"></i> ${aiReply.title}</div>
          <div class="cm-ai-box-text">${aiReply.answer}</div>
          <div class="mt-2"><a href="${aiReply.href}" class="text-xs font-bold">${aiReply.linkText}</a></div>
        </div>
      `;
    }

    if (matched.length === 0) {
      html += `
        <div class="cm-empty-state">
          <div class="cm-empty-icon"><i class="fa-solid fa-magnifying-glass"></i></div>
          <div class="cm-empty-title">Không tìm thấy kết quả phù hợp</div>
          <div class="cm-empty-desc">Thử từ khóa khác như: GPA, Sandbox, VietQR, Nhà trọ, Đề thi, Wifi hoặc hỏi trực tiếp AI bên trên.</div>
          <button type="button" class="btn btn-outline btn-sm" id="cmPaletteResetBtn">Xóa bộ lọc</button>
        </div>
      `;
    } else {
      const grouped = {};
      matched.forEach((item) => {
        if (!grouped[item.group]) grouped[item.group] = [];
        grouped[item.group].push(item);
      });
      Object.entries(grouped).forEach(([groupName, items]) => {
        html += `<div><div class="cm-palette-group-title">${groupName}</div>`;
        items.forEach((item) => {
          html += `
            <a href="${item.href}" class="cm-palette-item">
              <div class="cm-palette-item-left">
                <span class="cm-palette-item-icon"><i class="fa-solid ${item.icon}"></i></span>
                <div>
                  <div class="cm-palette-item-title">${item.title}</div>
                  <div class="cm-palette-item-sub">${item.sub}</div>
                </div>
              </div>
              <i class="fa-solid fa-arrow-right text-xs text-light"></i>
            </a>
          `;
        });
        html += `</div>`;
      });
    }

    body.innerHTML = html;
    const resetBtn = document.getElementById('cmPaletteResetBtn');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        input.value = '';
        renderResults('');
        input.focus();
      });
    }
  };

  const openPalette = (initialQuery = '') => {
    overlay.classList.add('open');
    input.value = initialQuery;
    renderResults(initialQuery);
    setTimeout(() => input.focus(), 60);
  };

  const closePalette = () => {
    overlay.classList.remove('open');
  };

  input.addEventListener('input', () => renderResults(input.value));

  overlay.addEventListener('click', (e) => {
    if (e.target === overlay || e.target.closest('#cmPaletteCloseBtn')) {
      closePalette();
      return;
    }
    const chip = e.target.closest('.cm-palette-chip');
    if (chip) {
      input.value = chip.dataset.quick || '';
      renderResults(input.value);
      input.focus();
      return;
    }
    const item = e.target.closest('.cm-palette-item, .cm-ai-box a');
    if (item) {
      const href = item.getAttribute('href') || '';
      closePalette();
      if (href === '#report-school') {
        e.preventDefault();
        openSchoolReportModal();
      } else if (href === '#switch-role') {
        e.preventDefault();
        openRoleSwitchModal();
      }
    }
  });

  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (overlay.classList.contains('open')) closePalette();
      else openPalette('');
    } else if (e.key === 'Escape' && overlay.classList.contains('open')) {
      closePalette();
    }
  });

  // Bind triggers: landing #searchTrigger, header search inputs or dedicated buttons
  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('#searchTrigger, .js-open-palette, .header-search-shortcut, #headerSearch .header-search-input');
    if (trigger) {
      // Keep page-local search inputs like community/learning working if they are not #headerSearch
      if (trigger.id === 'communitySearchInput' || trigger.id === 'learningSearchInput') return;
      e.preventDefault();
      openPalette(trigger.value || '');
    }
  });

  window.openCommandPalette = openPalette;
}

/* ============================================================================
 * 9. Empty State Helper & Utility Formatting
 * ========================================================================== */

function createEmptyStateHTML(title, desc, btnId = '') {
  return `
    <div class="cm-empty-state">
      <div class="cm-empty-icon"><i class="fa-regular fa-folder-open" aria-hidden="true"></i></div>
      <div class="cm-empty-title">${title}</div>
      <div class="cm-empty-desc">${desc}</div>
      ${btnId ? `<button type="button" class="btn btn-outline btn-sm" id="${btnId}"><i class="fa-solid fa-rotate-left"></i> Xóa bộ lọc</button>` : ''}
    </div>
  `;
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatVND(amount) {
  return `${Math.round(Number(amount || 0)).toLocaleString('vi-VN')}đ`;
}

/* ============================================================================
 * 9B. Floating AI Chatbot (Giao tiếp trực tiếp với Sinh viên & Giảng viên)
 * ========================================================================== */

function generateChatbotReply(rawText) {
  const q = rawText.trim().toLowerCase();
  const user = getUser();
  const lec = isLecturer(user);

  // Lecturer-focused AI intents
  if (q.includes('lịch dạy') || q.includes('giảng dạy') || q.includes('lớp hôm nay')) {
    const tSched = CampusMateStore.get(STORAGE_KEYS.TEACHING_SCHEDULE, []);
    const lines = tSched.map((s) => `• ${s.day} (${s.time}): ${s.course} — Phòng ${s.room} (${s.students} SV)`).join('<br>');
    return `📅 <strong>Lịch giảng dạy tuần này của Thầy/Cô:</strong><br>${lines}`;
  }

  if (q.includes('cuộc họp') || q.includes('họp') || q.includes('hội đồng')) {
    const meets = CampusMateStore.get(STORAGE_KEYS.MEETINGS, []);
    const lines = meets.map((m) => `• <strong>${m.date} (${m.time})</strong>: ${m.title} — ${m.location}`).join('<br>');
    return `🗓️ <strong>Các cuộc họp & hội đồng sắp tới (${meets.length}):</strong><br>${lines}`;
  }

  if (q.includes('cấm thi') || q.includes('vắng') || q.includes('điểm danh')) {
    const tSched = CampusMateStore.get(STORAGE_KEYS.TEACHING_SCHEDULE, []);
    const totalRisk = tSched.reduce((sum, s) => sum + (s.atRisk || 0), 0);
    if (lec) {
      return `⚠️ Hiện có tổng cộng <strong>${totalRisk} sinh viên</strong> đang tiệm cận ngưỡng vắng 20% ở các lớp Thầy/Cô phụ trách (nhiều nhất là lớp Cơ sở dữ liệu: 4 SV). Thầy/Cô có thể mở mục <a href="lecturer.html#teaching-schedule">Điểm danh lớp</a> để gửi cảnh báo ngay!`;
    }
    return `⚠️ Sinh viên nghỉ quá <strong>${getSettings().absenceThresholdPct}%</strong> số tiết sẽ bị cấm thi. Bạn có thể bấm nút <strong>-1 buổi nghỉ</strong> trên <a href="dashboard.html#schedule">Dashboard</a> để theo dõi an toàn nhé!`;
  }

  if (q.includes('giáo án') || q.includes('rubric') || q.includes('đề thi') || q.includes('soạn thông báo')) {
    return `📝 <strong>Gợi ý nhanh cho Giảng viên:</strong><br>• Cấu trúc Rubric đồ án chuẩn: 30% Ý tưởng & Phân tích + 40% Cài đặt & Demo + 20% Báo cáo + 10% Trả lời phản biện.<br>• Nếu cần đăng slide hoặc gửi thông báo lớp, Thầy/Cô vào <a href="lecturer.html#lectures">Quản lý Bài giảng</a> nhé!`;
  }

  if (q.includes('đơn xin') || q.includes('chờ duyệt')) {
    const reqs = CampusMateStore.get(STORAGE_KEYS.STUDENT_REQUESTS, []).filter((r) => r.status === 'Chờ duyệt');
    return `📥 Hiện có <strong>${reqs.length} yêu cầu từ sinh viên</strong> đang chờ duyệt (xin nghỉ có phép / gia hạn Lab). Xem chi tiết tại <a href="lecturer.html#grading">Duyệt yêu cầu SV</a>.`;
  }

  // Reuse smart student AI answers from Command Palette
  const paletteAns = answerNaturalQueryAI(rawText);
  if (paletteAns) {
    return `${paletteAns.answer}<br><a href="${paletteAns.href}" style="font-weight:700;">${paletteAns.linkText}</a>`;
  }

  if (q.includes('xin chào') || q.includes('chào') || q.includes('hello') || q.includes('hi')) {
    return lec
      ? `Xin chào <strong>${escapeHtml(user?.fullName || 'Thầy/Cô')}</strong>! Em là Trợ lý AI CampusMate. Em có thể tra cứu lịch giảng dạy, cuộc họp sắp tới, danh sách SV nguy cơ cấm thi hoặc gợi ý giáo án/rubric cho Thầy/Cô.`
      : `Chào <strong>${escapeHtml(user?.fullName || 'bạn')}</strong>! Mình là Trợ lý AI CampusMate. Bạn có thể hỏi mình về lịch rảnh làm thêm, mục tiêu GPA, chi tiêu cuối tháng, pass Wifi hoặc tìm đồ thất lạc nhé!`;
  }

  return lec
    ? `Em đã ghi nhận câu hỏi: <em>"${escapeHtml(rawText)}"</em>. Thầy/Cô có thể bấm các gợi ý nhanh bên dưới như <strong>Lịch dạy tuần này</strong>, <strong>Cuộc họp sắp tới</strong>, <strong>SV nguy cơ cấm thi</strong> hoặc <strong>Gợi ý Rubric</strong>.`
    : `Mình đã nhận câu hỏi: <em>"${escapeHtml(rawText)}"</em>. Bạn thử hỏi cụ thể hơn hoặc bấm các nút gợi ý nhanh như <strong>Rảnh buổi chiều nào?</strong>, <strong>Tăng GPA?</strong>, <strong>Cháy túi chưa?</strong> nhé!`;
}

function initFloatingChatbot() {
  if (document.getElementById('cmChatbotFab') || document.body.classList.contains('auth-page')) return;

  const user = getUser();
  const lec = isLecturer(user);
  const settings = getSettings();

  const fab = document.createElement('button');
  fab.id = 'cmChatbotFab';
  fab.type = 'button';
  fab.className = 'cm-chatbot-fab';
  fab.setAttribute('aria-label', 'Mở Chatbot AI CampusMate');
  fab.innerHTML = `<i class="fa-solid fa-robot"></i><span>Trợ lý AI ${lec ? 'Giảng viên' : 'CampusMate'}</span>`;
  if (!settings.showChatbot) fab.style.display = 'none';

  const panel = document.createElement('section');
  panel.id = 'cmChatbotPanel';
  panel.className = 'cm-chatbot-panel';
  panel.setAttribute('aria-label', 'Trò chuyện với Trợ lý AI CampusMate');

  const chips = lec
    ? [
        'Lịch dạy tuần này?',
        'Cuộc họp sắp tới?',
        'SV nguy cơ cấm thi?',
        'Đơn chờ duyệt?',
        'Gợi ý Rubric chấm đồ án',
      ]
    : [
        'Tuần này tớ rảnh chiều nào?',
        'Tính giúp tớ tăng GPA?',
        'Tháng này cháy túi chưa?',
        'Pass wifi thư viện?',
      ];

  panel.innerHTML = `
    <div class="cm-chatbot-header">
      <div class="flex items-center gap-2">
        <span style="width:32px;height:32px;border-radius:10px;background:rgba(255,255,255,0.2);display:inline-flex;align-items:center;justify-content:center;">
          <i class="fa-solid fa-robot"></i>
        </span>
        <div>
          <div style="font-family:var(--font-heading);font-weight:700;font-size:0.92rem;">CampusMate AI</div>
          <div style="font-size:0.72rem;opacity:0.9;">Chế độ: ${lec ? 'Giảng viên & Cán bộ' : 'Sinh viên'} • Trực tuyến</div>
        </div>
      </div>
      <div class="flex items-center gap-1">
        <button type="button" id="cmChatClearBtn" title="Xóa lịch sử trò chuyện" style="color:#fff;padding:6px;border-radius:8px;">
          <i class="fa-solid fa-trash-can"></i>
        </button>
        <button type="button" id="cmChatCloseBtn" aria-label="Đóng Chatbot" style="color:#fff;padding:6px;border-radius:8px;">
          <i class="fa-solid fa-xmark"></i>
        </button>
      </div>
    </div>
    <div class="cm-chatbot-messages" id="cmChatMessages"></div>
    <div class="cm-chat-suggestions">
      ${chips.map((c) => `<button type="button" class="cm-chat-chip" data-q="${escapeHtml(c)}">${escapeHtml(c)}</button>`).join('')}
    </div>
    <form class="cm-chatbot-form" id="cmChatForm">
      <input type="text" id="cmChatInput" placeholder="Nhập câu hỏi cho Trợ lý AI..." autocomplete="off" required>
      <button type="submit" class="btn btn-primary btn-sm" aria-label="Gửi tin nhắn"><i class="fa-solid fa-paper-plane"></i></button>
    </form>
  `;

  document.body.append(fab, panel);

  const msgBox = document.getElementById('cmChatMessages');
  const form = document.getElementById('cmChatForm');
  const input = document.getElementById('cmChatInput');

  const getWelcome = () => ({
    sender: 'bot',
    html: lec
      ? `Xin chào <strong>${escapeHtml(user?.fullName || 'Thầy/Cô')}</strong>! Em là Trợ lý AI cho Giảng viên. Em hỗ trợ kiểm tra lịch dạy, cuộc họp, đơn SV chờ duyệt và soạn học liệu.`
      : `Chào <strong>${escapeHtml(user?.fullName || 'bạn')}</strong>! Mình là Chatbot AI CampusMate. Bạn cần kiểm tra lịch rảnh, GPA, chi tiêu hay tài liệu môn học nào?`,
  });

  const renderMessages = () => {
    const hist = CampusMateStore.get(STORAGE_KEYS.CHAT_HISTORY, [getWelcome()]);
    msgBox.innerHTML = hist
      .map((m) => `<div class="cm-chat-msg ${m.sender === 'user' ? 'is-user' : 'is-bot'}">${m.html}</div>`)
      .join('');
    msgBox.scrollTop = msgBox.scrollHeight;
  };

  const sendMessage = (text) => {
    const clean = text.trim();
    if (!clean) return;
    const hist = CampusMateStore.get(STORAGE_KEYS.CHAT_HISTORY, [getWelcome()]);
    hist.push({ sender: 'user', html: escapeHtml(clean) });
    hist.push({ sender: 'bot', html: generateChatbotReply(clean) });
    CampusMateStore.set(STORAGE_KEYS.CHAT_HISTORY, hist.slice(-30));
    renderMessages();
  };

  fab.addEventListener('click', () => {
    const open = panel.classList.toggle('open');
    if (open) {
      renderMessages();
      setTimeout(() => input?.focus(), 60);
    }
  });

  document.getElementById('cmChatCloseBtn')?.addEventListener('click', () => panel.classList.remove('open'));
  document.getElementById('cmChatClearBtn')?.addEventListener('click', () => {
    CampusMateStore.set(STORAGE_KEYS.CHAT_HISTORY, [getWelcome()]);
    renderMessages();
    showToast('Đã làm mới cuộc trò chuyện với AI.', 'info');
  });

  panel.addEventListener('click', (e) => {
    const chip = e.target.closest('.cm-chat-chip');
    if (chip) sendMessage(chip.dataset.q || '');
  });

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!input) return;
    sendMessage(input.value);
    input.value = '';
  });
}

/* ============================================================================
 * 9b. Fun & Cheerful Loading Screen (with Witty Student/Lecturer Quotes)
 * ========================================================================== */

const FUN_LOADER_QUOTES = [
  { emoji: '☕', tag: 'Khởi động năng lượng', text: 'Đang pha ly cà phê sữa đá để khởi động GPA cho bạn...' },
  { emoji: '⏰', tag: 'Sức mạnh ý chí', text: 'Đang tìm lại động lực đi học tiết 1 lúc 7h sáng...' },
  { emoji: '📅', tag: 'Chiến thần xếp lịch', text: 'Sắp xếp lại thời khóa biểu sao cho đỡ trùng giờ ngủ trưa...' },
  { emoji: '🍜', tag: 'Kinh tế sinh viên', text: 'Cất giấu ví tiền cẩn thận để cuối tháng đỡ ăn mì tôm...' },
  { emoji: '🚀', tag: 'Chạy đua Deadline', text: 'Đang năn nỉ deadline lùi lại thêm 5 phút nữa...' },
  { emoji: '📚', tag: 'Ôn thi cấp tốc', text: 'Chờ xíu nha, đang tính xem cuối kỳ cần mấy điểm để qua môn...' },
  { emoji: '🎯', tag: 'Hệ tâm linh tín chỉ', text: 'Đang nâng cấp nhân phẩm trước mùa đăng ký học phần...' },
  { emoji: '🍱', tag: 'Câu hỏi muôn thuở', text: 'Đang suy nghĩ hộ bạn xem trưa nay ăn cơm sườn hay bún bò...' },
  { emoji: '📡', tag: 'Wi-Fi giảng đường', text: 'Đang kết nối Wi-Fi thư viện... hy vọng cột sóng vẫn căng đét!' },
  { emoji: '🤝', tag: 'Hội bạn cùng phòng', text: 'Đang gọi bạn cùng phòng chia tiền điện nước tháng này...' },
  { emoji: '🤖', tag: 'Trợ lý CampusMate', text: 'Đang triệu hồi Trợ lý AI CampusMate ra tiếp đón bạn...' },
  { emoji: '🎓', tag: 'Phong thái giảng đường', text: 'Đang chuẩn bị slide bài giảng và tài liệu cực cháy cho bạn...' },
  { emoji: '✨', tag: 'Chăm chỉ mỗi ngày', text: 'Đang dọn sẵn chỗ ngồi đẹp nhất ở thư viện cho bạn nè!' },
  { emoji: '🏆', tag: 'Mục tiêu học bổng', text: 'Đang nạp thêm 100% công lực cho chuỗi học tập Study Streak...' },
];

let cmLoaderTimer = null;

function getRandomFunQuote() {
  return FUN_LOADER_QUOTES[Math.floor(Math.random() * FUN_LOADER_QUOTES.length)];
}

function ensureFunLoaderEl() {
  let el = document.getElementById('cmFunLoader');
  if (!el) {
    const q = getRandomFunQuote();
    el = document.createElement('div');
    el.id = 'cmFunLoader';
    el.className = 'cm-fun-loader';
    el.setAttribute('role', 'status');
    el.setAttribute('aria-live', 'polite');
    el.innerHTML = `
      <div class="cm-fun-loader-card">
        <div class="cm-fun-loader-logo-wrap">
          <div class="cm-fun-loader-ring"></div>
          <img src="assets/logo.svg" alt="CampusMate" class="cm-fun-loader-logo">
        </div>
        <span class="cm-fun-loader-emoji" id="cmFunLoaderTag">${q.emoji} ${q.tag}</span>
        <p class="cm-fun-loader-quote" id="cmFunLoaderQuote">${q.text}</p>
        <div class="cm-fun-loader-bar"><div class="cm-fun-loader-bar-fill"></div></div>
        <div class="cm-fun-loader-hint">Chờ trong giây lát • Bấm bất kỳ đâu để bỏ qua</div>
      </div>
    `;
    el.addEventListener('click', hideFunLoader);
    document.body.appendChild(el);
  }
  return el;
}

function showFunLoader(autoHideMs) {
  const el = ensureFunLoaderEl();
  const q = getRandomFunQuote();
  const tagEl = document.getElementById('cmFunLoaderTag');
  const quoteEl = document.getElementById('cmFunLoaderQuote');
  if (tagEl) tagEl.textContent = `${q.emoji} ${q.tag}`;
  if (quoteEl) quoteEl.textContent = q.text;
  el.classList.remove('is-hidden');

  if (cmLoaderTimer) clearTimeout(cmLoaderTimer);
  if (typeof autoHideMs === 'number' && autoHideMs > 0) {
    cmLoaderTimer = setTimeout(hideFunLoader, autoHideMs);
  }
}

function hideFunLoader() {
  if (cmLoaderTimer) {
    clearTimeout(cmLoaderTimer);
    cmLoaderTimer = null;
  }
  const el = document.getElementById('cmFunLoader');
  if (el) el.classList.add('is-hidden');
}

function initFunLoader() {
  // Show the fun loading screen ONLY ONCE per browser session so navigating between features never flickers!
  try {
    if (sessionStorage.getItem('uninexo_session_loaded')) return;
    sessionStorage.setItem('uninexo_session_loaded', '1');
  } catch (e) {
    /* ignore */
  }
  const settings = getSettings();
  const initialMs = settings.reduceMotion ? 350 : 1200;
  showFunLoader(initialMs);

  window.addEventListener('pageshow', (e) => {
    if (e.persisted) hideFunLoader();
  });
}

/* ============================================================================
 * 9b-2. Horizontal Mouse Drag & Wheel Scroll for Tab Bars
 * ========================================================================== */

function initHorizontalDragScroll() {
  const containers = document.querySelectorAll('.tab-list, .subtabs-bar');
  containers.forEach((el) => {
    if (el.dataset.dragScrollInit) return;
    el.dataset.dragScrollInit = '1';

    // Mouse wheel scrolls horizontally smoothly
    el.addEventListener(
      'wheel',
      (e) => {
        if (el.scrollWidth <= el.clientWidth) return;
        if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
          e.preventDefault();
          el.scrollLeft += e.deltaY;
        }
      },
      { passive: false }
    );

    // Click-and-drag with mouse left button
    let isDown = false;
    let startX = 0;
    let startScrollLeft = 0;
    let dragged = false;

    el.addEventListener('mousedown', (e) => {
      if (e.button !== 0 || el.scrollWidth <= el.clientWidth) return;
      isDown = true;
      dragged = false;
      startX = e.pageX - el.offsetLeft;
      startScrollLeft = el.scrollLeft;
      el.classList.add('is-dragging');
    });

    window.addEventListener('mousemove', (e) => {
      if (!isDown) return;
      const x = e.pageX - el.offsetLeft;
      const walk = (x - startX) * 1.3;
      if (Math.abs(walk) > 6) dragged = true;
      el.scrollLeft = startScrollLeft - walk;
    });

    window.addEventListener('mouseup', () => {
      if (!isDown) return;
      isDown = false;
      el.classList.remove('is-dragging');
    });

    el.addEventListener(
      'click',
      (e) => {
        if (dragged) {
          e.preventDefault();
          e.stopPropagation();
          dragged = false;
        }
      },
      true
    );
  });
}

/* ============================================================================
 * 9c. 30-Minute Idle Power-Saver Mode & Cheerful Welcome Back
 * ========================================================================== */

const IDLE_TIMEOUT_MS = 30 * 60 * 1000; // 30 phút

const SLEEP_QUOTES = [
  {
    badge: '🔋 Tiết kiệm pin • 30 phút không tương tác',
    title: 'Ủa ngủ gật trên bàn phím rồi hả bạn ơi? 😴',
    text: 'CampusMate vừa đắp chăn cho ứng dụng và tạm ngưng toàn bộ tiến trình nền để tiết kiệm pin tối đa cho máy bạn đó!',
  },
  {
    badge: '🧋 Tạm nghỉ xả hơi • Chế độ Tiết kiệm pin',
    title: '30 phút im ắng quá... đi mua trà sữa quên rủ tụi mình rồi! 🤭',
    text: 'Mọi hoạt động, đồng hồ và hiệu ứng đã được tạm đóng băng như lúc tắt app. Khi nào quay lại chỉ cần chạm màn hình nha!',
  },
  {
    badge: '🌙 Ngủ đông thông minh • Bảo vệ pin',
    title: 'Máy đang nghỉ giải lao cùng bạn nè! 🔋',
    text: 'CampusMate đã chuyển sang trạng thái tiết kiệm pin siêu sâu. Đừng lo, toàn bộ dữ liệu GPA, bài tập và ghi chú vẫn an toàn 100%!',
  },
  {
    badge: '📚 Nghỉ mắt một chút • Tiết kiệm năng lượng',
    title: 'Trời ơi, có ai đi pha mì tôm 30 phút chưa về không ta? 🍜',
    text: 'Ứng dụng đã tự ngắt toàn bộ tác vụ chạy ngầm để đỡ nóng máy. Nhấn phím bất kỳ hoặc bấm nút bên dưới để đánh thức ngay!',
  },
];

const WELCOME_BACK_QUOTES = [
  {
    badge: '🎉 Đã thức dậy • Năng lượng 100%',
    title: 'A! Bạn quay lại rồi! Tụi mình nhớ bạn muốn xỉu! 😄',
    text: 'Cứ tưởng bạn đi cày rank quên luôn deadline rồi chứ! Toàn bộ chức năng đã khởi động lại mượt mà sẵn sàng phục vụ.',
  },
  {
    badge: '🚀 Chào mừng trở lại • CampusMate Ready',
    title: 'Chào mừng chiến thần trở lại bàn học! ⚡',
    text: 'Pin vừa được bảo toàn tối đa, tinh thần chắc chắn đã sảng khoái hơn rồi. Chiến tiếp mục tiêu hôm nay thôi nào!',
  },
  {
    badge: '☕ Tỉnh táo rồi đây • Sẵn sàng tiếp tục',
    title: 'Hú hồn! Tưởng bạn bỏ rơi CampusMate luôn rồi chứ! 😂',
    text: 'Mọi thứ vẫn nguyên vẹn ở đúng chỗ bạn dừng lại. Chúc bạn có một phiên làm việc/học tập thật hiệu quả và vui vẻ nhé!',
  },
];

let cmIdleTimer = null;
let cmIsPowerSaver = false;
let cmLastActivityTick = 0;

function enterPowerSaverMode() {
  if (cmIsPowerSaver) return;
  cmIsPowerSaver = true;
  if (cmIdleTimer) {
    clearTimeout(cmIdleTimer);
    cmIdleTimer = null;
  }

  // Freeze all animations & notify modules to pause intervals/timers
  document.documentElement.classList.add('cm-power-saver');
  window.dispatchEvent(new CustomEvent('campusmate:powersave', { detail: { active: true } }));

  const q = SLEEP_QUOTES[Math.floor(Math.random() * SLEEP_QUOTES.length)];
  let overlay = document.getElementById('cmPowerSaverOverlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.id = 'cmPowerSaverOverlay';
    overlay.className = 'cm-powersaver-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    document.body.appendChild(overlay);
  }

  overlay.innerHTML = `
    <div class="cm-powersaver-card">
      <div class="cm-powersaver-icon"><i class="fa-solid fa-moon"></i></div>
      <span class="cm-powersaver-badge">${q.badge}</span>
      <h2 class="cm-powersaver-title">${q.title}</h2>
      <p class="cm-powersaver-text">${q.text}</p>
      <div class="text-xs text-muted">Trạng thái: Đã tạm dừng đồng hồ, bộ đếm &amp; hiệu ứng nền</div>
      <button type="button" class="btn btn-primary btn-lg mt-2" id="cmWakeUpBtn">
        <i class="fa-solid fa-bolt"></i> Đánh thức CampusMate ngay
      </button>
    </div>
  `;

  document.getElementById('cmWakeUpBtn')?.addEventListener('click', wakeFromPowerSaver);
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) wakeFromPowerSaver();
  });
}

function wakeFromPowerSaver() {
  if (!cmIsPowerSaver) return;
  cmIsPowerSaver = false;
  document.documentElement.classList.remove('cm-power-saver');
  window.dispatchEvent(new CustomEvent('campusmate:powersave', { detail: { active: false } }));

  const w = WELCOME_BACK_QUOTES[Math.floor(Math.random() * WELCOME_BACK_QUOTES.length)];
  const overlay = document.getElementById('cmPowerSaverOverlay');
  if (overlay) {
    overlay.innerHTML = `
      <div class="cm-powersaver-card">
        <div class="cm-powersaver-icon welcome"><i class="fa-solid fa-face-laugh-beam"></i></div>
        <span class="cm-powersaver-badge welcome">${w.badge}</span>
        <h2 class="cm-powersaver-title">${w.title}</h2>
        <p class="cm-powersaver-text">${w.text}</p>
        <button type="button" class="btn btn-secondary btn-lg mt-2" id="cmCloseWelcomeBtn">
          <i class="fa-solid fa-rocket"></i> Tiếp tục ngay thôi!
        </button>
      </div>
    `;
    const closeWelcome = () => {
      overlay.remove();
      resetIdleTimer();
    };
    document.getElementById('cmCloseWelcomeBtn')?.addEventListener('click', closeWelcome);
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closeWelcome();
    });
    setTimeout(() => {
      if (document.getElementById('cmPowerSaverOverlay') && !cmIsPowerSaver) closeWelcome();
    }, 5500);
  } else {
    resetIdleTimer();
  }
}

function resetIdleTimer() {
  if (cmIsPowerSaver) return;
  const now = Date.now();
  if (now - cmLastActivityTick < 1500) return; // Lightweight throttle
  cmLastActivityTick = now;
  if (cmIdleTimer) clearTimeout(cmIdleTimer);
  cmIdleTimer = setTimeout(enterPowerSaverMode, IDLE_TIMEOUT_MS);
}

function initIdlePowerSaver() {
  const page = getCurrentPage();
  if (page === 'login.html') return;

  ['mousemove', 'mousedown', 'keydown', 'scroll', 'touchstart'].forEach((evt) => {
    window.addEventListener(
      evt,
      () => {
        if (cmIsPowerSaver) {
          if (evt === 'keydown' || evt === 'mousedown' || evt === 'touchstart') {
            wakeFromPowerSaver();
          }
          return;
        }
        resetIdleTimer();
      },
      { passive: true }
    );
  });

  cmLastActivityTick = 0;
  resetIdleTimer();
}

/* ============================================================================
 * 9d. Global Modals: School Problem Report & Student -> Lecturer Switcher
 * ========================================================================== */

function openSchoolReportModal() {
  const user = getUser() || { fullName: 'Kerry Nguyen', university: 'Đại học Lạc Hồng', role: 'Student' };
  let modal = document.getElementById('cmSchoolReportModal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'cmSchoolReportModal';
    modal.className = 'modal-overlay';
    modal.innerHTML = `
      <div class="modal modal-lg">
        <div class="modal-header">
          <h2 class="modal-title"><i class="fa-solid fa-flag text-accent"></i> Báo cáo Vấn đề lên Nhà trường</h2>
          <button type="button" class="modal-close" id="closeSchoolReportModal" aria-label="Đóng"><i class="fa-solid fa-xmark"></i></button>
        </div>
        <form id="cmSchoolReportForm">
          <div class="modal-body flex flex-col gap-3">
            <div class="alert alert-info" style="font-size:0.84rem;">
              <i class="fa-solid fa-building-columns"></i>
              <div>Gửi trực tiếp tới Ban Giám hiệu / Phòng chức năng của <strong id="cmReportUniName"></strong> với vai trò <strong id="cmReportRoleLabel"></strong>.</div>
            </div>
            <div class="grid-2" style="gap:10px;">
              <div class="form-group m-0">
                <label class="form-label text-xs" for="cmRepCategory">Nhóm vấn đề</label>
                <select id="cmRepCategory" class="form-select">
                  <option value="Cơ sở vật chất (Máy chiếu, Điều hòa, Wi-Fi)">Cơ sở vật chất (Máy chiếu, Điều hòa, Wi-Fi)</option>
                  <option value="Học vụ, Điểm số & Đăng ký tín chỉ">Học vụ, Điểm số &amp; Đăng ký tín chỉ</option>
                  <option value="An ninh, Mất đồ & Ký túc xá">An ninh, Mất đồ &amp; Ký túc xá</option>
                  <option value="Góp ý Giảng dạy & Dịch vụ trường">Góp ý Giảng dạy &amp; Dịch vụ trường</option>
                  <option value="Hỗ trợ Khẩn cấp (Y tế / Tâm lý)">Hỗ trợ Khẩn cấp (Y tế / Tâm lý)</option>
                </select>
              </div>
              <div class="form-group m-0">
                <label class="form-label text-xs" for="cmRepPriority">Mức độ ưu tiên</label>
                <select id="cmRepPriority" class="form-select">
                  <option value="Bình thường">🟢 Bình thường (Xử lý trong 48h)</option>
                  <option value="Cần xử lý sớm">🟡 Cần xử lý sớm (Trong 24h)</option>
                  <option value="Khẩn cấp">🔴 Khẩn cấp (Ưu tiên ngay)</option>
                </select>
              </div>
            </div>
            <div class="form-group m-0">
              <label class="form-label text-xs" for="cmRepLocation">Vị trí / Phòng học / Mã lớp liên quan</label>
              <input type="text" id="cmRepLocation" class="form-control" placeholder="VD: Phòng B304 - Cơ sở 1, hoặc Thư viện tầng 2..." required>
            </div>
            <div class="form-group m-0">
              <label class="form-label text-xs" for="cmRepDetail">Mô tả chi tiết vấn đề</label>
              <textarea id="cmRepDetail" class="form-textarea" style="min-height:90px;" placeholder="Trình bày cụ thể sự cố hoặc đề xuất để nhà trường tiếp nhận và xử lý nhanh nhất..." required></textarea>
            </div>
            <label class="form-check text-xs">
              <input type="checkbox" id="cmRepAnon">
              <span>Gửi báo cáo ở chế độ ẩn danh với đơn vị liên quan</span>
            </label>
            <div id="cmRecentReportsBox" class="mt-1"></div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-outline-neutral" id="cancelSchoolReportBtn">Đóng</button>
            <button type="submit" class="btn btn-accent"><i class="fa-solid fa-paper-plane"></i> Gửi báo cáo lên Trường</button>
          </div>
        </form>
      </div>
    `;
    document.body.appendChild(modal);

    const closeM = () => modal.classList.remove('open');
    document.getElementById('closeSchoolReportModal')?.addEventListener('click', closeM);
    document.getElementById('cancelSchoolReportBtn')?.addEventListener('click', closeM);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeM();
    });

    document.getElementById('cmSchoolReportForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const u = getUser() || user;
      const cat = document.getElementById('cmRepCategory')?.value || 'Cơ sở vật chất';
      const prio = document.getElementById('cmRepPriority')?.value || 'Bình thường';
      const loc = document.getElementById('cmRepLocation')?.value.trim() || '';
      const detail = document.getElementById('cmRepDetail')?.value.trim() || '';
      const anon = Boolean(document.getElementById('cmRepAnon')?.checked);
      if (!loc || !detail) return;

      const reports = CampusMateStore.get(STORAGE_KEYS.SCHOOL_REPORTS, []);
      const reportObj = {
        id: `RP-${Math.floor(1000 + Math.random() * 9000)}`,
        category: cat,
        priority: prio,
        location: loc,
        detail,
        sender: anon ? `Ẩn danh (${isLecturer(u) ? 'Giảng viên' : 'Sinh viên'})` : `${u.fullName} (${isLecturer(u) ? 'Giảng viên' : 'Sinh viên'})`,
        university: u.university || 'Đại học Lạc Hồng',
        status: 'Đã chuyển Nhà trường',
        createdAt: new Date().toLocaleDateString('vi-VN'),
      };
      reports.unshift(reportObj);
      CampusMateStore.set(STORAGE_KEYS.SCHOOL_REPORTS, reports);

      // Also sync to support tickets list so it appears in support.html
      const tickets = CampusMateStore.get(STORAGE_KEYS.TICKETS, []);
      tickets.unshift({
        id: reportObj.id,
        category: `Báo cáo Trường • ${prio}`,
        subject: `[${loc}] ${cat} — ${detail.slice(0, 60)}`,
        status: reportObj.status,
        createdAt: reportObj.createdAt,
      });
      CampusMateStore.set(STORAGE_KEYS.TICKETS, tickets);

      e.target.reset();
      showToast(`Đã gửi phiếu báo cáo [${reportObj.id}] lên ${reportObj.university}!`, 'success', true);
      renderRecentReportsInModal();
    });
  }

  const renderRecentReportsInModal = () => {
    const box = document.getElementById('cmRecentReportsBox');
    if (!box) return;
    const reports = CampusMateStore.get(STORAGE_KEYS.SCHOOL_REPORTS, []).slice(0, 3);
    if (!reports.length) {
      box.innerHTML = '';
      return;
    }
    box.innerHTML = `
      <div class="text-xs font-semibold text-muted mb-2">Phiếu báo cáo gần đây của bạn:</div>
      <div class="mini-list">
        ${reports
          .map(
            (r) => `
          <div class="mini-list-item" style="padding:8px 10px;">
            <div>
              <div class="mini-list-title" style="font-size:0.82rem;">[${r.id}] ${escapeHtml(r.category)}</div>
              <div class="mini-list-sub" style="font-size:0.74rem;">📍 ${escapeHtml(r.location)} • ${escapeHtml(r.priority)} • ${r.createdAt}</div>
            </div>
            <span class="badge badge-secondary" style="font-size:0.7rem;">${escapeHtml(r.status)}</span>
          </div>
        `
          )
          .join('')}
      </div>
    `;
  };

  const uniEl = document.getElementById('cmReportUniName');
  const roleEl = document.getElementById('cmReportRoleLabel');
  if (uniEl) uniEl.textContent = user.university || 'Đại học Lạc Hồng';
  if (roleEl) roleEl.textContent = isLecturer(user) ? 'Giảng viên' : 'Sinh viên';
  renderRecentReportsInModal();
  modal.classList.add('open');
}

function openRoleSwitchModal() {
  const user = getUser();
  if (!user) {
    window.location.replace('login.html');
    return;
  }

  // If already Lecturer -> quick toggle back to Student view
  if (isLecturer(user)) {
    const stuUser = {
      ...user,
      role: 'Student',
    };
    setUser(stuUser);
    showToast('Đã chuyển sang giao diện Sinh viên!', 'info', true);
    setTimeout(() => {
      window.location.href = 'dashboard.html';
    }, 180);
    return;
  }

  // If Student already registered Lecturer profile -> switch immediately!
  const existingLec = CampusMateStore.get(STORAGE_KEYS.LECTURER_PROFILE, null);
  if (existingLec && existingLec.email) {
    setUser({ ...existingLec, role: 'Lecturer' });
    showToast(`Chào mừng ${existingLec.fullName}! Đang mở Không gian Giảng viên...`, 'success', true);
    setTimeout(() => {
      window.location.href = 'lecturer.html';
    }, 180);
    return;
  }

  // Otherwise open mandatory Lecturer Registration Modal (with CAPTCHA stored on modal.dataset)
  let modal = document.getElementById('cmLecturerRegModal');
  const genSwitchCaptcha = (mEl) => {
    const target = mEl || document.getElementById('cmLecturerRegModal');
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let s = '';
    for (let i = 0; i < 5; i++) s += chars[Math.floor(Math.random() * chars.length)];
    if (target) target.dataset.captcha = s;
    const vis = document.getElementById('cmSwitchCaptchaVisual');
    if (vis) vis.textContent = s;
  };

  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'cmLecturerRegModal';
    modal.className = 'modal-overlay';
    modal.innerHTML = `
      <div class="modal">
        <div class="modal-header">
          <h2 class="modal-title"><i class="fa-solid fa-chalkboard-user text-primary"></i> Đăng ký Chuyển sang Giao diện Giảng viên</h2>
          <button type="button" class="modal-close" id="closeLecRegModal" aria-label="Đóng"><i class="fa-solid fa-xmark"></i></button>
        </div>
        <form id="cmLecturerRegForm">
          <div class="modal-body flex flex-col gap-3">
            <div class="alert alert-warning" style="font-size:0.84rem;">
              <i class="fa-solid fa-shield-halved"></i>
              <div>Để chuyển từ tài khoản <strong>Sinh viên</strong> sang <strong>Giảng viên</strong>, bạn cần đăng ký và xác minh thông tin Giảng viên trước khi truy cập không gian giảng dạy.</div>
            </div>
            <div class="grid-2" style="gap:10px;">
              <div class="form-group m-0">
                <label class="form-label text-xs" for="lecRegTitle">Học hàm / Danh xưng</label>
                <select id="lecRegTitle" class="form-select">
                  <option value="ThS.">ThS. (Thạc sĩ)</option>
                  <option value="TS.">TS. (Tiến sĩ)</option>
                  <option value="PGS.TS.">PGS.TS.</option>
                  <option value="GV.">GV. (Giảng viên)</option>
                </select>
              </div>
              <div class="form-group m-0">
                <label class="form-label text-xs" for="lecRegCode">Mã Giảng viên</label>
                <input type="text" id="lecRegCode" class="form-control" placeholder="VD: GV-CNTT-026" required>
              </div>
            </div>
            <div class="form-group m-0">
              <label class="form-label text-xs" for="lecRegFullName">Họ và tên Giảng viên</label>
              <input type="text" id="lecRegFullName" class="form-control" required>
            </div>
            <div class="grid-2" style="gap:10px;">
              <div class="form-group m-0">
                <label class="form-label text-xs" for="lecRegFaculty">Khoa / Bộ môn</label>
                <input type="text" id="lecRegFaculty" class="form-control" value="Khoa Công nghệ thông tin" required>
              </div>
              <div class="form-group m-0">
                <label class="form-label text-xs" for="lecRegEmail">Email công vụ (.edu.vn)</label>
                <input type="email" id="lecRegEmail" class="form-control" placeholder="giangvien@lhu.edu.vn" required>
              </div>
            </div>
            <div class="cm-captcha-box">
              <div class="cm-captcha-top">
                <div class="cm-captcha-visual" id="cmSwitchCaptchaVisual">CM92K</div>
                <button type="button" class="btn btn-outline-neutral btn-sm" id="cmRefreshSwitchCaptcha"><i class="fa-solid fa-arrows-rotate"></i></button>
              </div>
              <input type="text" id="cmSwitchCaptchaInput" class="form-control" placeholder="Nhập mã CAPTCHA chống Bot ở trên..." autocomplete="off" required>
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-outline-neutral" id="cancelLecRegBtn">Hủy</button>
            <button type="submit" class="btn btn-primary"><i class="fa-solid fa-check-circle"></i> Đăng ký &amp; Chuyển sang Giảng viên</button>
          </div>
        </form>
      </div>
    `;
    document.body.appendChild(modal);

    const closeM = () => modal.classList.remove('open');
    document.getElementById('closeLecRegModal')?.addEventListener('click', closeM);
    document.getElementById('cancelLecRegBtn')?.addEventListener('click', closeM);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeM();
    });
    document.getElementById('cmRefreshSwitchCaptcha')?.addEventListener('click', () => genSwitchCaptcha(modal));

    document.getElementById('cmLecturerRegForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const capIn = document.getElementById('cmSwitchCaptchaInput')?.value.trim().toUpperCase();
      const expectedCap = modal.dataset.captcha || '';
      if (!capIn || capIn !== expectedCap) {
        showToast('Mã CAPTCHA chống Bot chưa chính xác! Vui lòng nhập lại.', 'error', true);
        genSwitchCaptcha(modal);
        return;
      }
      const title = document.getElementById('lecRegTitle')?.value || 'ThS.';
      const code = document.getElementById('lecRegCode')?.value.trim();
      const rawName = document.getElementById('lecRegFullName')?.value.trim();
      const faculty = document.getElementById('lecRegFaculty')?.value.trim();
      const email = document.getElementById('lecRegEmail')?.value.trim();
      if (!code || !rawName || !EMAIL_REGEX.test(email)) {
        showToast('Vui lòng nhập đầy đủ Mã GV, Họ tên và Email hợp lệ.', 'error', true);
        return;
      }

      const fullName = rawName.startsWith(title) ? rawName : `${title} ${rawName}`;
      const curUser = getUser() || user;
      const lecObj = {
        ...curUser,
        fullName,
        email,
        studentId: code,
        major: faculty,
        year: faculty,
        role: 'Lecturer',
        lecturerVerified: true,
      };
      CampusMateStore.set(STORAGE_KEYS.LECTURER_PROFILE, lecObj);
      setUser(lecObj);
      closeM();
      showToast(`Đăng ký tài khoản Giảng viên (${fullName}) thành công! Đang chuyển giao diện...`, 'success', true);
      setTimeout(() => {
        window.location.href = 'lecturer.html';
      }, 250);
    });
  }

  const nameIn = document.getElementById('lecRegFullName');
  const emailIn = document.getElementById('lecRegEmail');
  const capField = document.getElementById('cmSwitchCaptchaInput');
  if (nameIn && !nameIn.value) nameIn.value = user.fullName || '';
  if (emailIn && !emailIn.value) emailIn.value = user.email || '';
  if (capField) capField.value = '';
  genSwitchCaptcha(modal);
  modal.classList.add('open');
}

function initGlobalActionTriggers() {
  document.addEventListener(
    'click',
    (e) => {
      const repBtn = e.target.closest('.js-open-school-report, a[href="#report-school"]');
      if (repBtn) {
        e.preventDefault();
        e.stopPropagation();
        document.getElementById('dashboardSidebar')?.classList.remove('open');
        document.getElementById('sidebarOverlay')?.classList.remove('active');
        openSchoolReportModal();
        return;
      }
      const switchBtn = e.target.closest('.js-switch-role, a[href="#switch-role"]');
      if (switchBtn) {
        e.preventDefault();
        e.stopPropagation();
        document.getElementById('dashboardSidebar')?.classList.remove('open');
        document.getElementById('sidebarOverlay')?.classList.remove('active');
        openRoleSwitchModal();
      }
    },
    true
  );
}

/* ============================================================================
 * 10. App Bootstrap
 * ========================================================================== */

function initCampusMate() {
  if (!checkAuthState()) return;
  const safeRun = (fn) => {
    try {
      fn();
    } catch (err) {
      console.error('[UniNexo Init Error]', err);
    }
  };
  safeRun(applySettingsToDOM);
  safeRun(initFunLoader);
  safeRun(initHorizontalDragScroll);
  safeRun(initIdlePowerSaver);
  safeRun(initGlobalActionTriggers);
  safeRun(initThemeToggle);
  safeRun(initNavigation);
  safeRun(initHeroCounters);
  safeRun(initCardAnimations);
  safeRun(initInstantPrefetch);
  safeRun(initAuthPage);
  safeRun(initCommandPalette);
  safeRun(initFloatingChatbot);
}

document.addEventListener('DOMContentLoaded', initCampusMate);

window.getUser = getUser;
window.setUser = setUser;
window.isLoggedIn = isLoggedIn;
window.logout = logout;
window.showToast = showToast;
window.CampusMate = Object.freeze({
  STORAGE_KEYS,
  DEFAULT_SETTINGS,
  UNIVERSITY_GRADE_SCALES,
  Store: CampusMateStore,
  getUser,
  setUser,
  isLoggedIn,
  isLecturer,
  getHomePageForUser,
  getBrandLogoHTML,
  getSettings,
  saveSettings,
  applySettingsToDOM,
  logout,
  getInitials,
  hydrateUserProfileUI,
  showToast,
  toggleTheme,
  setTheme,
  isDarkMode,
  evaluatePasswordStrength,
  switchAuthTab,
  createEmptyStateHTML,
  escapeHtml,
  formatVND,
  showFunLoader,
  hideFunLoader,
  enterPowerSaverMode,
  wakeFromPowerSaver,
  openSchoolReportModal,
  openRoleSwitchModal,
});
