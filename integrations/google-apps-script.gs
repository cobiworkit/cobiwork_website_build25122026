/**
 * COBI WORK — NHẬN LEAD TỪ WEBSITE VÀO GOOGLE SHEET + GỬI EMAIL THÔNG BÁO
 *
 * Cách cài (5 phút):
 * 1. Tạo một Google Sheet mới (ví dụ "Cobi Work – Website Leads").
 * 2. Menu Tiện ích mở rộng (Extensions) → Apps Script. Xoá code mẫu, dán toàn bộ file này vào.
 * 3. Sửa NOTIFY_EMAIL bên dưới (có thể nhiều email, cách nhau dấu phẩy).
 * 4. Bấm Triển khai (Deploy) → Tùy chọn triển khai mới (New deployment) → loại "Ứng dụng web" (Web app)
 *      - Execute as / Thực thi với tư cách: Me (tôi)
 *      - Who has access / Người có quyền truy cập: Anyone (Bất kỳ ai)
 * 5. Copy URL Web App (dạng https://script.google.com/macros/s/.../exec)
 *    → dán vào formEndpoint trong site.config.mjs → chạy `npm run build` → upload lại thư mục dist/.
 */

const NOTIFY_EMAIL = 'leasing@cobiwork.vn';
const SHEET_NAME = 'Leads';

const COLUMNS = [
  'submitted_at', 'form_type', 'lang', 'branch', 'name', 'phone', 'email', 'company',
  'teamSize', 'interest', 'plan', 'date', 'time', 'start_date', 'duration', 'attendees', 'purpose', 'message',
  'utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content',
  'gclid', 'gbraid', 'wbraid', 'fbclid', 'ttclid', 'zarsrc', 'first_source', 'referrer', 'landing_page', 'page_url', 'event_id',
];

const FORM_LABELS = {
  tour: 'Đặt lịch tham quan', office: 'Báo giá văn phòng riêng', coworking: 'Đăng ký Coworking',
  meeting: 'Đặt phòng họp', daypass: 'Đăng ký vé ngày', contact: 'Liên hệ tư vấn',
};

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const p = (e && e.parameter) || {};
    if (p.website) return ok_(); // honeypot chống spam

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let sheet = ss.getSheetByName(SHEET_NAME);
    if (!sheet) {
      sheet = ss.insertSheet(SHEET_NAME);
      sheet.appendRow(COLUMNS);
      sheet.setFrozenRows(1);
    }
    // chặn gửi trùng (bấm 2 lần)
    if (p.event_id && sheet.getLastRow() > 1) {
      const col = COLUMNS.indexOf('event_id') + 1;
      const recent = sheet.getRange(Math.max(2, sheet.getLastRow() - 20), col, Math.min(20, sheet.getLastRow() - 1), 1).getValues().flat();
      if (recent.indexOf(p.event_id) !== -1) return ok_();
    }
    // Thêm dấu ' trước số điện thoại để Sheet không bỏ số 0 đầu
    sheet.appendRow(COLUMNS.map((c) => (c === 'phone' && p[c] ? "'" + p[c] : p[c] || '')));

    if (NOTIFY_EMAIL) {
      const label = FORM_LABELS[p.form_type] || p.form_type;
      const lines = COLUMNS.filter((c) => p[c]).map((c) => c + ': ' + p[c]);
      MailApp.sendEmail({
        to: NOTIFY_EMAIL,
        subject: '[Cobi Work Website] ' + label + ' – ' + (p.name || '') + ' – ' + (p.phone || ''),
        body: lines.join('\n') + '\n\nGoogle Sheet: ' + ss.getUrl(),
      });
    }
    return ok_();
  } finally {
    lock.releaseLock();
  }
}

function doGet() {
  return ContentService.createTextOutput('Cobi Work lead endpoint is running.');
}

function ok_() {
  return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(ContentService.MimeType.JSON);
}
