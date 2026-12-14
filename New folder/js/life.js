/**
 * ============================================================================
 * CampusMate — Student Life Center Controller (life.html)
 * ============================================================================
 * Powers:
 * - Finance Jars ("Hũ sinh viên"), 5s Chat Expense Logger, Burnout Warning
 * - Group Split Bill & VietQR Generator (with offline SVG fallback)
 * - Roommate Shared Bills & Chore Checklist
 * - Campus Housing Map/Radius Filter (1-5km, utility prices, flood status)
 * - Lifestyle Roommate Compatibility Matching (%)
 * - Verified .edu.vn Marketplace (Used items & Event Attire Rental) + Carpool
 * - Interactive "Trưa nay ăn gì?" Spinning Food Wheel
 * ============================================================================
 */

'use strict';

(function () {
  const CM = window.CampusMate;
  if (!CM) return;

  const { STORAGE_KEYS, Store, getUser, showToast, escapeHtml, formatVND, createEmptyStateHTML } = CM;

  const HOUSING_DATA = [
    {
      id: 'h1',
      title: 'Phòng trọ mới xây gần Cổng sau ĐH Lạc Hồng',
      uni: 'Đại học Lạc Hồng',
      distKm: 0.6,
      price: 1600000,
      elec: '3.500đ/kWh (Giá nhà nước)',
      water: '18.000đ/m³',
      flood: 'Không ngập',
      curfew: 'Giờ giấc tự do 24/7',
      rating: '4.9/5 (24 SV đã ở)',
      verified: true,
    },
    {
      id: 'h2',
      title: 'Ký túc xá tư nhân máy lạnh đường Huỳnh Văn Nghệ',
      uni: 'Đại học Lạc Hồng',
      distKm: 1.2,
      price: 1100000,
      elec: '3.800đ/kWh',
      water: 'Trọn gói 80k/người',
      flood: 'Không ngập',
      curfew: 'Đóng cổng 23:30',
      rating: '4.7/5 (41 SV đã ở)',
      verified: true,
    },
    {
      id: 'h3',
      title: 'Chung cư mini có gác gần Làng ĐH Thủ Đức',
      uni: 'Đại học Bách khoa TP.HCM',
      distKm: 1.8,
      price: 2600000,
      elec: '3.500đ/kWh (Giá nhà nước)',
      water: '15.000đ/m³',
      flood: 'Không ngập',
      curfew: 'Giờ giấc tự do 24/7',
      rating: '4.8/5 (19 SV đã ở)',
      verified: true,
    },
    {
      id: 'h4',
      title: 'Phòng trọ thoáng mát hẻm Nguyễn Tri Phương Q.10',
      uni: 'Đại học Kinh tế TP.HCM (UEH)',
      distKm: 0.9,
      price: 3200000,
      elec: '4.000đ/kWh (Kinh doanh)',
      water: '100k/người',
      flood: 'Hơi đọng nước khi mưa lớn',
      curfew: 'Giờ giấc tự do 24/7',
      rating: '4.5/5 (12 SV đã ở)',
      verified: true,
    },
    {
      id: 'h5',
      title: 'Phòng giá rẻ sinh viên khu Bửu Long',
      uni: 'Đại học Lạc Hồng',
      distKm: 3.4,
      price: 1300000,
      elec: '3.500đ/kWh (Giá nhà nước)',
      water: '15.000đ/m³',
      flood: 'Không ngập',
      curfew: 'Giờ giấc tự do 24/7',
      rating: '4.6/5 (15 SV đã ở)',
      verified: true,
    },
  ];

  const ROOMMATES_CANDIDATES = [
    { name: 'Minh Khôi', uni: 'ĐH Lạc Hồng', sleep: 'early', tidy: 'high', cook: 'often', budget: 'low', bio: 'Học năm 2 CNTT, thích yên tĩnh đọc sách, hay nấu cơm trưa cùng bạn phòng.' },
    { name: 'Tuấn Kiệt', uni: 'ĐH Bách khoa TP.HCM', sleep: 'late', tidy: 'normal', cook: 'rare', budget: 'mid', bio: 'Hay thức khuya làm đồ án nhưng luôn đeo tai nghe, sạch sẽ gọn gàng.' },
    { name: 'Quang Huy', uni: 'ĐH Lạc Hồng', sleep: 'early', tidy: 'high', cook: 'rare', budget: 'low', bio: 'Chạy bộ sáng, không hút thuốc, tìm bạn ở ghép khu gần CS1.' },
    { name: 'Hoàng Long', uni: 'ĐH Kinh tế TP.HCM (UEH)', sleep: 'late', tidy: 'high', cook: 'often', budget: 'mid', bio: 'Thích nấu ăn cuối tuần, gọn gàng, chia tiền điện nước rõ ràng.' },
  ];

  const DEFAULT_MARKET = [
    { id: 'mk1', category: 'pass', title: 'Máy tính Casio fx-580VNX chính hãng (còn mới 95%)', price: 420000, seller: 'Ngọc Hân (han.nguyen@lhu.edu.vn)', uni: 'ĐH Lạc Hồng', eduVerified: true },
    { id: 'mk2', category: 'pass', title: 'Combo 4 cuốn Giáo trình Kinh tế Vĩ mô + Vi mô + Luật', price: 140000, seller: 'Tuấn Anh (anh.tt@ueh.edu.vn)', uni: 'ĐH Kinh tế TP.HCM', eduVerified: true },
    { id: 'mk3', category: 'rent', title: 'Cho thuê Bộ Vest nam đen dáng Slimfit (Chụp kỷ yếu / Thuyết trình)', price: 110000, seller: 'CLB Sự kiện (clb@lhu.edu.vn)', uni: 'ĐH Lạc Hồng', eduVerified: true, unit: '/ 2 ngày' },
    { id: 'mk4', category: 'rent', title: 'Cho thuê Áo dài trắng truyền thống + Khăn đóng', price: 90000, seller: 'Thu Hà (ha.lt@hcmus.edu.vn)', uni: 'ĐHQG TP.HCM', eduVerified: true, unit: '/ ngày' },
  ];

  const DEFAULT_CARPOOL = [
    { id: 'cp1', type: 'daily', route: 'Ngã tư Amata → ĐH Lạc Hồng CS1', time: '06:50 mỗi sáng T2-T4-T6', price: 15000, seats: 1, driver: 'Minh Đức (Xe máy)', note: 'Có sẵn nón bảo hiểm sạch' },
    { id: 'cp2', type: 'holiday', route: 'Biên Hòa / TP.HCM → Buôn Ma Thuột (Đắk Lắk)', time: 'Tối 26 Tết Âm lịch', price: 220000, seats: 2, driver: 'Nhóm SV Tây Nguyên (Xe 7 chỗ)', note: 'Đi chung chia tiền xăng & cao tốc' },
    { id: 'cp3', type: 'daily', route: 'KTX Khu B → ĐH Bách khoa Cơ sở 1', time: '07:15 sáng hằng ngày', price: 20000, seats: 1, driver: 'Hoàng Nam', note: 'Chia đôi tiền xăng' },
  ];

  const DEFAULT_FOODS = [
    { name: 'Cơm tấm sườn bì', price: 30000, spot: 'Quán Cô Ba — Cổng sau trường', tag: '25k-35k', color: '#3984F5' },
    { name: 'Bún bò Huế đặc biệt', price: 35000, spot: 'Bún bò O Lan — Hẻm 12', tag: '25k-35k', color: '#29C6AE' },
    { name: 'Bánh mì chảo xíu mại', price: 25000, spot: 'Tiệm Chảo Nóng', tag: 'under25', color: '#FF906F' },
    { name: 'Mì trộn tóp mỡ trứng lòng đào', price: 28000, spot: 'Ăn vặt Sinh viên', tag: '25k-35k', color: '#FFD66E' },
    { name: 'Hủ tiếu Nam Vang', price: 32000, spot: 'Quán Chú Tư', tag: '25k-35k', color: '#A993F5' },
    { name: 'Cơm gà xối mỡ', price: 30000, spot: 'Căng tin Tầng 1', tag: '25k-35k', color: '#38BDF8' },
  ];

  /* ==========================================================================
   * 1. Subtabs & Hash Routing
   * ========================================================================== */

  function initTabs() {
    const btns = document.querySelectorAll('.life-subtabs .subtab-btn');
    const panels = document.querySelectorAll('.life-subtabs .subtab-panel');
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

  /* ==========================================================================
   * 2. Finance Jars + 5s Chat Logger + Burnout Warning + VietQR + Room Bills
   * ========================================================================== */

  function initFinanceModule() {
    const chatForm = document.getElementById('lifeChatExpenseForm');
    const chatInput = document.getElementById('lifeChatExpenseInput');
    const detailForm = document.getElementById('lifeDetailTxForm');
    const txList = document.getElementById('lifeTransactionList');
    const jarsEl = document.getElementById('studentJarsGrid');
    const burnoutEl = document.getElementById('lifeBurnoutAlert');
    const limitInput = document.getElementById('monthlyBudgetLimitInput');

    const renderFinance = () => {
      const txs = Store.get(STORAGE_KEYS.FINANCE, []);
      const budgets = Store.get(STORAGE_KEYS.BUDGETS, {
        monthlyIncome: 3800000,
        monthlyLimit: 3000000,
        jars: { 'Nhà trọ': 40, 'Ăn uống': 35, 'Học tập': 10, 'Tiết kiệm': 15 },
      });
      if (limitInput) limitInput.value = budgets.monthlyLimit;

      const totalIncome = txs.filter((t) => t.type === 'income').reduce((s, t) => s + Number(t.amount || 0), 0);
      const expenses = txs.filter((t) => t.type === 'expense');
      const totalSpent = expenses.reduce((s, t) => s + Number(t.amount || 0), 0);
      const balance = totalIncome - totalSpent;

      const incEl = document.getElementById('lifeTotalIncome');
      const expEl = document.getElementById('lifeTotalExpense');
      const balEl = document.getElementById('lifeNetBalance');
      if (incEl) incEl.textContent = formatVND(totalIncome);
      if (expEl) expEl.textContent = formatVND(totalSpent);
      if (balEl) balEl.textContent = formatVND(balance);

      // Jars breakdown
      if (jarsEl) {
        const jarColors = { 'Nhà trọ': 'primary', 'Ăn uống': 'mint', 'Học tập': 'lavender', 'Tiết kiệm': 'coral' };
        jarsEl.innerHTML = Object.entries(budgets.jars)
          .map(([jarName, pctShare]) => {
            const jarCap = Math.round((budgets.monthlyLimit * pctShare) / 100);
            const jarSpent =
              jarName === 'Tiết kiệm'
                ? Math.max(0, balance)
                : expenses.filter((e) => e.category === jarName).reduce((s, e) => s + Number(e.amount || 0), 0);
            const fillPct = jarCap > 0 ? Math.min(100, Math.round((jarSpent / jarCap) * 100)) : 0;
            const over = jarName !== 'Tiết kiệm' && jarSpent > jarCap;

            return `
              <div class="credit-category-item">
                <div class="progress-header">
                  <span class="progress-label"><strong>${jarName}</strong> (${pctShare}% quỹ)</span>
                  <span class="progress-value" style="color:${over ? 'var(--danger)' : 'var(--text)'};">
                    ${formatVND(jarSpent)} / ${formatVND(jarCap)}
                  </span>
                </div>
                <div class="progress progress-sm">
                  <div class="progress-bar ${jarColors[jarName] || ''}" style="width:${fillPct}%;"></div>
                </div>
              </div>
            `;
          })
          .join('');
      }

      // Burnout warning
      if (burnoutEl) {
        const limit = budgets.monthlyLimit || 3000000;
        const remaining = Math.max(0, limit - totalSpent);
        const today = new Date();
        const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
        const daysLeft = Math.max(1, daysInMonth - today.getDate() + 1);
        const dailyCap = Math.round(remaining / daysLeft);
        const pctUsed = Math.round((totalSpent / limit) * 100);

        if (pctUsed >= 80) {
          burnoutEl.className = 'alert alert-danger';
          burnoutEl.innerHTML = `<i class="fa-solid fa-fire-flame-curved"></i> <div><strong>Cảnh báo &ldquo;Cháy túi cuối tháng&rdquo;:</strong> Bạn đã chi <strong>${pctUsed}%</strong> ngân sách tháng. Còn ${daysLeft} ngày — hạn mức tối đa chỉ còn <strong>${formatVND(dailyCap)}/ngày</strong>!</div>`;
        } else {
          burnoutEl.className = 'alert alert-success';
          burnoutEl.innerHTML = `<i class="fa-solid fa-shield-check"></i> <div><strong>Nhịp chi tiêu an toàn (${pctUsed}%):</strong> Hạn mức cho phép trong ${daysLeft} ngày cuối tháng là <strong>${formatVND(dailyCap)}/ngày</strong>.</div>`;
        }
      }

      // Transaction list
      if (txList) {
        if (txs.length === 0) {
          txList.innerHTML = createEmptyStateHTML('Chưa có giao dịch nào', 'Hãy nhập nhanh ở khung nhắn tin bên trên (VD: cơm trưa 30k).');
        } else {
          txList.innerHTML = txs
            .map((t) => `
              <div class="mini-list-item">
                <div class="mini-list-left">
                  <span class="mini-list-icon ${t.type === 'income' ? 'bg-secondary-soft text-secondary' : 'bg-accent-soft text-accent'}">
                    <i class="fa-solid ${t.type === 'income' ? 'fa-arrow-down' : 'fa-arrow-up'}"></i>
                  </span>
                  <div class="mini-list-info">
                    <div class="mini-list-title">${escapeHtml(t.desc)}</div>
                    <div class="mini-list-sub">${escapeHtml(t.category)} • ${t.date}</div>
                  </div>
                </div>
                <div class="flex items-center gap-2">
                  <strong style="color:${t.type === 'income' ? '#169480' : '#D94848'};">
                    ${t.type === 'income' ? '+' : '-'}${formatVND(t.amount)}
                  </strong>
                  <button type="button" class="table-action-btn js-del-tx" data-id="${t.id}" aria-label="Xóa giao dịch">
                    <i class="fa-solid fa-trash-can"></i>
                  </button>
                </div>
              </div>
            `)
            .join('');
        }
      }
    };

    chatForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!chatInput) return;
      const parsed = window.CampusMateWorkspace?.parseChatExpense(chatInput.value);
      if (!parsed) {
        showToast('Hãy gõ dạng: "cơm trưa 30k" hoặc "in đề cương 15k"', 'warning');
        return;
      }
      const txs = Store.get(STORAGE_KEYS.FINANCE, []);
      txs.unshift(parsed);
      Store.set(STORAGE_KEYS.FINANCE, txs);
      chatInput.value = '';
      renderFinance();
      showToast(`Đã trừ ${formatVND(parsed.amount)} vào hũ ${parsed.category}!`, 'success');
    });

    detailForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      const desc = document.getElementById('txDescInput')?.value.trim();
      const amount = parseInt(document.getElementById('txAmountInput')?.value || '0', 10);
      const category = document.getElementById('txCategorySelect')?.value || 'Khác';
      const type = document.getElementById('txTypeSelect')?.value || 'expense';
      if (!desc || amount <= 0) return;

      const txs = Store.get(STORAGE_KEYS.FINANCE, []);
      txs.unshift({ id: `f_${Date.now()}`, desc, amount, category: type === 'income' ? 'Thu nhập' : category, type, date: new Date().toISOString().slice(0, 10) });
      Store.set(STORAGE_KEYS.FINANCE, txs);
      detailForm.reset();
      renderFinance();
      showToast('Đã lưu giao dịch mới!', 'success');
    });

    txList?.addEventListener('click', (e) => {
      const btn = e.target.closest('.js-del-tx');
      if (!btn) return;
      const txs = Store.get(STORAGE_KEYS.FINANCE, []).filter((t) => t.id !== btn.dataset.id);
      Store.set(STORAGE_KEYS.FINANCE, txs);
      renderFinance();
      showToast('Đã xóa giao dịch.', 'info');
    });

    document.getElementById('saveBudgetLimitBtn')?.addEventListener('click', () => {
      const val = parseInt(limitInput?.value || '3000000', 10) || 3000000;
      const budgets = Store.get(STORAGE_KEYS.BUDGETS, { monthlyIncome: 3800000, monthlyLimit: 3000000, jars: { 'Nhà trọ': 40, 'Ăn uống': 35, 'Học tập': 10, 'Tiết kiệm': 15 } });
      budgets.monthlyLimit = val;
      Store.set(STORAGE_KEYS.BUDGETS, budgets);
      renderFinance();
      showToast(`Đã cập nhật hạn mức ngân sách tháng: ${formatVND(val)}`, 'success');
    });

    renderFinance();

    // VietQR Split Bill Generator
    const qrTotal = document.getElementById('qrBillTotal');
    const qrPeople = document.getElementById('qrBillPeople');
    const qrBank = document.getElementById('qrBankCode');
    const qrAcc = document.getElementById('qrBankAccount');
    const qrNote = document.getElementById('qrBillNote');
    const qrPreview = document.getElementById('vietqrPreviewBox');

    const renderVietQr = () => {
      if (!qrTotal || !qrPeople || !qrPreview) return;
      const total = Math.max(1000, parseInt(qrTotal.value || '180000', 10));
      const people = Math.max(1, parseInt(qrPeople.value || '4', 10));
      const perPerson = Math.ceil(total / people / 1000) * 1000;
      const bank = qrBank?.value || 'MB';
      const acc = (qrAcc?.value || '0987654321').replace(/[^0-9A-Za-z]/g, '');
      const note = encodeURIComponent(qrNote?.value || 'Chia tien an trua CampusMate');
      const qrImgUrl = `https://img.vietqr.io/image/${bank}-${acc}-compact2.png?amount=${perPerson}&addInfo=${note}`;

      qrPreview.innerHTML = `
        <div class="text-xs text-muted">Mỗi bạn cần chuyển khoản:</div>
        <div class="font-bold text-primary" style="font-size:1.6rem;">${formatVND(perPerson)} <small class="text-xs text-muted">(${people} người)</small></div>
        <img src="${qrImgUrl}" alt="Mã VietQR chuyển khoản" class="vietqr-img" onerror="this.style.display='none';document.getElementById('qrFallbackSvg').style.display='block';">
        <svg id="qrFallbackSvg" style="display:none;margin:10px auto;background:#fff;padding:8px;border-radius:10px;" width="140" height="140" viewBox="0 0 100 100" aria-label="QR Code">
          <rect width="100" height="100" fill="#fff"/>
          <rect x="6" y="6" width="28" height="28" fill="none" stroke="#1E293B" stroke-width="5"/>
          <rect x="14" y="14" width="12" height="12" fill="#1E293B"/>
          <rect x="66" y="6" width="28" height="28" fill="none" stroke="#1E293B" stroke-width="5"/>
          <rect x="74" y="14" width="12" height="12" fill="#1E293B"/>
          <rect x="6" y="66" width="28" height="28" fill="none" stroke="#1E293B" stroke-width="5"/>
          <rect x="14" y="74" width="12" height="12" fill="#1E293B"/>
          <path d="M42 12h12v12H42zM42 32h18v12H42zM12 44h20v12H12zM44 52h16v16H44zM68 46h22v12H68zM44 76h14v18H44zM66 68h26v24H66z" fill="#3984F5"/>
        </svg>
        <div class="text-xs font-semibold">${bank} • STK: ${escapeHtml(acc)}</div>
        <div class="text-xs text-muted mt-1">Nội dung: ${escapeHtml(qrNote?.value || 'Chia tien nhom')}</div>
      `;
    };

    [qrTotal, qrPeople, qrBank, qrAcc, qrNote].forEach((el) => el?.addEventListener('input', renderVietQr));
    renderVietQr();

    // Roommate Bills & Chores
    const billsList = document.getElementById('roomBillsList');
    const billsForm = document.getElementById('roomBillForm');
    const choresList = document.getElementById('roomChoresList');

    const renderRoomBills = () => {
      if (!billsList) return;
      const bills = Store.get(STORAGE_KEYS.ROOM_BILLS, []);
      billsList.innerHTML = bills
        .map((b) => {
          const share = Math.round(b.total / (b.people || 1));
          return `
            <div class="mini-list-item">
              <div class="mini-list-left">
                <span class="mini-list-icon ${b.settled ? 'bg-secondary-soft text-secondary' : 'bg-highlight-soft text-accent'}">
                  <i class="fa-solid fa-file-invoice-dollar"></i>
                </span>
                <div>
                  <div class="mini-list-title">${escapeHtml(b.title)}</div>
                  <div class="mini-list-sub">Tổng ${formatVND(b.total)} ÷ ${b.people} người = <strong>${formatVND(share)}/người</strong> • Đã ứng: ${escapeHtml(b.paidBy)}</div>
                </div>
              </div>
              <button type="button" class="btn ${b.settled ? 'btn-outline-neutral' : 'btn-secondary'} btn-sm js-toggle-bill" data-id="${b.id}">
                ${b.settled ? '✓ Đã đóng đủ' : 'Nhắc đóng tiền'}
              </button>
            </div>
          `;
        })
        .join('');
    };

    billsList?.addEventListener('click', (e) => {
      const btn = e.target.closest('.js-toggle-bill');
      if (!btn) return;
      const bills = Store.get(STORAGE_KEYS.ROOM_BILLS, []);
      const target = bills.find((b) => b.id === btn.dataset.id);
      if (target) {
        target.settled = !target.settled;
        Store.set(STORAGE_KEYS.ROOM_BILLS, bills);
        renderRoomBills();
        showToast(target.settled ? `Đã xác nhận đóng đủ "${target.title}"` : `Đã gửi nhắc nhở đóng tiền phòng cho "${target.title}"!`, 'info');
      }
    });

    billsForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      const title = document.getElementById('rbTitleInput')?.value.trim();
      const total = parseInt(document.getElementById('rbTotalInput')?.value || '0', 10);
      const people = parseInt(document.getElementById('rbPeopleInput')?.value || '3', 10);
      if (!title || total <= 0) return;
      const bills = Store.get(STORAGE_KEYS.ROOM_BILLS, []);
      bills.unshift({ id: `rb_${Date.now()}`, title, total, people, paidBy: getUser()?.fullName || 'Bạn', settled: false });
      Store.set(STORAGE_KEYS.ROOM_BILLS, bills);
      billsForm.reset();
      renderRoomBills();
      showToast('Đã thêm hóa đơn phòng trọ & chia đều theo đầu người!', 'success');
    });
    renderRoomBills();

    const renderChores = () => {
      if (!choresList) return;
      const chores = Store.get(STORAGE_KEYS.CHORES, []);
      choresList.innerHTML = chores
        .map((c) => `
          <label class="task-item ${c.done ? 'is-completed' : ''}" style="cursor:pointer;">
            <input type="checkbox" class="task-checkbox js-toggle-chore" data-id="${c.id}" ${c.done ? 'checked' : ''}>
            <div class="task-content">
              <div class="task-title">${escapeHtml(c.task)}</div>
              <div class="task-meta"><span class="badge badge-primary">Phụ trách: ${escapeHtml(c.assignee)}</span></div>
            </div>
          </label>
        `)
        .join('');
    };

    choresList?.addEventListener('change', (e) => {
      const cb = e.target.closest('.js-toggle-chore');
      if (!cb) return;
      const chores = Store.get(STORAGE_KEYS.CHORES, []);
      const target = chores.find((c) => c.id === cb.dataset.id);
      if (target) {
        target.done = cb.checked;
        Store.set(STORAGE_KEYS.CHORES, chores);
        renderChores();
      }
    });
    renderChores();
  }

  /* ==========================================================================
   * 3. Housing Radius Map & Roommate Lifestyle Compatibility Matching
   * ========================================================================== */

  function initHousingAndRoommates() {
    const grid = document.getElementById('housingGrid');
    const uniSel = document.getElementById('housingUniFilter');
    const radSel = document.getElementById('housingRadiusFilter');
    const priceSel = document.getElementById('housingPriceFilter');

    const renderHousing = () => {
      if (!grid) return;
      const u = uniSel?.value || 'all';
      const maxDist = parseFloat(radSel?.value || '10');
      const maxPrice = parseInt(priceSel?.value || '10000000', 10);

      const filtered = HOUSING_DATA.filter((h) => (u === 'all' || h.uni === u) && h.distKm <= maxDist && h.price <= maxPrice);

      if (filtered.length === 0) {
        grid.innerHTML = `<div style="grid-column:1/-1;">${createEmptyStateHTML('Không tìm thấy phòng trọ phù hợp tiêu chí', 'Thử mở rộng bán kính lên 3km – 5km hoặc tăng mức giá.', 'resetHousingBtn')}</div>`;
        document.getElementById('resetHousingBtn')?.addEventListener('click', () => {
          if (uniSel) uniSel.value = 'all';
          if (radSel) radSel.value = '10';
          if (priceSel) priceSel.value = '10000000';
          renderHousing();
        });
        return;
      }

      grid.innerHTML = filtered
        .map((h) => `
          <article class="card flex flex-col gap-3" style="box-shadow:var(--shadow-xs);">
            <div class="flex items-center justify-between flex-wrap gap-2">
              <span class="badge badge-primary"><i class="fa-solid fa-location-dot"></i> Cách cổng trường ${h.distKm} km</span>
              <span class="badge badge-secondary"><i class="fa-solid fa-shield-check"></i> Đã kiểm duyệt</span>
            </div>
            <h3 class="h6 m-0">${escapeHtml(h.title)}</h3>
            <div class="font-bold text-accent" style="font-size:1.15rem;">${formatVND(h.price)} / tháng</div>
            <div class="flex flex-wrap gap-2">
              <span class="badge badge-neutral">⚡ Điện: ${escapeHtml(h.elec)}</span>
              <span class="badge badge-neutral">💧 Nước: ${escapeHtml(h.water)}</span>
              <span class="badge ${h.flood === 'Không ngập' ? 'badge-mint' : 'badge-highlight'}">🌊 ${escapeHtml(h.flood)}</span>
              <span class="badge badge-lavender">🕒 ${escapeHtml(h.curfew)}</span>
            </div>
            <div class="text-xs text-muted"><i class="fa-solid fa-star text-highlight"></i> Đánh giá thực tế: ${escapeHtml(h.rating)}</div>
            <div class="flex items-center justify-between gap-2 mt-auto pt-2" style="border-top:1px solid var(--border-light);">
              <button type="button" class="btn btn-ghost btn-sm js-report-housing" data-title="${escapeHtml(h.title)}"><i class="fa-regular fa-flag text-accent"></i> Báo cáo lừa đảo</button>
              <button type="button" class="btn btn-primary btn-sm js-book-housing" data-title="${escapeHtml(h.title)}">Đặt lịch xem phòng</button>
            </div>
          </article>
        `)
        .join('');
    };

    grid?.addEventListener('click', (e) => {
      const book = e.target.closest('.js-book-housing');
      if (book) showToast(`Đã gửi yêu cầu hẹn xem "${book.dataset.title}"! Chủ trọ sẽ xác nhận qua SĐT.`, 'success');
      const rep = e.target.closest('.js-report-housing');
      if (rep) showToast(`Đã báo cáo tin "${rep.dataset.title}" tới bộ phận Kiểm duyệt nhà trọ.`, 'warning');
    });

    [uniSel, radSel, priceSel].forEach((el) => el?.addEventListener('change', renderHousing));
    renderHousing();

    // Roommate Compatibility Matching
    const rmList = document.getElementById('roommateMatchList');
    const rmSleep = document.getElementById('rmSleepPref');
    const rmTidy = document.getElementById('rmTidyPref');
    const rmCook = document.getElementById('rmCookPref');
    const rmBudget = document.getElementById('rmBudgetPref');

    const renderRoommates = () => {
      if (!rmList) return;
      const my = {
        sleep: rmSleep?.value || 'early',
        tidy: rmTidy?.value || 'high',
        cook: rmCook?.value || 'often',
        budget: rmBudget?.value || 'low',
      };

      const scored = ROOMMATES_CANDIDATES.map((c) => {
        let score = 40;
        if (c.sleep === my.sleep) score += 20;
        if (c.tidy === my.tidy) score += 15;
        if (c.cook === my.cook) score += 10;
        if (c.budget === my.budget) score += 15;
        return { ...c, score };
      }).sort((a, b) => b.score - a.score);

      rmList.innerHTML = scored
        .map((c) => `
          <div class="mini-list-item">
            <div class="mini-list-left">
              <span class="avatar avatar-sm">${CM.getInitials(c.name)}</span>
              <div>
                <div class="mini-list-title">${escapeHtml(c.name)} (${escapeHtml(c.uni)})</div>
                <div class="mini-list-sub">${escapeHtml(c.bio)}</div>
              </div>
            </div>
            <div class="flex items-center gap-2">
              <span class="badge ${c.score >= 80 ? 'badge-secondary' : 'badge-primary'}">Hợp ${c.score}%</span>
              <button type="button" class="btn btn-soft btn-sm js-connect-rm" data-name="${escapeHtml(c.name)}">Kết nối</button>
            </div>
          </div>
        `)
        .join('');
    };

    rmList?.addEventListener('click', (e) => {
      const btn = e.target.closest('.js-connect-rm');
      if (btn) showToast(`Đã gửi lời mời ghép phòng trọ tới ${btn.dataset.name}!`, 'success');
    });

    [rmSleep, rmTidy, rmCook, rmBudget].forEach((el) => el?.addEventListener('change', renderRoommates));
    renderRoommates();
  }

  /* ==========================================================================
   * 4. Verified .edu.vn Marketplace & Carpool
   * ========================================================================== */

  function initMarketplaceAndCarpool() {
    const mGrid = document.getElementById('marketplaceGrid');
    const mFilter = document.getElementById('marketCatFilter');
    const mForm = document.getElementById('marketAddForm');
    const user = getUser() || { fullName: 'Kerry Nguyen', email: 'kerry@lhu.edu.vn', university: 'Đại học Lạc Hồng' };

    const renderMarket = () => {
      if (!mGrid) return;
      const items = Store.get(STORAGE_KEYS.MARKETPLACE, DEFAULT_MARKET);
      const cat = mFilter?.value || 'all';
      const visible = cat === 'all' ? items : items.filter((i) => i.category === cat);

      mGrid.innerHTML = visible
        .map((i) => `
          <article class="card flex flex-col gap-3" style="box-shadow:var(--shadow-xs);">
            <div class="flex items-center justify-between gap-2">
              <span class="badge ${i.category === 'rent' ? 'badge-lavender' : 'badge-primary'}">
                ${i.category === 'rent' ? '👔 Thuê đồ sự kiện' : '📚 Pass đồ cũ'}
              </span>
              <span class="badge badge-secondary"><i class="fa-solid fa-envelope-circle-check"></i> Đã xác thực .edu.vn</span>
            </div>
            <h3 class="h6 m-0">${escapeHtml(i.title)}</h3>
            <div class="font-bold text-accent" style="font-size:1.1rem;">${formatVND(i.price)} <small class="text-xs text-muted">${i.unit || ''}</small></div>
            <div class="text-xs text-muted">Người đăng: ${escapeHtml(i.seller)} • ${escapeHtml(i.uni)}</div>
            <button type="button" class="btn btn-soft btn-sm mt-auto js-buy-market" data-title="${escapeHtml(i.title)}">Nhắn tin giao dịch nội bộ</button>
          </article>
        `)
        .join('');
    };

    mGrid?.addEventListener('click', (e) => {
      const btn = e.target.closest('.js-buy-market');
      if (btn) showToast(`Đã mở chat an toàn để trao đổi "${btn.dataset.title}"!`, 'success');
    });

    mForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      const cat = document.getElementById('mkCatInput')?.value || 'pass';
      const title = document.getElementById('mkTitleInput')?.value.trim();
      const price = parseInt(document.getElementById('mkPriceInput')?.value || '0', 10);
      if (!title || price <= 0) return;

      const items = Store.get(STORAGE_KEYS.MARKETPLACE, DEFAULT_MARKET);
      items.unshift({
        id: `mk_${Date.now()}`,
        category: cat,
        title,
        price,
        seller: `${user.fullName} (${user.email})`,
        uni: user.university,
        eduVerified: true,
        unit: cat === 'rent' ? '/ ngày' : '',
      });
      Store.set(STORAGE_KEYS.MARKETPLACE, items);
      mForm.reset();
      renderMarket();
      showToast('Đã đăng tin lên Chợ sinh viên .edu.vn!', 'success');
    });

    mFilter?.addEventListener('change', renderMarket);
    renderMarket();

    // Carpool
    const cpList = document.getElementById('carpoolList');
    const cpFilter = document.getElementById('carpoolTypeFilter');
    const cpForm = document.getElementById('carpoolForm');

    const renderCarpool = () => {
      if (!cpList) return;
      const rides = Store.get(STORAGE_KEYS.CARPOOL, DEFAULT_CARPOOL);
      const t = cpFilter?.value || 'all';
      const visible = t === 'all' ? rides : rides.filter((r) => r.type === t);

      cpList.innerHTML = visible
        .map((r) => `
          <div class="mini-list-item">
            <div class="mini-list-left">
              <span class="mini-list-icon ${r.type === 'holiday' ? 'bg-accent-soft text-accent' : 'bg-primary-soft text-primary'}">
                <i class="fa-solid ${r.type === 'holiday' ? 'fa-bus' : 'fa-motorcycle'}"></i>
              </span>
              <div>
                <div class="mini-list-title">${escapeHtml(r.route)}</div>
                <div class="mini-list-sub">🕒 ${escapeHtml(r.time)} • ${escapeHtml(r.driver)} • Còn ${r.seats} chỗ (${escapeHtml(r.note)})</div>
              </div>
            </div>
            <div class="flex items-center gap-2">
              <strong class="text-primary">${formatVND(r.price)}</strong>
              <button type="button" class="btn btn-secondary btn-sm js-book-carpool" data-id="${r.id}">Ghép chuyến</button>
            </div>
          </div>
        `)
        .join('');
    };

    cpList?.addEventListener('click', (e) => {
      const btn = e.target.closest('.js-book-carpool');
      if (!btn) return;
      const rides = Store.get(STORAGE_KEYS.CARPOOL, DEFAULT_CARPOOL);
      const found = rides.find((r) => r.id === btn.dataset.id);
      if (found) {
        if (found.seats > 1) found.seats -= 1;
        Store.set(STORAGE_KEYS.CARPOOL, rides);
        renderCarpool();
        showToast(`Đã giữ chỗ chuyến "${found.route}" cùng ${found.driver}!`, 'success');
      }
    });

    cpForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      const type = document.getElementById('cpTypeInput')?.value || 'daily';
      const route = document.getElementById('cpRouteInput')?.value.trim();
      const time = document.getElementById('cpTimeInput')?.value.trim();
      const price = parseInt(document.getElementById('cpPriceInput')?.value || '15000', 10);
      if (!route || !time) return;

      const rides = Store.get(STORAGE_KEYS.CARPOOL, DEFAULT_CARPOOL);
      rides.unshift({ id: `cp_${Date.now()}`, type, route, time, price, seats: 1, driver: user.fullName, note: 'Đã xác thực MSSV' });
      Store.set(STORAGE_KEYS.CARPOOL, rides);
      cpForm.reset();
      renderCarpool();
      showToast('Đã đăng chuyến Campus Carpool!', 'success');
    });

    cpFilter?.addEventListener('change', renderCarpool);
    renderCarpool();
  }

  /* ==========================================================================
   * 5. Spinning Food Wheel ("Trưa nay ăn gì?")
   * ========================================================================== */

  function initFoodWheel() {
    const wheelEl = document.getElementById('foodWheelCanvas');
    const spinBtn = document.getElementById('spinFoodWheelBtn');
    const resultEl = document.getElementById('foodWheelResult');
    const priceFilter = document.getElementById('foodPriceFilter');
    const listPreview = document.getElementById('foodSpotList');
    if (!wheelEl || !spinBtn) return;

    let currentDeg = 0;

    const getSpots = () => {
      const all = Store.get(STORAGE_KEYS.FOOD_SPOTS, DEFAULT_FOODS);
      const f = priceFilter?.value || 'all';
      if (f === 'under25') return all.filter((s) => s.price <= 28000);
      if (f === '25-35') return all.filter((s) => s.price >= 25000 && s.price <= 35000);
      return all;
    };

    const drawWheel = () => {
      const spots = getSpots();
      if (spots.length === 0) return;
      const slice = 360 / spots.length;
      const stops = spots.map((s, idx) => `${s.color} ${(idx * slice).toFixed(2)}deg ${((idx + 1) * slice).toFixed(2)}deg`).join(', ');
      wheelEl.style.background = `conic-gradient(${stops})`;

      if (listPreview) {
        listPreview.innerHTML = spots
          .map((s) => `
            <span class="badge badge-neutral" style="border-left:4px solid ${s.color};">
              ${escapeHtml(s.name)} (${formatVND(s.price)})
            </span>
          `)
          .join('');
      }
    };

    spinBtn.addEventListener('click', () => {
      const spots = getSpots();
      if (spots.length === 0) return;
      const chosenIdx = Math.floor(Math.random() * spots.length);
      const slice = 360 / spots.length;
      const targetAngle = 360 - (chosenIdx * slice + slice / 2);
      currentDeg += 1440 + targetAngle - (currentDeg % 360);
      wheelEl.style.transform = `rotate(${currentDeg}deg)`;

      spinBtn.disabled = true;
      setTimeout(() => {
        spinBtn.disabled = false;
        const chosen = spots[chosenIdx];
        if (resultEl) {
          resultEl.innerHTML = `
            <div class="alert alert-success">
              <i class="fa-solid fa-utensils"></i>
              <div>
                <strong>Chốt đơn trưa nay: ${escapeHtml(chosen.name)} (${formatVND(chosen.price)})!</strong><br>
                <span class="text-xs">📍 ${escapeHtml(chosen.spot)}</span>
              </div>
            </div>
          `;
        }
        showToast(`Trưa nay ăn ${chosen.name} nhé!`, 'success');
      }, 3250);
    });

    priceFilter?.addEventListener('change', drawWheel);
    drawWheel();
  }

  function initSavingsGoals() {
    const grid = document.getElementById('savingsGoalsGrid');
    const form = document.getElementById('savingsGoalForm');
    if (!grid) return;
    const KEY = STORAGE_KEYS.SAVINGS_GOALS || 'campusmate_savings_goals';
    const DEFAULTS = [
      { id: 'sg1', title: 'Quỹ thi chứng chỉ IELTS', target: 4750000, saved: 2800000 },
      { id: 'sg2', title: 'Nâng cấp RAM / SSD Laptop', target: 2000000, saved: 1200000 },
      { id: 'sg3', title: 'Quỹ dự phòng cuối kỳ', target: 1500000, saved: 950000 },
    ];

    const render = () => {
      const goals = Store.get(KEY, DEFAULTS);
      grid.innerHTML = goals
        .map((g) => {
          const pct = Math.min(100, Math.round(((g.saved || 0) / Math.max(1, g.target)) * 100));
          return `
            <article class="card flex flex-col gap-3" style="box-shadow:var(--shadow-xs);">
              <div class="flex items-center justify-between gap-2">
                <strong class="text-small">${escapeHtml(g.title)}</strong>
                <span class="badge ${pct >= 100 ? 'badge-secondary' : 'badge-primary'}">${pct}%</span>
              </div>
              <div class="text-xs text-muted">${formatVND(g.saved || 0)} / <strong>${formatVND(g.target)}</strong></div>
              <div class="progress progress-sm"><div class="progress-bar ${pct >= 100 ? 'mint' : ''}" style="width:${pct}%;"></div></div>
              <div class="flex items-center justify-between gap-2 mt-auto">
                <div class="flex gap-1">
                  <button type="button" class="btn btn-soft btn-sm js-add-saving" data-id="${g.id}" data-amt="100000" style="padding:3px 8px;font-size:0.72rem;">+100k</button>
                  <button type="button" class="btn btn-soft btn-sm js-add-saving" data-id="${g.id}" data-amt="500000" style="padding:3px 8px;font-size:0.72rem;">+500k</button>
                </div>
                <button type="button" class="btn btn-ghost btn-sm js-del-saving" data-id="${g.id}" style="padding:3px 6px;"><i class="fa-solid fa-trash text-accent"></i></button>
              </div>
            </article>
          `;
        })
        .join('');
    };

    form?.addEventListener('submit', (e) => {
      e.preventDefault();
      const title = document.getElementById('sgTitleInput')?.value.trim();
      const target = parseInt(document.getElementById('sgTargetInput')?.value || '0', 10);
      if (!title || target <= 0) return;
      const goals = Store.get(KEY, DEFAULTS);
      goals.unshift({ id: `sg_${Date.now()}`, title, target, saved: 0 });
      Store.set(KEY, goals);
      form.reset();
      render();
      showToast(`Đã tạo quỹ tiết kiệm "${title}"!`, 'success');
    });

    grid.addEventListener('click', (e) => {
      const add = e.target.closest('.js-add-saving');
      if (add) {
        const amt = parseInt(add.dataset.amt, 10) || 100000;
        const goals = Store.get(KEY, DEFAULTS);
        const g = goals.find((x) => x.id === add.dataset.id);
        if (g) {
          g.saved = Math.min(g.target, (g.saved || 0) + amt);
          Store.set(KEY, goals);
          render();
          showToast(`Đã nạp +${formatVND(amt)} vào "${g.title}"!`, 'success');
        }
        return;
      }
      const del = e.target.closest('.js-del-saving');
      if (del) {
        const goals = Store.get(KEY, DEFAULTS).filter((x) => x.id !== del.dataset.id);
        Store.set(KEY, goals);
        render();
      }
    });

    render();
  }

  document.addEventListener('DOMContentLoaded', () => {
    initTabs();
    initFinanceModule();
    initHousingAndRoommates();
    initMarketplaceAndCarpool();
    initFoodWheel();
    initSavingsGoals();
  });
})();
