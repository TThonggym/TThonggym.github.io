import { esc } from '../api.js';
import { icon } from '../icons.js';

export function renderProfileView(state) {
  const { user, profile, nutrition } = state;
  const targets = nutrition.targets;
  const hMeters = (Number(profile.height_cm) || 170) / 100;
  const bmi = Math.round(((Number(profile.weight_kg) || 68) / (hMeters * hMeters)) * 10) / 10;
  const idealMin = Math.round(18.5 * hMeters * hMeters);
  const idealMax = Math.round(24.9 * hMeters * hMeters);

  return `
    <div class="grid-2">
      <section class="panel">
        <div class="panel-header">
          <h3>Hồ sơ thể trạng &amp; Mục tiêu</h3>
          <span class="tag">@${esc(user.username)}</span>
        </div>

        <div class="profile-avatar-row" style="margin-bottom:16px">
          ${profile.avatar_data
            ? `<img class="profile-avatar-preview" src="${esc(profile.avatar_data)}" alt="Ảnh đại diện ${esc(user.displayName)}">`
            : `<div class="profile-avatar-preview">${icon('user', 28)}</div>`}
          <div style="display:grid;gap:6px;min-width:0">
            <strong>Ảnh bản thân</strong>
            <div class="small muted">Tải ảnh từ điện thoại hoặc máy tính (tự nén nhẹ để lưu mượt).</div>
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              <input id="pf-avatar-file" type="file" accept="image/*" hidden>
              <button type="button" class="btn btn-sm btn-primary" id="btn-pick-avatar">Chọn / Đổi ảnh</button>
              ${profile.avatar_data ? `<button type="button" class="btn btn-sm btn-ghost" id="btn-clear-avatar">Xóa ảnh</button>` : ''}
            </div>
          </div>
        </div>

        <form id="profile-form" class="form-stack">
          <div class="field">
            <label for="pf-display">Tên hiển thị</label>
            <input id="pf-display" class="input" name="displayName" required value="${esc(user.displayName)}">
          </div>

          <div class="form-row-3">
            <div class="field">
              <label for="pf-sex">Giới tính</label>
              <select id="pf-sex" class="select" name="sex">
                <option value="male" ${profile.sex === 'male' ? 'selected' : ''}>Nam</option>
                <option value="female" ${profile.sex === 'female' ? 'selected' : ''}>Nữ</option>
              </select>
            </div>
            <div class="field">
              <label for="pf-age">Tuổi</label>
              <input id="pf-age" class="input tabular" type="number" name="age" min="14" max="85" value="${profile.age}">
            </div>
            <div class="field">
              <label for="pf-bf">% Mỡ cơ thể</label>
              <input id="pf-bf" class="input tabular" type="number" step="0.5" name="bodyFatPct" value="${profile.body_fat_pct ?? ''}" placeholder="Tùy chọn">
            </div>
          </div>

          <div class="form-row-2">
            <div class="field">
              <label for="pf-height">Chiều cao (cm)</label>
              <input id="pf-height" class="input tabular" type="number" name="heightCm" min="120" max="230" value="${profile.height_cm}">
            </div>
            <div class="field">
              <label for="pf-weight">Cân nặng (kg)</label>
              <input id="pf-weight" class="input tabular" type="number" step="0.5" name="weightKg" min="35" max="250" value="${profile.weight_kg}">
            </div>
          </div>

          <div class="form-row-2">
            <div class="field">
              <label for="pf-goal">Mục tiêu</label>
              <select id="pf-goal" class="select" name="goal">
                <option value="cut" ${profile.goal === 'cut' ? 'selected' : ''}>Giảm mỡ giữ cơ</option>
                <option value="recomp" ${profile.goal === 'recomp' ? 'selected' : ''}>Recomp</option>
                <option value="maintain" ${profile.goal === 'maintain' ? 'selected' : ''}>Duy trì</option>
                <option value="bulk" ${profile.goal === 'bulk' ? 'selected' : ''}>Tăng cơ sạch</option>
              </select>
            </div>
            <div class="field">
              <label for="pf-activity">Vận động</label>
              <select id="pf-activity" class="select" name="activityLevel">
                <option value="sedentary" ${profile.activity_level === 'sedentary' ? 'selected' : ''}>Ít vận động (1.2)</option>
                <option value="light" ${profile.activity_level === 'light' ? 'selected' : ''}>Nhẹ (1.375)</option>
                <option value="moderate" ${profile.activity_level === 'moderate' ? 'selected' : ''}>Trung bình (1.55)</option>
                <option value="active" ${profile.activity_level === 'active' ? 'selected' : ''}>Năng động (1.725)</option>
                <option value="athlete" ${profile.activity_level === 'athlete' ? 'selected' : ''}>Cường độ cao (1.9)</option>
              </select>
            </div>
          </div>

          <div class="form-row-3">
            <div class="field">
              <label for="pf-days">Buổi / tuần</label>
              <select id="pf-days" class="select" name="daysPerWeek">
                <option value="3" ${profile.days_per_week === 3 ? 'selected' : ''}>3 buổi</option>
                <option value="4" ${profile.days_per_week === 4 ? 'selected' : ''}>4 buổi</option>
                <option value="5" ${profile.days_per_week === 5 ? 'selected' : ''}>5 buổi</option>
                <option value="6" ${profile.days_per_week === 6 ? 'selected' : ''}>6 buổi</option>
              </select>
            </div>
            <div class="field">
              <label for="pf-exp">Trình độ</label>
              <select id="pf-exp" class="select" name="experience">
                <option value="beginner" ${profile.experience === 'beginner' ? 'selected' : ''}>Mới tập</option>
                <option value="intermediate" ${profile.experience === 'intermediate' ? 'selected' : ''}>Trung bình</option>
                <option value="advanced" ${profile.experience === 'advanced' ? 'selected' : ''}>Nâng cao</option>
              </select>
            </div>
            <div class="field">
              <label for="pf-eq">Dụng cụ</label>
              <select id="pf-eq" class="select" name="equipment">
                <option value="full_gym" ${profile.equipment === 'full_gym' ? 'selected' : ''}>Full Gym</option>
                <option value="dumbbells" ${profile.equipment === 'dumbbells' ? 'selected' : ''}>Tạ đơn tại nhà</option>
                <option value="bodyweight" ${profile.equipment === 'bodyweight' ? 'selected' : ''}>Bodyweight</option>
              </select>
            </div>
          </div>

          <button type="submit" class="btn btn-primary">${icon('check', 16)} Cập nhật hồ sơ</button>
        </form>
      </section>

      <div style="display:grid;gap:18px">
        <section class="panel">
          <div class="panel-header">
            <h3>Tổng hợp chỉ số hiện tại</h3>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
            <div class="stat-cell">
              <div class="stat-label">BMR / TDEE</div>
              <div class="stat-value tabular" style="font-size:1.2rem">${targets.bmr} / ${targets.tdee}</div>
              <div class="stat-sub">${esc(targets.formulaUsed)}</div>
            </div>
            <div class="stat-cell">
              <div class="stat-label">Mục tiêu Calo</div>
              <div class="stat-value tabular" style="font-size:1.2rem;color:var(--accent)">${targets.targetCalories} kcal</div>
              <div class="stat-sub">P ${targets.proteinG}g · C ${targets.carbsG}g · F ${targets.fatG}g</div>
            </div>
            <div class="stat-cell">
              <div class="stat-label">Chỉ số BMI</div>
              <div class="stat-value tabular" style="font-size:1.2rem">${bmi}</div>
              <div class="stat-sub">Mức chuẩn chiều cao này: ${idealMin}–${idealMax} kg</div>
            </div>
            <div class="stat-cell">
              <div class="stat-label">Nước &amp; Chất xơ/ngày</div>
              <div class="stat-value tabular" style="font-size:1.2rem;color:var(--water)">${targets.waterMl} ml</div>
              <div class="stat-sub">Chất xơ mục tiêu: ${targets.fiberG}g/ngày</div>
            </div>
          </div>
        </section>

        <section class="panel">
          <div class="panel-header">
            <h3>Đổi mật khẩu tài khoản</h3>
          </div>
          <form id="change-password-form" class="form-stack">
            <div class="form-row-2">
              <div class="field">
                <label for="cp-current">Mật khẩu hiện tại</label>
                <input id="cp-current" class="input" type="password" name="currentPassword" required autocomplete="current-password">
              </div>
              <div class="field">
                <label for="cp-new">Mật khẩu mới (≥6 ký tự)</label>
                <input id="cp-new" class="input" type="password" name="newPassword" required minlength="6" autocomplete="new-password">
              </div>
            </div>
            <div>
              <button type="submit" class="btn">Cập nhật mật khẩu</button>
            </div>
          </form>
        </section>

        <section class="panel">
          <div class="panel-header">
            <h3>Đa người dùng &amp; Quản lý phiên</h3>
          </div>
          <p class="small muted" style="margin-bottom:14px">
            Tất cả lịch tập, nhật ký ăn uống, món tự tạo và kỷ lục PR của tài khoản <strong>@${esc(user.username)}</strong> được lưu riêng biệt trong cơ sở dữ liệu.
            Bạn có thể đăng xuất để đăng nhập tài khoản khác hoặc tạo thêm thành viên mới.
          </p>
          <button type="button" class="btn btn-danger" id="btn-profile-logout">
            ${icon('logout', 16)} Đăng xuất / Đổi tài khoản
          </button>
        </section>
      </div>
    </div>
  `;
}
