/**
 * ============================================================================
 * CampusMate — Campus News Channels & 30 SEO Education Articles (news.html)
 * ============================================================================
 * Features:
 * - Multi-channel Campus News: Main (All), Lecturer & Staff Only, Faculty & Class
 * - Article Designer for School/Lecturers (rich formatting, image URL/upload, links)
 * - 30 Built-in SEO-structured Education & Learning Articles (approved by School/Lecturers)
 * - Approval Queue where Lecturers/School approve or reject submitted articles
 * ============================================================================
 */

'use strict';

(function () {
  const CM = window.CampusMate;
  if (!CM) return;

  const { STORAGE_KEYS, Store, getUser, isLecturer, showToast, escapeHtml, createEmptyStateHTML } = CM;

  const CHANNEL_META = {
    main: {
      name: 'Kênh Chính Toàn trường',
      desc: 'Thông báo chính thức dành cho toàn thể Nhà trường, Giảng viên, Nhân viên và Sinh viên.',
      badge: 'badge-primary',
    },
    staff: {
      name: 'Nội bộ Giảng viên & Nhân viên',
      desc: 'Kênh thông tin nội bộ dành riêng cho Ban Giám hiệu, Giảng viên và Nhân viên trường.',
      badge: 'badge-lavender',
    },
    'faculty-it': {
      name: 'Khoa Công nghệ thông tin',
      desc: 'Tin tức học thuật, cuộc thi lập trình, đồ án và thực tập doanh nghiệp của Khoa CNTT.',
      badge: 'badge-secondary',
    },
    'faculty-econ': {
      name: 'Khoa Kinh tế & Quản trị',
      desc: 'Hội thảo tài chính, cuộc thi khởi nghiệp và thông báo học phần Khoa Kinh tế.',
      badge: 'badge-highlight',
    },
    'class-22ct111': {
      name: 'Lớp 22CT111 (Lập trình Web)',
      desc: 'Kênh thông báo riêng của lớp học phần: lịch bù, nộp bài tập lớn và tài liệu thực hành.',
      badge: 'badge-accent',
    },
  };

  const DEFAULT_CHANNEL_NEWS = [
    {
      id: 'cn_1',
      channel: 'main',
      category: 'Thông báo Nhà trường',
      title: 'Kế hoạch tổ chức Tuần lễ Học thuật & Ngày hội Việc làm Sinh viên 2026',
      summary: 'Hơn 45 doanh nghiệp công nghệ và tài chính sẽ trực tiếp phỏng vấn thực tập và trao 30 suất học bổng tài năng.',
      body: '### Thời gian & Địa điểm\nSự kiện diễn ra từ **08:00 – 16:30 ngày 20/12/2026** tại Hội trường lớn Cơ sở 1.\n### Quyền lợi tham gia\n• Sinh viên được cộng **+10 điểm rèn luyện** học kỳ.\n• Mang theo CV xuất từ CampusMate để phỏng vấn trực tiếp tại gian hàng.\n• Giảng viên các khoa hỗ trợ cố vấn định hướng nghề nghiệp tại sảnh A.',
      author: 'Phòng Công tác Sinh viên (Nhà trường)',
      authorRole: 'Lecturer',
      date: '12/12/2026',
      imageUrl: '',
      linkUrl: 'career.html',
      linkLabel: 'Xem danh sách Doanh nghiệp & Học bổng',
      gradient: 'linear-gradient(135deg, #3984F5, #29C6AE)',
    },
    {
      id: 'cn_2',
      channel: 'staff',
      category: 'Thông báo Nội bộ GV',
      title: 'Hướng dẫn cập nhật chuẩn đầu ra & Rubric đánh giá Đồ án học kỳ I (2026–2027)',
      summary: 'Đề nghị Quý Thầy/Cô hoàn tất nhập điểm quá trình và rà soát danh sách sinh viên đủ điều kiện dự thi trước ngày 18/12.',
      body: '### Nội dung trọng tâm cho Giảng viên & Nhân viên\n• Rà soát tỷ lệ chuyên cần của sinh viên (ngưỡng cảnh báo nghỉ quá 20%).\n• Họp Hội đồng chuyên môn Khoa lúc **14:00 Thứ 5** tại Phòng họp A301.\n• Các đơn xin nghỉ phép hoặc gia hạn đồ án được xử lý trực tiếp trên mục **Duyệt đơn SV** của CampusMate.',
      author: 'Phòng Đào tạo & Đảm bảo chất lượng',
      authorRole: 'Lecturer',
      date: '12/12/2026',
      imageUrl: '',
      linkUrl: 'lecturer.html#grading',
      linkLabel: 'Mở trang Duyệt đơn & Chấm điểm',
      gradient: 'linear-gradient(135deg, #6E54CE, #3984F5)',
    },
    {
      id: 'cn_3',
      channel: 'faculty-it',
      category: 'Khoa CNTT',
      title: 'Mở đăng ký Cuộc thi Hackathon Sinh viên Liên trường 2026 — Giải thưởng 50 triệu đồng',
      summary: 'Chủ đề năm nay: Ứng dụng AI & Web hiện đại hỗ trợ đời sống học đường và giáo dục thông minh.',
      body: '### Thể lệ đăng ký\n• Mỗi đội gồm 3–4 sinh viên (có thể ghép nhóm liên trường trên CampusMate).\n• Giảng viên Khoa CNTT sẽ cố vấn kỹ thuật trong 48 giờ thi đấu.\n• Hạn chót nộp ý tưởng: **25/12/2026**.',
      author: 'TS. Nguyễn Minh Quân — Khoa CNTT',
      authorRole: 'Lecturer',
      date: '11/12/2026',
      imageUrl: '',
      linkUrl: 'community.html#tab-groups',
      linkLabel: 'Tìm đồng đội ghép nhóm ngay',
      gradient: 'linear-gradient(135deg, #29C6AE, #0EA5E9)',
    },
    {
      id: 'cn_4',
      channel: 'faculty-econ',
      category: 'Khoa Kinh tế',
      title: 'Workshop: Phân tích dữ liệu tài chính bằng Excel & Power BI cho sinh viên Kinh tế',
      summary: 'Chuyên gia phân tích dữ liệu hướng dẫn thực hành trực tiếp trên báo cáo tài chính thực tế.',
      body: '### Nội dung Workshop\n• Xây dựng Dashboard doanh thu & dòng tiền trong 45 phút.\n• Tặng bộ template mẫu và chứng nhận tham gia cho sinh viên đăng ký sớm.',
      author: 'ThS. Lê Thị Hồng Nhung — Khoa Kinh tế',
      authorRole: 'Lecturer',
      date: '10/12/2026',
      imageUrl: '',
      linkUrl: 'learning.html',
      linkLabel: 'Xem tài liệu chuẩn bị',
      gradient: 'linear-gradient(135deg, #F59E0B, #FF906F)',
    },
    {
      id: 'cn_5',
      channel: 'class-22ct111',
      category: 'Thông báo Lớp 22CT111',
      title: 'Lịch bảo vệ thử Đồ án Lập trình Web & Danh sách chia ca báo cáo nhóm',
      summary: 'Các nhóm kiểm tra lại link Demo và chuẩn bị file báo cáo đúng cú pháp MSSV_HoTen_MonHoc.pdf.',
      body: '### Lưu ý trước buổi bảo vệ\n• Nhóm 1–5 báo cáo ca sáng (07:30 – 10:00 tại Lab 3).\n• Nhóm 6–10 báo cáo ca chiều (13:30 – 16:00 tại Lab 3).\n• Đảm bảo trang web chạy mượt trên cả điện thoại và laptop.',
      author: 'TS. Nguyễn Minh Quân',
      authorRole: 'Lecturer',
      date: '12/12/2026',
      imageUrl: '',
      linkUrl: 'learning.html#homework-tools-section',
      linkLabel: 'Đổi tên file nộp bài chuẩn 1 chạm',
      gradient: 'linear-gradient(135deg, #FF906F, #A993F5)',
    },
  ];

  /* 30 Distinct, SEO-Structured Education & Learning Articles */
  const SEO_TITLES_30 = [
    ['Phương pháp Pomodoro 25/5 giúp sinh viên tăng gấp đôi sự tập trung khi ôn thi', 'Phương pháp học tập', 'pomodoro, tap trung, on thi dai hoc'],
    ['Kỹ thuật Active Recall: Bí quyết ghi nhớ kiến thức đại học lâu gấp 3 lần', 'Phương pháp học tập', 'active recall, ghi nho lau, phuong phap hoc'],
    ['Spaced Repetition (Lặp lại ngắt quãng): Cách ôn bài không bao giờ học tủ', 'Phương pháp học tập', 'spaced repetition, flashcard, on thi'],
    ['Phương pháp ghi chép Cornell chuẩn Mỹ dành cho sinh viên giảng đường', 'Phương pháp học tập', 'cornell notes, ghi chep bai giang, hoc dai hoc'],
    ['Kỹ thuật Feynman: Học sâu hiểu bản chất mọi môn chuyên ngành khó', 'Phương pháp học tập', 'feynman technique, hieu ban chat, tu hoc'],
    ['Cách lập thời khóa biểu đại học thông minh tránh trùng tiết và kiệt sức', 'Phương pháp học tập', 'thoi khoa bieu, dang ky tin chi, quan ly thoi gian'],
    ['Hướng dẫn cách tính GPA hệ 4 chuẩn xác theo quy chế các trường đại học Việt Nam', 'Kỹ năng Thi cử & GPA', 'tinh gpa he 4, quy doi diem, hoc luc gioi'],
    ['Chiến lược học cải thiện môn điểm D/C để nâng GPA lên Bằng Giỏi 3.2+', 'Kỹ năng Thi cử & GPA', 'hoc cai thien, nang gpa, bang gioi'],
    ['Lộ trình ôn thi cuối kỳ 14 ngày không thức trắng đêm vẫn đạt điểm A', 'Kỹ năng Thi cử & GPA', 'on thi cuoi ky, dat diem a, ke hoach on tap'],
    ['Mẹo làm bài thi trắc nghiệm đại học nhanh và chính xác tránh bẫy đề', 'Kỹ năng Thi cử & GPA', 'thi trac nghiem, meo lam bai thi, dai hoc'],
    ['Cách trình bày bài tiểu luận và khóa luận chuẩn học thuật APA & IEEE', 'Kỹ năng Thi cử & GPA', 'trich dan apa, ieee, viet tieu luan khoa luan'],
    ['7 sai lầm phổ biến khiến sinh viên mất điểm oan khi bảo vệ đồ án môn học', 'Kỹ năng Thi cử & GPA', 'bao ve do an, thuyet trinh, diem cao'],
    ['Ứng dụng AI có trách nhiệm trong học tập đại học mà không vi phạm đạo văn', 'AI & Công nghệ Giáo dục', 'ai trong giao duc, chong dao van, hoc thong minh'],
    ['Cách biến tài liệu bài giảng thành bộ câu hỏi thi thử trắc nghiệm tự động', 'AI & Công nghệ Giáo dục', 'tao de thi thu, tai lieu hoc tap, trac nghiem'],
    ['Top 10 công cụ số miễn phí sinh viên năm nhất nhất định phải biết', 'AI & Công nghệ Giáo dục', 'cong cu hoc tap, sinh vien nam nhat, cong nghe'],
    ['Xây dựng kho lưu trữ tài liệu học tập khoa học suốt 4 năm đại học', 'AI & Công nghệ Giáo dục', 'luu tru tai lieu, quan ly kien thuc, sinh vien'],
    ['Tự học lập trình và kỹ năng số từ con số 0 cho sinh viên mọi chuyên ngành', 'AI & Công nghệ Giáo dục', 'tu hoc lap trinh, ky nang so, cong nghe thong tin'],
    ['Xu hướng giáo dục đại học số 2026: Học tập cá nhân hóa và liên trường', 'AI & Công nghệ Giáo dục', 'giao duc so 2026, dai hoc thong minh, lien truong'],
    ['Bí quyết săn học bổng khuyến khích học tập và học bổng doanh nghiệp 2026', 'Học bổng & Nghề nghiệp', 'san hoc bong, hoc bong doanh nghiep, sinh vien'],
    ['Hướng dẫn viết CV sinh viên chưa có kinh nghiệm vẫn gây ấn tượng nhà tuyển dụng', 'Học bổng & Nghề nghiệp', 'viet cv sinh vien, thuc tap sinh, nghe nghiep'],
    ['Lộ trình phát triển bản thân 4 năm đại học: Năm 1 đến Năm 4 cần làm gì?', 'Học bổng & Nghề nghiệp', 'lo trinh 4 nam dai hoc, dinh huong nghe nghiep'],
    ['Kỹ thuật trả lời phỏng vấn STAR giúp sinh viên chinh phục kỳ thực tập', 'Học bổng & Nghề nghiệp', 'phong van star, ky nang phong van, thuc tap'],
    ['Cân bằng giữa việc làm thêm Part-time và điểm số GPA trên giảng đường', 'Học bổng & Nghề nghiệp', 'viec lam them, part time sinh vien, can bang hoc tap'],
    ['Lộ trình đạt TOEIC 750+ và chuẩn đầu ra ngoại ngữ ngay từ năm hai', 'Ngoại ngữ & Nghiên cứu', 'luyen thi toeic, chuan dau ra ngoai ngu, tieng anh'],
    ['Cách tự luyện IELTS Academic 7.0 tiết kiệm chi phí bằng nhóm Study Buddy', 'Ngoại ngữ & Nghiên cứu', 'tu hoc ielts, study buddy, ngoai ngu sinh vien'],
    ['Hướng dẫn sinh viên bắt đầu Nghiên cứu Khoa học (NCKH) từ đề tài đầu tiên', 'Ngoại ngữ & Nghiên cứu', 'nghien cuu khoa hoc sinh vien, nckh, de tai'],
    ['Kỹ năng đọc hiểu tài liệu chuyên ngành tiếng Anh nhanh không cần dịch từng từ', 'Ngoại ngữ & Nghiên cứu', 'doc tai lieu tieng anh, hoc thuat, ky nang doc'],
    ['Cách quản lý áp lực thi cử và giữ sức khỏe tinh thần (Wellbeing) mùa cao điểm', 'Kỹ năng & Tâm lý Học đường', 'suc khoe tinh than, wellbeing, ap luc thi cu'],
    ['Kỹ năng làm việc nhóm hiệu quả: Cách chia việc công bằng và tránh gánh team', 'Kỹ năng & Tâm lý Học đường', 'lam viec nhom, teamwork, do an sinh vien'],
    ['Checklist hoàn thành danh hiệu Sinh viên 5 Tốt cấp Trường và cấp Thành phố', 'Kỹ năng & Tâm lý Học đường', 'sinh vien 5 tot, diem ren luyen, hoat dong ngoai khoa'],
  ];

  const GRADIENTS = [
    'linear-gradient(135deg, #3984F5, #29C6AE)',
    'linear-gradient(135deg, #6E54CE, #3984F5)',
    'linear-gradient(135deg, #29C6AE, #0EA5E9)',
    'linear-gradient(135deg, #FF906F, #F59E0B)',
    'linear-gradient(135deg, #3B82F6, #A993F5)',
    'linear-gradient(135deg, #10B981, #3984F5)',
  ];

  function slugify(str) {
    return String(str || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 64);
  }

  function buildDefault30SeoArticles() {
    return SEO_TITLES_30.map(([title, category, kwStr], idx) => {
      const keywords = kwStr.split(',').map((k) => k.trim());
      const num = idx + 1;
      const authors = [
        'TS. Nguyễn Minh Quân (Phê duyệt)',
        'Ban Biên tập Học thuật Nhà trường',
        'ThS. Lê Thị Hồng Nhung (Phê duyệt)',
        'Trung tâm Hỗ trợ Học tập Đại học',
      ];
      const author = authors[idx % authors.length];
      return {
        id: `seo_${num}`,
        status: 'approved',
        title,
        slug: slugify(title),
        category,
        metaTitle: `${title} | Cẩm nang Giáo dục CampusMate`,
        metaDescription: `Hướng dẫn chi tiết về ${title.toLowerCase()} dành cho sinh viên đại học. Kiến thức thực chiến đã được Nhà trường & Giảng viên kiểm duyệt chuẩn SEO.`,
        keywords,
        readTime: `${4 + (idx % 5)} phút đọc`,
        author,
        approvedBy: 'Hội đồng Giáo dục & Giảng viên',
        date: `${String(1 + (idx % 12)).padStart(2, '0')}/12/2026`,
        gradient: GRADIENTS[idx % GRADIENTS.length],
        imageUrl: '',
        linkUrl: idx % 2 === 0 ? 'learning.html' : 'career.html',
        linkLabel: idx % 2 === 0 ? 'Áp dụng ngay tại Trung tâm Học tập' : 'Khám phá lộ trình Nghề nghiệp',
        body: `### 1. Vì sao "${title}" lại quan trọng với sinh viên đại học?\nTrong môi trường đại học hiện đại, việc nắm vững **${keywords[0]}** không chỉ giúp bạn rút ngắn thời gian ôn tập mà còn cải thiện rõ rệt kết quả học tập dài hạn. Các giảng viên luôn khuyến khích sinh viên áp dụng phương pháp có hệ thống thay vì học đối phó sát ngày thi.\n\n### 2. Các bước áp dụng thực tế ngay trong tuần này\n• **Bước 1 — Lập mục tiêu rõ ràng:** Xác định cụ thể môn học hoặc kỹ năng bạn muốn cải thiện liên quan đến ${keywords[0]}.\n• **Bước 2 — Chia nhỏ lộ trình:** Áp dụng đều đặn 25–45 phút mỗi ngày kết hợp ghi chú ngắn trên CampusMate.\n• **Bước 3 — Tự kiểm tra & đo lường:** Sử dụng công cụ tạo đề thi thử từ tài liệu và theo dõi tiến độ định kỳ mỗi cuối tuần.\n\n### 3. Lời khuyên từ Giảng viên cố vấn\nSự kiên trì tạo nên khác biệt lớn nhất. Hãy kết hợp **${keywords.join(', ')}** cùng nhóm bạn học Study Buddy để giữ vững động lực xuyên suốt học kỳ!`,
      };
    });
  }

  const DEFAULT_PENDING_ARTICLES = [
    {
      id: 'pend_1',
      status: 'pending',
      title: 'Kinh nghiệm đạt điểm A môn Cấu trúc dữ liệu & Giải thuật chỉ sau 3 tuần luyện đề',
      slug: 'kinh-nghiem-dat-diem-a-cau-truc-du-lieu-giai-thuat',
      category: 'Kỹ năng Thi cử & GPA',
      metaTitle: 'Kinh nghiệm đạt điểm A Cấu trúc dữ liệu & Giải thuật | CampusMate',
      metaDescription: 'Chia sẻ thực tế cách ôn tập cây nhị phân, đồ thị và quy hoạch động để đạt điểm cao cuối kỳ.',
      keywords: ['cau truc du lieu', 'giai thuat', 'dat diem a'],
      readTime: '5 phút đọc',
      author: 'Kerry Nguyen (Sinh viên đề xuất)',
      date: '12/12/2026',
      gradient: GRADIENTS[1],
      imageUrl: '',
      linkUrl: 'learning.html',
      linkLabel: 'Mở kho đề cương ôn tập',
      body: '### Tổng hợp dạng bài hay ra thi\n• Cài đặt danh sách liên kết, ngăn xếp và hàng đợi.\n• Duyệt cây nhị phân tìm kiếm (NLR, LNR, LRN) và cân bằng AVL.\n• Thuật toán Dijkstra tìm đường đi ngắn nhất.',
    },
    {
      id: 'pend_2',
      status: 'pending',
      title: 'Cách sử dụng Pomodoro kết hợp nhạc tiếng mưa giúp học bài hiệu quả buổi tối',
      slug: 'su-dung-pomodoro-nhac-tieng-mua-hoc-bai-hieu-qua',
      category: 'Phương pháp học tập',
      metaTitle: 'Pomodoro kết hợp tiếng mưa học bài hiệu quả | CampusMate',
      metaDescription: 'Tối ưu sự tập trung ban đêm với chu kỳ Pomodoro 25 phút và âm thanh nền thư giãn.',
      keywords: ['pomodoro', 'tieng mua', 'tap trung hoc bai'],
      readTime: '4 phút đọc',
      author: 'Nguyễn Minh Anh (Sinh viên đề xuất)',
      date: '11/12/2026',
      gradient: GRADIENTS[2],
      imageUrl: '',
      linkUrl: 'learning.html#virtual-study-room',
      linkLabel: 'Vào Phòng học ảo ngay',
      body: '### Quy trình 3 phiên Pomodoro buổi tối\n• Tắt thông báo điện thoại, bật Phòng học ảo trên CampusMate.\n• Sau mỗi 25 phút tập trung, đứng dậy uống nước và thư giãn mắt 5 phút.',
    },
  ];

  function ensureNewsData() {
    let channelNews = Store.get(STORAGE_KEYS.SCHOOL_NEWS, null);
    if (!Array.isArray(channelNews) || channelNews.length === 0) {
      channelNews = DEFAULT_CHANNEL_NEWS;
      Store.set(STORAGE_KEYS.SCHOOL_NEWS, channelNews);
    }

    let seoArticles = Store.get(STORAGE_KEYS.SEO_ARTICLES, null);
    if (!Array.isArray(seoArticles) || seoArticles.length < 30) {
      seoArticles = [...buildDefault30SeoArticles(), ...DEFAULT_PENDING_ARTICLES];
      Store.set(STORAGE_KEYS.SEO_ARTICLES, seoArticles);
    }
    return { channelNews, seoArticles };
  }

  function formatRichBody(raw) {
    return escapeHtml(raw || '')
      .replace(/^###\s+(.+)$/gm, '<h3>$1</h3>')
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\n/g, '<br>');
  }

  function initSubtabs() {
    const btns = document.querySelectorAll('#newsSubtabs .subtab-btn');
    const panels = document.querySelectorAll('.subtab-panel');
    const activate = (id) => {
      btns.forEach((b) => b.classList.toggle('active', b.dataset.subtab === id));
      panels.forEach((p) => p.classList.toggle('active', p.id === id));
    };
    btns.forEach((b) => b.addEventListener('click', () => activate(b.dataset.subtab)));
    const hash = window.location.hash.replace('#', '');
    if (hash && document.getElementById(hash)) activate(hash);
  }

  function initNewsApp() {
    const user = getUser() || { fullName: 'Kerry Nguyen', university: 'Đại học Lạc Hồng', role: 'Student' };
    const isLec = isLecturer(user);
    ensureNewsData();

    let activeChannel = 'main';
    let uploadedImageBase64 = '';

    const channelBar = document.getElementById('newsChannelBar');
    const channelDesc = document.getElementById('newsChannelDesc');
    const newsGrid = document.getElementById('campusNewsGrid');
    const seoGrid = document.getElementById('seoArticlesGrid');
    const seoCountBadge = document.getElementById('seoCountBadge');
    const approvalCountBadge = document.getElementById('approvalCountBadge');
    const approvalList = document.getElementById('approvalQueueList');

    // Reader Modal
    const readerModal = document.getElementById('articleReaderModal');
    const readerTitle = document.getElementById('readerArticleTitle');
    const readerBody = document.getElementById('articleReaderBody');

    const openReader = (art, isSeo = false) => {
      if (!readerModal || !readerBody) return;
      if (readerTitle) readerTitle.textContent = art.title;
      const coverHtml = art.imageUrl
        ? `<img src="${escapeHtml(art.imageUrl)}" alt="${escapeHtml(art.title)}" class="cm-news-cover mb-4" style="height:220px;">`
        : `<div class="cm-news-cover mb-4" style="background:${art.gradient || GRADIENTS[0]};height:150px;"><i class="fa-solid fa-newspaper"></i></div>`;

      const linkHtml = art.linkUrl
        ? `<div class="mt-4"><a href="${escapeHtml(art.linkUrl)}" class="btn btn-primary btn-sm" ${art.linkUrl.startsWith('http') ? 'target="_blank" rel="noopener"' : ''}><i class="fa-solid fa-arrow-up-right-from-square"></i> ${escapeHtml(art.linkLabel || 'Mở liên kết đính kèm')}</a></div>`
        : '';

      const seoBoxHtml = isSeo
        ? `
          <div class="p-3 mt-4" style="border-radius:12px;background:var(--surface-muted);border:1px solid var(--border);font-size:0.78rem;">
            <div class="font-bold text-primary mb-1"><i class="fa-solid fa-magnifying-glass-chart"></i> Thông tin Chuẩn SEO (Đã phê duyệt)</div>
            <div><strong>Meta Title:</strong> ${escapeHtml(art.metaTitle || art.title)}</div>
            <div><strong>Meta Description:</strong> ${escapeHtml(art.metaDescription || art.summary || '')}</div>
            <div><strong>URL Slug:</strong> <code>/tin-tuc-giao-duc/${escapeHtml(art.slug || slugify(art.title))}</code></div>
            <div class="mt-1 flex flex-wrap gap-1">${(art.keywords || []).map((k) => `<span class="badge badge-neutral" style="font-size:0.68rem;">#${escapeHtml(k)}</span>`).join('')}</div>
          </div>
        `
        : '';

      readerBody.innerHTML = `
        ${coverHtml}
        <div class="flex flex-wrap gap-2 items-center mb-3 text-xs text-muted">
          <span class="badge badge-secondary">${escapeHtml(art.category || 'Tin tức')}</span>
          <span><i class="fa-solid fa-user-pen"></i> ${escapeHtml(art.author)}</span>
          <span>•</span>
          <span><i class="fa-regular fa-calendar"></i> ${escapeHtml(art.date)}</span>
          ${art.readTime ? `<span>• <i class="fa-regular fa-clock"></i> ${escapeHtml(art.readTime)}</span>` : ''}
        </div>
        <div class="cm-article-prose">${formatRichBody(art.body)}</div>
        ${linkHtml}
        ${seoBoxHtml}
      `;
      readerModal.classList.add('open');
    };

    document.getElementById('closeArticleReaderModal')?.addEventListener('click', () => readerModal?.classList.remove('open'));
    readerModal?.addEventListener('click', (e) => {
      if (e.target === readerModal) readerModal.classList.remove('open');
    });

    // Render Campus Channel News
    const renderChannelNews = () => {
      const meta = CHANNEL_META[activeChannel] || CHANNEL_META.main;
      channelBar?.querySelectorAll('.js-news-channel').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.channel === activeChannel);
      });
      if (channelDesc) {
        channelDesc.innerHTML = `<i class="fa-solid fa-circle-info"></i><div><strong>${meta.name}:</strong> ${meta.desc}</div>`;
      }

      if (!newsGrid) return;
      if (activeChannel === 'staff' && !isLec) {
        newsGrid.innerHTML = `
          <div class="widget-card" style="grid-column:1/-1;text-align:center;padding:30px 20px;">
            <div style="font-size:2rem;color:var(--primary);margin-bottom:10px;"><i class="fa-solid fa-lock"></i></div>
            <h3 class="h5 mb-2">Kênh Tin tức Nội bộ dành riêng cho Giảng viên &amp; Nhân viên trường</h3>
            <p class="text-sm text-light mb-4">Tài khoản hiện tại đang ở phiên <strong>Sinh viên</strong>. Bạn có thể xem Kênh Chính toàn trường, Kênh Khoa/Lớp hoặc chuyển sang phiên Giảng viên.</p>
            <button type="button" class="btn btn-primary btn-sm js-switch-role"><i class="fa-solid fa-chalkboard-user"></i> Đăng ký / Chuyển sang Giảng viên</button>
          </div>
        `;
        return;
      }

      const list = Store.get(STORAGE_KEYS.SCHOOL_NEWS, []).filter((n) => n.channel === activeChannel);
      if (!list.length) {
        newsGrid.innerHTML = `<div style="grid-column:1/-1;">${createEmptyStateHTML('Chưa có bài đăng trong kênh này', 'Giảng viên hoặc Nhà trường có thể bấm "Thiết kế & Đăng bài mới" để xuất bản tin tức.')}</div>`;
        return;
      }

      newsGrid.innerHTML = list
        .map((n) => `
          <article class="card flex flex-col gap-3" style="box-shadow:var(--shadow-xs);">
            ${
              n.imageUrl
                ? `<img src="${escapeHtml(n.imageUrl)}" alt="${escapeHtml(n.title)}" class="cm-news-cover">`
                : `<div class="cm-news-cover" style="background:${n.gradient || GRADIENTS[0]};"><i class="fa-solid fa-bullhorn"></i></div>`
            }
            <div class="flex items-center justify-between gap-2 flex-wrap">
              <span class="badge ${meta.badge}">${escapeHtml(n.category || meta.name)}</span>
              <span class="text-xs text-muted">${escapeHtml(n.date)}</span>
            </div>
            <h3 class="h5 m-0">${escapeHtml(n.title)}</h3>
            <p class="text-small text-muted m-0">${escapeHtml(n.summary)}</p>
            <div class="text-xs text-muted"><i class="fa-solid fa-user-tie text-primary"></i> ${escapeHtml(n.author)}</div>
            <div class="flex items-center justify-between gap-2 mt-auto pt-2" style="border-top:1px solid var(--border-light);">
              <button type="button" class="btn btn-primary btn-sm js-read-news" data-id="${n.id}"><i class="fa-solid fa-book-open"></i> Xem chi tiết</button>
              ${n.linkUrl ? `<a href="${escapeHtml(n.linkUrl)}" class="btn btn-soft btn-sm" ${n.linkUrl.startsWith('http') ? 'target="_blank" rel="noopener"' : ''}><i class="fa-solid fa-link"></i> Mở link</a>` : ''}
            </div>
          </article>
        `)
        .join('');
    };

    // Render 30+ Approved SEO Education Articles
    const renderSeoArticles = () => {
      if (!seoGrid) return;
      const all = Store.get(STORAGE_KEYS.SEO_ARTICLES, []);
      const approved = all.filter((a) => a.status === 'approved');
      const pending = all.filter((a) => a.status === 'pending');
      if (seoCountBadge) seoCountBadge.textContent = String(approved.length);
      if (approvalCountBadge) approvalCountBadge.textContent = String(pending.length);

      const q = (document.getElementById('seoSearchInput')?.value || '').trim().toLowerCase();
      const cat = document.getElementById('seoCategoryFilter')?.value || 'all';
      const filtered = approved.filter((a) => {
        const matchCat = cat === 'all' || a.category === cat;
        const matchQ = !q || `${a.title} ${a.metaDescription} ${(a.keywords || []).join(' ')} ${a.category}`.toLowerCase().includes(q);
        return matchCat && matchQ;
      });

      if (!filtered.length) {
        seoGrid.innerHTML = `<div style="grid-column:1/-1;">${createEmptyStateHTML('Không tìm thấy bài báo phù hợp', 'Thử từ khóa khác hoặc chọn "Tất cả Chủ đề Giáo dục".', 'resetSeoFilterBtn')}</div>`;
        document.getElementById('resetSeoFilterBtn')?.addEventListener('click', () => {
          const si = document.getElementById('seoSearchInput');
          const cf = document.getElementById('seoCategoryFilter');
          if (si) si.value = '';
          if (cf) cf.value = 'all';
          renderSeoArticles();
        });
        return;
      }

      seoGrid.innerHTML = filtered
        .map((a, idx) => `
          <article class="card flex flex-col gap-3" style="box-shadow:var(--shadow-xs);">
            ${
              a.imageUrl
                ? `<img src="${escapeHtml(a.imageUrl)}" alt="${escapeHtml(a.title)}" class="cm-news-cover" style="height:130px;">`
                : `<div class="cm-news-cover" style="background:${a.gradient || GRADIENTS[idx % GRADIENTS.length]};height:110px;font-size:1.5rem;"><i class="fa-solid fa-graduation-cap"></i></div>`
            }
            <div class="flex items-center justify-between gap-2 flex-wrap">
              <span class="badge badge-secondary" style="font-size:0.68rem;">${escapeHtml(a.category)}</span>
              <span class="badge badge-primary" style="font-size:0.66rem;"><i class="fa-solid fa-circle-check"></i> SEO • Đã duyệt</span>
            </div>
            <h3 class="h6 m-0" style="line-height:1.4;">${escapeHtml(a.title)}</h3>
            <p class="text-xs text-muted m-0">${escapeHtml(a.metaDescription)}</p>
            <div class="flex flex-wrap gap-1">
              ${(a.keywords || []).slice(0, 3).map((k) => `<span class="badge badge-neutral" style="font-size:0.65rem;">#${escapeHtml(k)}</span>`).join('')}
            </div>
            <div class="flex items-center justify-between gap-2 mt-auto pt-2" style="border-top:1px solid var(--border-light);">
              <span class="text-xs text-muted">${escapeHtml(a.readTime || '5 phút')}</span>
              <button type="button" class="btn btn-soft btn-sm js-read-seo" data-id="${a.id}">Đọc bài →</button>
            </div>
          </article>
        `)
        .join('');
    };

    // Render Approval Queue
    const renderApprovalQueue = () => {
      if (!approvalList) return;
      const all = Store.get(STORAGE_KEYS.SEO_ARTICLES, []);
      const pending = all.filter((a) => a.status === 'pending');
      if (approvalCountBadge) approvalCountBadge.textContent = String(pending.length);

      if (!pending.length) {
        approvalList.innerHTML = createEmptyStateHTML('Không còn bài viết nào chờ phê duyệt', 'Tất cả bài báo giáo dục đã được xử lý!');
        return;
      }

      approvalList.innerHTML = pending
        .map((p) => `
          <div class="card flex flex-col gap-2" style="box-shadow:var(--shadow-xs);">
            <div class="flex items-center justify-between flex-wrap gap-2">
              <span class="badge badge-highlight"><i class="fa-solid fa-hourglass-half"></i> Chờ Nhà trường / Giảng viên phê duyệt</span>
              <span class="text-xs text-muted">${escapeHtml(p.author)} • ${escapeHtml(p.date)}</span>
            </div>
            <h3 class="h6 m-0">${escapeHtml(p.title)}</h3>
            <p class="text-xs text-muted m-0">${escapeHtml(p.metaDescription)}</p>
            <div class="flex items-center gap-2 flex-wrap mt-1">
              <button type="button" class="btn btn-soft btn-sm js-read-seo" data-id="${p.id}">Xem nội dung</button>
              ${
                isLec
                  ? `
                    <button type="button" class="btn btn-secondary btn-sm js-approve-art" data-id="${p.id}"><i class="fa-solid fa-check"></i> Phê duyệt &amp; Xuất bản</button>
                    <button type="button" class="btn btn-outline-neutral btn-sm js-reject-art" data-id="${p.id}"><i class="fa-solid fa-xmark text-accent"></i> Từ chối</button>
                  `
                  : `<span class="text-xs text-muted"><i class="fa-solid fa-lock"></i> Chỉ Giảng viên / Nhà trường mới có quyền phê duyệt xuất bản.</span>`
              }
            </div>
          </div>
        `)
        .join('');
    };

    // Composer Modal
    const composerModal = document.getElementById('newsComposerModal');
    const composerForm = document.getElementById('newsComposerForm');
    const composerHint = document.getElementById('composerRoleHint');
    const openComposer = (defaultTarget) => {
      uploadedImageBase64 = '';
      if (defaultTarget) {
        const sel = document.getElementById('ncTargetType');
        if (sel) sel.value = defaultTarget;
      }
      if (composerHint) {
        composerHint.innerHTML = isLec
          ? '<i class="fa-solid fa-circle-check"></i> <div>Bạn đang ở phiên <strong>Giảng viên / Nhà trường</strong>: Bài viết sẽ được <strong>phê duyệt và xuất bản trực tiếp</strong> ngay lập tức!</div>'
          : '<i class="fa-solid fa-shield-halved"></i> <div>Bạn đang ở phiên <strong>Sinh viên</strong>: Bài báo giáo dục bạn gửi sẽ đi vào <strong>Hàng đợi chờ Nhà trường / Giảng viên phê duyệt</strong> trước khi hiển thị công khai.</div>';
      }
      composerModal?.classList.add('open');
    };
    const closeComposer = () => composerModal?.classList.remove('open');

    document.getElementById('openNewsComposerBtn')?.addEventListener('click', () => openComposer(`channel:${activeChannel}`));
    document.getElementById('openNewsComposerBtn2')?.addEventListener('click', () => openComposer(`channel:${activeChannel}`));
    document.getElementById('openSeoSubmitBtn')?.addEventListener('click', () => openComposer('seo'));
    document.getElementById('closeNewsComposerModal')?.addEventListener('click', closeComposer);
    document.getElementById('cancelNewsComposerBtn')?.addEventListener('click', closeComposer);
    composerModal?.addEventListener('click', (e) => {
      if (e.target === composerModal) closeComposer();
    });

    // Rich text quick formatting buttons
    composerModal?.addEventListener('click', (e) => {
      const fmtBtn = e.target.closest('.js-fmt-btn');
      if (!fmtBtn) return;
      const bodyEl = document.getElementById('ncBody');
      if (!bodyEl) return;
      const fmt = fmtBtn.dataset.fmt;
      if (fmt === 'h3') bodyEl.value += '\n### Tiêu đề mục mới\n';
      else if (fmt === 'bold') bodyEl.value += ' **Nội dung in đậm** ';
      else if (fmt === 'bullet') bodyEl.value += '\n• Ý chính mới';
      bodyEl.focus();
    });

    // Image file upload -> Base64
    document.getElementById('ncImageFile')?.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        uploadedImageBase64 = String(reader.result || '');
        showToast(`Đã đính kèm ảnh "${file.name}" vào bài viết!`, 'success');
      };
      reader.readAsDataURL(file);
    });

    composerForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      const target = document.getElementById('ncTargetType')?.value || 'channel:main';
      const category = document.getElementById('ncCategory')?.value || 'Thông báo Nhà trường';
      const title = document.getElementById('ncTitle')?.value.trim();
      const summary = document.getElementById('ncSummary')?.value.trim();
      const body = document.getElementById('ncBody')?.value.trim();
      const imageUrl = uploadedImageBase64 || document.getElementById('ncImageUrl')?.value.trim() || '';
      const linkUrl = document.getElementById('ncLinkUrl')?.value.trim() || '';
      const linkLabel = document.getElementById('ncLinkLabel')?.value.trim() || 'Xem đường dẫn đính kèm';
      const kwRaw = document.getElementById('ncKeywords')?.value.trim() || category;
      if (!title || !body) return;

      const todayStr = new Date().toLocaleDateString('vi-VN');

      if (target.startsWith('channel:')) {
        const ch = target.replace('channel:', '');
        if (!isLec && (ch === 'main' || ch === 'staff')) {
          showToast('Chỉ Nhà trường hoặc Giảng viên mới được đăng trực tiếp lên Kênh Chính / Kênh Nội bộ GV. Bài của bạn đã chuyển sang Hàng đợi phê duyệt!', 'warning', true);
          const all = Store.get(STORAGE_KEYS.SEO_ARTICLES, []);
          all.unshift({
            id: `pend_${Date.now()}`,
            status: 'pending',
            title,
            slug: slugify(title),
            category,
            metaTitle: `${title} | CampusMate`,
            metaDescription: summary,
            keywords: kwRaw.split(',').map((k) => k.trim()).filter(Boolean),
            readTime: '4 phút đọc',
            author: `${user.fullName} (Đề xuất)`,
            date: todayStr,
            gradient: GRADIENTS[0],
            imageUrl,
            linkUrl,
            linkLabel,
            body,
          });
          Store.set(STORAGE_KEYS.SEO_ARTICLES, all);
        } else {
          const list = Store.get(STORAGE_KEYS.SCHOOL_NEWS, []);
          list.unshift({
            id: `cn_${Date.now()}`,
            channel: ch,
            category,
            title,
            summary,
            body,
            author: `${user.fullName}${isLec ? ' (Giảng viên)' : ''}`,
            authorRole: isLec ? 'Lecturer' : 'Student',
            date: todayStr,
            imageUrl,
            linkUrl,
            linkLabel,
            gradient: GRADIENTS[Math.floor(Math.random() * GRADIENTS.length)],
          });
          Store.set(STORAGE_KEYS.SCHOOL_NEWS, list);
          activeChannel = ch;
          showToast(`Đã thiết kế & đăng bài lên ${CHANNEL_META[ch]?.name || 'kênh tin tức'}!`, 'success', true);
        }
      } else {
        const all = Store.get(STORAGE_KEYS.SEO_ARTICLES, []);
        all.unshift({
          id: `seo_${Date.now()}`,
          status: isLec ? 'approved' : 'pending',
          title,
          slug: slugify(title),
          category,
          metaTitle: `${title} | Báo Giáo dục CampusMate`,
          metaDescription: summary,
          keywords: kwRaw.split(',').map((k) => k.trim()).filter(Boolean),
          readTime: '5 phút đọc',
          author: `${user.fullName}${isLec ? ' (Giảng viên phê duyệt)' : ' (Sinh viên đề xuất)'}`,
          date: todayStr,
          gradient: GRADIENTS[Math.floor(Math.random() * GRADIENTS.length)],
          imageUrl,
          linkUrl,
          linkLabel,
          body,
        });
        Store.set(STORAGE_KEYS.SEO_ARTICLES, all);
        showToast(
          isLec
            ? 'Đã phê duyệt & xuất bản bài báo Giáo dục chuẩn SEO!'
            : 'Đã gửi bài báo vào Hàng đợi chờ Nhà trường / Giảng viên phê duyệt!',
          'success',
          true
        );
      }

      composerForm.reset();
      uploadedImageBase64 = '';
      closeComposer();
      renderChannelNews();
      renderSeoArticles();
      renderApprovalQueue();
    });

    // Event Delegation
    channelBar?.addEventListener('click', (e) => {
      const btn = e.target.closest('.js-news-channel');
      if (!btn) return;
      activeChannel = btn.dataset.channel;
      renderChannelNews();
    });

    newsGrid?.addEventListener('click', (e) => {
      const btn = e.target.closest('.js-read-news');
      if (!btn) return;
      const art = Store.get(STORAGE_KEYS.SCHOOL_NEWS, []).find((n) => n.id === btn.dataset.id);
      if (art) openReader(art, false);
    });

    document.addEventListener('click', (e) => {
      const readSeo = e.target.closest('.js-read-seo');
      if (readSeo) {
        const art = Store.get(STORAGE_KEYS.SEO_ARTICLES, []).find((a) => a.id === readSeo.dataset.id);
        if (art) openReader(art, true);
        return;
      }
      const approveBtn = e.target.closest('.js-approve-art');
      if (approveBtn && isLec) {
        const all = Store.get(STORAGE_KEYS.SEO_ARTICLES, []);
        const art = all.find((a) => a.id === approveBtn.dataset.id);
        if (art) {
          art.status = 'approved';
          art.approvedBy = user.fullName;
          Store.set(STORAGE_KEYS.SEO_ARTICLES, all);
          renderSeoArticles();
          renderApprovalQueue();
          showToast(`Đã phê duyệt & xuất bản bài "${art.title}"!`, 'success', true);
        }
        return;
      }
      const rejectBtn = e.target.closest('.js-reject-art');
      if (rejectBtn && isLec) {
        const all = Store.get(STORAGE_KEYS.SEO_ARTICLES, []).filter((a) => a.id !== rejectBtn.dataset.id);
        Store.set(STORAGE_KEYS.SEO_ARTICLES, all);
        renderSeoArticles();
        renderApprovalQueue();
        showToast('Đã từ chối và gỡ bài khỏi hàng đợi.', 'info');
      }
    });

    document.getElementById('seoSearchInput')?.addEventListener('input', renderSeoArticles);
    document.getElementById('seoCategoryFilter')?.addEventListener('change', renderSeoArticles);

    renderChannelNews();
    renderSeoArticles();
    renderApprovalQueue();
  }

  document.addEventListener('DOMContentLoaded', () => {
    initSubtabs();
    initNewsApp();
  });
})();
