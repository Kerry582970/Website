/**
 * ============================================================================
 * CampusMate / UniNexo — SafeCampus Student Protection Hub (safety.html)
 * ============================================================================
 */

'use strict';

(function () {
  const CM = window.CampusMate;
  if (!CM) return;

  const { STORAGE_KEYS, Store, getUser, showToast, escapeHtml } = CM;

  function initSubtabs() {
    const btns = document.querySelectorAll('#safetySubtabs .subtab-btn');
    const panels = document.querySelectorAll('.subtab-panel');
    const activate = (id) => {
      btns.forEach((b) => b.classList.toggle('active', b.dataset.subtab === id));
      panels.forEach((p) => p.classList.toggle('active', p.id === id));
    };
    btns.forEach((b) => b.addEventListener('click', () => activate(b.dataset.subtab)));
    const hash = window.location.hash.replace('#', '');
    if (hash && document.getElementById(hash)) activate(hash);
  }

  function initScamChecker() {
    const input = document.getElementById('scamCheckInput');
    const runBtn = document.getElementById('runScamCheckBtn');
    const sampleBtn = document.getElementById('sampleScamBtn');
    const out = document.getElementById('scamCheckResult');
    if (!input || !runBtn || !out) return;

    const RED_FLAGS = [
      { kw: ['đóng phí', 'phí giữ chỗ', 'phí đồng phục', 'phí hồ sơ', 'nạp tiền'], label: 'Yêu cầu đóng phí / nạp tiền trước khi làm việc' },
      { kw: ['cọc trước', 'chuyển cọc', 'giữ phòng gấp', 'chưa xem phòng'], label: 'Hối thúc chuyển tiền cọc phòng trọ trước khi xem trực tiếp' },
      { kw: ['việc nhẹ lương cao', '500k/ngày', '1 triệu/ngày', 'nhiệm vụ sàn', 'hoa hồng cao'], label: 'Hứa hẹn thu nhập cao bất thường (việc nhẹ lương cao)' },
      { kw: ['công an', 'tòa án', 'viện kiểm sát', 'chứng minh tài chính', 'lệnh bắt'], label: 'Dấu hiệu giả danh cơ quan chức năng đe dọa chuyển tiền' },
      { kw: ['mã otp', 'cài app lạ', 'link đăng nhập ngân hàng', 'vay nóng'], label: 'Yêu cầu cung cấp mã OTP, cài ứng dụng lạ hoặc vay nặng lãi' },
    ];

    const analyze = () => {
      const text = input.value.trim().toLowerCase();
      if (!text) {
        out.innerHTML = '<div class="alert alert-warning">Hãy dán nội dung tin nhắn hoặc bài đăng cần kiểm tra vào ô bên trên.</div>';
        return;
      }
      const matched = RED_FLAGS.filter((f) => f.kw.some((k) => text.includes(k)));
      if (matched.length >= 2) {
        out.innerHTML = `
          <div class="alert alert-danger" style="flex-direction:column;align-items:flex-start;">
            <strong>🚨 CẢNH BÁO NGUY HIỂM CAO (${matched.length} dấu hiệu lừa đảo)!</strong>
            <ul style="margin:6px 0 0 18px;font-size:0.84rem;">
              ${matched.map((m) => `<li>${escapeHtml(m.label)}</li>`).join('')}
            </ul>
            <div class="text-xs mt-2"><strong>Khuyến nghị:</strong> Tuyệt đối KHÔNG chuyển tiền, KHÔNG cung cấp CCCD/OTP và báo cáo ngay lên Nhà trường hoặc Công an 113!</div>
          </div>
        `;
      } else if (matched.length === 1) {
        out.innerHTML = `
          <div class="alert alert-warning" style="flex-direction:column;align-items:flex-start;">
            <strong>⚠️ CẦN CẢNH GIÁC (Phát hiện 1 dấu hiệu rủi ro):</strong>
            <div class="text-xs mt-1">• ${escapeHtml(matched[0].label)}</div>
            <div class="text-xs mt-1">Hãy kiểm tra kỹ thông tin doanh nghiệp/chủ trọ hoặc hỏi trên Diễn đàn Trường trước khi giao dịch.</div>
          </div>
        `;
      } else {
        out.innerHTML = `
          <div class="alert alert-success">
            <i class="fa-solid fa-circle-check"></i>
            <div>Chưa phát hiện từ khóa lừa đảo phổ biến. Tuy nhiên bạn vẫn nên kiểm tra kỹ nguồn tin và không chuyển tiền trước khi xác minh trực tiếp.</div>
          </div>
        `;
      }
    };

    runBtn.addEventListener('click', analyze);
    sampleBtn?.addEventListener('click', () => {
      input.value = 'Tuyển CTV việc nhẹ lương cao 500k/ngày làm tại nhà, cần đóng phí giữ chỗ 200k trước để nhận nhiệm vụ sàn thương mại điện tử.';
      analyze();
    });
  }

  function initSafetyForms() {
    const user = getUser() || { fullName: 'Sinh viên', university: 'Đại học Lạc Hồng' };

    document.getElementById('safetyIncidentForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const type = document.getElementById('siTypeSelect')?.value || 'An toàn học đường';
      const loc = document.getElementById('siLocationInput')?.value.trim();
      const detail = document.getElementById('siDetailInput')?.value.trim();
      const anon = Boolean(document.getElementById('siAnonCheck')?.checked);
      if (!loc || !detail) return;

      const tickets = Store.get(STORAGE_KEYS.TICKETS, []);
      const id = `SOS-${Math.floor(1000 + Math.random() * 9000)}`;
      tickets.unshift({
        id,
        category: `Bảo vệ SV (${anon ? 'Ẩn danh' : user.fullName})`,
        subject: `[${loc}] ${type}: ${detail.slice(0, 70)}`,
        status: 'Ưu tiên Khẩn cấp',
        createdAt: new Date().toLocaleDateString('vi-VN'),
      });
      Store.set(STORAGE_KEYS.TICKETS, tickets);
      e.target.reset();
      showToast(`Đã gửi báo cáo bảo mật [${id}] tới Tổ Bảo vệ & Tư vấn Nhà trường!`, 'success', true);
    });

    document.getElementById('hardshipSupportForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const need = document.getElementById('hsNeedSelect')?.value || 'Hỗ trợ khó khăn';
      const phone = document.getElementById('hsPhoneInput')?.value.trim();
      const note = document.getElementById('hsNoteInput')?.value.trim();
      if (!phone || !note) return;

      const tickets = Store.get(STORAGE_KEYS.TICKETS, []);
      const id = `HT-${Math.floor(1000 + Math.random() * 9000)}`;
      tickets.unshift({
        id,
        category: `Hỗ trợ Khó khăn / Y tế`,
        subject: `${need} (LH: ${phone}) — ${note.slice(0, 60)}`,
        status: 'Đã tiếp nhận hỗ trợ',
        createdAt: new Date().toLocaleDateString('vi-VN'),
      });
      Store.set(STORAGE_KEYS.TICKETS, tickets);
      e.target.reset();
      showToast(`Đã gửi đăng ký hỗ trợ [${id}]! Cố vấn nhà trường sẽ liên hệ sớm nhất.`, 'success', true);
    });
  }

  function initSafetyQuiz() {
    const box = document.getElementById('safetyQuizContainer');
    if (!box) return;

    const QUESTIONS = [
      {
        q: 'Một người tự xưng là nhà tuyển dụng yêu cầu bạn chuyển 250.000đ "phí đồng phục & giữ chỗ" trước khi đi làm thêm. Bạn nên làm gì?',
        opts: ['Chuyển ngay để không mất suất', 'Từ chối ngay vì đây là dấu hiệu lừa đảo phổ biến', 'Chuyển một nửa trước để kiểm tra'],
        ans: 1,
        exp: 'Doanh nghiệp uy tín không bao giờ thu tiền trước của sinh viên xin việc làm thêm.',
      },
      {
        q: 'Bạn bị một tài khoản lạ nhắn tin đe dọa và bôi nhọ danh dự trên nhóm lớp. Bước đầu tiên nên làm là gì?',
        opts: ['Chụp màn hình lưu bằng chứng đầy đủ, chặn và báo cáo lên Nhà trường', 'Xóa hết tin nhắn và im lặng chịu đựng', 'Nhắn tin chửi lại trên mạng xã hội'],
        ans: 0,
        exp: 'Lưu giữ bằng chứng là cơ sở quan trọng nhất để Nhà trường và cơ quan chức năng bảo vệ bạn.',
      },
      {
        q: 'Khi thấy bạn cùng phòng bị say nắng, choáng váng ngoài sân trường, cách sơ cứu đúng là gì?',
        opts: ['Đưa vào chỗ râm mát, nới lỏng áo, lau mát và cho uống nước/oresol', 'Bắt chạy tiếp cho ra mồ hôi', 'Tạt nước đá lạnh trực tiếp lên đầu'],
        ans: 0,
        exp: 'Hạ thân nhiệt từ từ ở nơi thoáng mát và bù nước là cách sơ cứu an toàn nhất.',
      },
      {
        q: 'Khi đi khám bệnh bằng BHYT sinh viên, bạn cần mang theo gì để được hưởng đúng quyền lợi?',
        opts: ['Chỉ cần đọc tên là được', 'CCCD gắn chip hoặc ứng dụng VssID đã tích hợp thẻ BHYT', 'Không cần giấy tờ gì'],
        ans: 1,
        exp: 'Xuất trình CCCD gắn chip hoặc ứng dụng VssID giúp bạn hưởng 80%–100% chi phí đúng tuyến.',
      },
    ];

    box.innerHTML = `
      <form id="safetyQuizForm" class="flex flex-col gap-4">
        ${QUESTIONS.map(
          (item, qi) => `
          <div class="p-3" style="border-radius:12px;background:var(--surface-muted);border:1px solid var(--border-light);">
            <div class="font-bold text-small mb-2">Tình huống ${qi + 1}: ${escapeHtml(item.q)}</div>
            <div class="flex flex-col gap-1">
              ${item.opts
                .map(
                  (op, oi) => `
                <label class="form-check text-xs">
                  <input type="radio" name="sq_${qi}" value="${oi}">
                  <span>${escapeHtml(op)}</span>
                </label>
              `
                )
                .join('')}
            </div>
            <div class="text-xs mt-2" id="sqFb_${qi}" style="display:none;"></div>
          </div>
        `
        ).join('')}
        <button type="submit" class="btn btn-primary"><i class="fa-solid fa-check-double"></i> Kiểm tra kết quả kỹ năng an toàn</button>
      </form>
    `;

    document.getElementById('safetyQuizForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      let score = 0;
      QUESTIONS.forEach((item, qi) => {
        const picked = e.target.querySelector(`input[name="sq_${qi}"]:checked`);
        const fb = document.getElementById(`sqFb_${qi}`);
        const ok = picked && parseInt(picked.value, 10) === item.ans;
        if (ok) score += 1;
        if (fb) {
          fb.style.display = 'block';
          fb.style.color = ok ? '#169480' : 'var(--danger)';
          fb.innerHTML = ok ? `✅ Chính xác! ${escapeHtml(item.exp)}` : `❌ Chưa đúng — ${escapeHtml(item.exp)}`;
        }
      });
      showToast(`Bạn đạt ${score}/${QUESTIONS.length} điểm kỹ năng tự vệ & an toàn sinh viên!`, score === QUESTIONS.length ? 'success' : 'info', true);
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initSubtabs();
    initScamChecker();
    initSafetyForms();
    initSafetyQuiz();
  });
})();
