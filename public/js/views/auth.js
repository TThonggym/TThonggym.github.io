import { esc } from '../api.js';
import { icon } from '../icons.js';

export function renderAuthView({
  mode = 'login',
  demoAccounts = [],
  error = '',
  loading = false,
  canInstallPwa = false,
  showIosHint = false,
  registerDraft = {},
  loginUsername = '',
}) {
  const isRegister = mode === 'register';
  const r = {
    username: registerDraft.username || '',
    displayName: registerDraft.displayName || '',
    sex: registerDraft.sex || 'male',
    age: registerDraft.age || 25,
    heightCm: registerDraft.heightCm || 172,
    weightKg: registerDraft.weightKg || 70,
    goal: registerDraft.goal || 'recomp',
    daysPerWeek: Number(registerDraft.daysPerWeek) || 4,
    equipment: registerDraft.equipment || 'full_gym',
  };

  return `
    <div class="auth-shell">
      <aside class="auth-brand">
        <div>
          <div class="brand-mark">
            <span class="brand-badge">${icon('dumbbell', 18)}</span>
            <span>TThonggym</span>
          </div>
        </div>
        <div class="auth-hero">
          <h1>Tập đúng kỹ thuật, ăn chuẩn macro, chia lịch khoa học.</h1>
          <p>
            Nền tảng đa người dùng giúp mỗi học viên tự quản lý mục tiêu hình thể, thực đơn dinh dưỡng
            và nhật ký tạ tách biệt hoàn toàn trên từng tài khoản.
          </p>
          <div class="feature-list">
            <div class="feature-item">
              ${icon('book', 20)}
              <div>
                <strong>Hướng dẫn tập theo nhóm cơ</strong>
                <span class="muted small">Mô phỏng chuyển động 3D-Canvas, nhịp thở, tempo và sửa lỗi trực tiếp.</span>
              </div>
            </div>
            <div class="feature-item">
              ${icon('flame', 20)}
              <div>
                <strong>Tính BMR, TDEE &amp; Macro thực chiến</strong>
                <span class="muted small">Tự động tính calo giảm mỡ/tăng cơ, chia bữa ăn và theo dõi món Việt hằng ngày.</span>
              </div>
            </div>
            <div class="feature-item">
              ${icon('calendar', 20)}
              <div>
                <strong>Chia lịch tập &amp; Đếm giờ nghỉ</strong>
                <span class="muted small">Tạo lịch Full Body, Upper/Lower, PPL theo số buổi/tuần, kiểm tra volume và lưu PR 1RM.</span>
              </div>
            </div>
          </div>
        </div>
        <div class="muted small">Dữ liệu lưu bền vững bằng SQLite theo từng tài khoản riêng biệt.</div>
      </aside>

      <main class="auth-panel-wrap">
        <div class="auth-card">
          <div class="auth-founder-banner">
            <img class="auth-founder-photo" src="/media/founder-tthonggym.jpg" alt="TThonggym">
            <div class="auth-founder-meta">
              <div class="brand-mark" style="font-size:1.05rem">
                <span class="brand-badge" style="width:26px;height:26px">${icon('dumbbell', 14)}</span>
                <span>TThonggym</span>
              </div>
              <p class="small muted" style="margin:4px 0 0">
                ${isRegister ? 'Tạo tài khoản cá nhân để lưu lịch tập &amp; thực đơn riêng.' : 'Đăng nhập tài khoản để đồng bộ buổi tập &amp; dinh dưỡng.'}
              </p>
            </div>
          </div>

          <div class="seg-tabs" role="tablist">
            <button type="button" class="seg-tab ${!isRegister ? 'active' : ''}" data-auth-tab="login">Đăng nhập</button>
            <button type="button" class="seg-tab ${isRegister ? 'active' : ''}" data-auth-tab="register">Tạo tài khoản mới</button>
          </div>

          <div id="auth-error-slot">
            ${error ? `<div class="alert-error" style="margin-bottom:14px">${esc(error)}</div>` : ''}
          </div>

          ${isRegister ? `
            <form id="register-form" class="form-stack">
              <div class="form-row-2">
                <div class="field">
                  <label for="reg-username">Tên đăng nhập</label>
                  <input id="reg-username" class="input" name="username" required minlength="3" maxlength="32"
                    value="${esc(r.username)}" placeholder="vd: tuan_gym" autocomplete="username">
                </div>
                <div class="field">
                  <label for="reg-display">Tên hiển thị</label>
                  <input id="reg-display" class="input" name="displayName" required minlength="2" maxlength="50"
                    value="${esc(r.displayName)}" placeholder="vd: Anh Tuấn">
                </div>
              </div>
              <div class="small muted" style="margin-top:-8px">Tên đăng nhập viết liền không dấu, không khoảng trắng (chữ, số, <span class="mono">. _ -</span>).</div>

              <div class="field">
                <label for="reg-pass">Mật khẩu (tối thiểu 6 ký tự)</label>
                <input id="reg-pass" class="input" type="password" name="password" required minlength="6" autocomplete="new-password">
              </div>

              <div class="form-row-2">
                <div class="field">
                  <label for="reg-sex">Giới tính</label>
                  <select id="reg-sex" class="select" name="sex">
                    <option value="male" ${r.sex === 'male' ? 'selected' : ''}>Nam</option>
                    <option value="female" ${r.sex === 'female' ? 'selected' : ''}>Nữ</option>
                  </select>
                </div>
                <div class="field">
                  <label for="reg-age">Tuổi</label>
                  <input id="reg-age" class="input tabular" type="number" name="age" value="${r.age}" min="14" max="85">
                </div>
              </div>

              <div class="form-row-2">
                <div class="field">
                  <label for="reg-height">Chiều cao (cm)</label>
                  <input id="reg-height" class="input tabular" type="number" name="heightCm" value="${r.heightCm}" min="120" max="230">
                </div>
                <div class="field">
                  <label for="reg-weight">Cân nặng (kg)</label>
                  <input id="reg-weight" class="input tabular" type="number" step="0.5" name="weightKg" value="${r.weightKg}" min="35" max="250">
                </div>
              </div>

              <div class="form-row-3">
                <div class="field">
                  <label for="reg-goal">Mục tiêu</label>
                  <select id="reg-goal" class="select" name="goal">
                    <option value="cut" ${r.goal === 'cut' ? 'selected' : ''}>Giảm mỡ</option>
                    <option value="recomp" ${r.goal === 'recomp' ? 'selected' : ''}>Recomp</option>
                    <option value="bulk" ${r.goal === 'bulk' ? 'selected' : ''}>Tăng cơ</option>
                    <option value="maintain" ${r.goal === 'maintain' ? 'selected' : ''}>Duy trì</option>
                  </select>
                </div>
                <div class="field">
                  <label for="reg-days">Buổi / tuần</label>
                  <select id="reg-days" class="select" name="daysPerWeek">
                    <option value="3" ${r.daysPerWeek === 3 ? 'selected' : ''}>3 buổi</option>
                    <option value="4" ${r.daysPerWeek === 4 ? 'selected' : ''}>4 buổi</option>
                    <option value="5" ${r.daysPerWeek === 5 ? 'selected' : ''}>5 buổi</option>
                    <option value="6" ${r.daysPerWeek === 6 ? 'selected' : ''}>6 buổi</option>
                  </select>
                </div>
                <div class="field">
                  <label for="reg-eq">Dụng cụ</label>
                  <select id="reg-eq" class="select" name="equipment">
                    <option value="full_gym" ${r.equipment === 'full_gym' ? 'selected' : ''}>Full Gym</option>
                    <option value="dumbbells" ${r.equipment === 'dumbbells' ? 'selected' : ''}>Tạ đơn</option>
                    <option value="bodyweight" ${r.equipment === 'bodyweight' ? 'selected' : ''}>Bodyweight</option>
                  </select>
                </div>
              </div>

              <button type="submit" class="btn btn-primary" ${loading ? 'disabled' : ''}>
                ${loading ? 'Đang khởi tạo...' : 'Đăng ký &amp; Tạo lộ trình ngay'}
              </button>
            </form>
          ` : `
            <form id="login-form" class="form-stack">
              <div class="field">
                <label for="login-username">Tên đăng nhập</label>
                <input id="login-username" class="input" name="username" required value="${esc(loginUsername)}" placeholder="Nhập username..." autocomplete="username">
              </div>
              <div class="field">
                <label for="login-password">Mật khẩu</label>
                <input id="login-password" class="input" type="password" name="password" required placeholder="Nhập mật khẩu..." autocomplete="current-password">
              </div>
              <button type="submit" class="btn btn-primary" ${loading ? 'disabled' : ''}>
                ${loading ? 'Đang đăng nhập...' : 'Đăng nhập'}
              </button>
            </form>

            ${demoAccounts.length > 0 ? `
              <div class="demo-box">
                <div class="small muted">Dùng thử nhanh tài khoản mẫu (mật khẩu: <span class="mono">demo1234</span>)</div>
                <div class="demo-list">
                  ${demoAccounts.map((acc) => `
                    <button type="button" class="demo-btn" data-demo-user="${esc(acc.username)}">
                      <span><strong>${esc(acc.displayName)}</strong><br><span class="small muted">@${esc(acc.username)}</span></span>
                      <span class="tag tag-accent">Vào nhanh</span>
                    </button>
                  `).join('')}
                </div>
              </div>
            ` : ''}
          `}

          ${canInstallPwa ? `
            <div style="margin-top:16px;padding-top:14px;border-top:1px solid var(--border)">
              <button type="button" class="btn" id="btn-install-pwa" style="width:100%">
                ${icon('download', 16)} Cài TThonggym thành ứng dụng trên máy
              </button>
            </div>
          ` : (showIosHint ? `
            <div style="margin-top:16px;padding-top:14px;border-top:1px solid var(--border)" class="small muted">
              Trên iPhone/iPad (Safari): bấm <strong>Chia sẻ</strong> rồi chọn <strong>Thêm vào Màn hình chính</strong> để cài icon như app.
            </div>
          ` : '')}
        </div>
      </main>
    </div>
  `;
}
