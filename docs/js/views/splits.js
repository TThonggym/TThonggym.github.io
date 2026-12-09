import { esc } from '../api.js';
import { icon } from '../icons.js';

const WEEK_DAYS = ['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7', 'CN'];

const ZONE_INFO = {
  optimal: { label: 'Tối ưu (10-20 set)', cls: 'tag-success' },
  maintenance: { label: 'Duy trì (6-9 set)', cls: 'tag-warning' },
  low: { label: 'Ít (<6 set)', cls: 'tag-danger' },
  high: { label: 'Cao (>22 set)', cls: 'tag-accent' },
};

export function renderSplitsView(state) {
  const { profile, splitDraft, plans, activePlan, exercises, muscleGroups } = state;
  const current = splitDraft || activePlan;
  const muscleLabel = new Map(muscleGroups.map((m) => [m.id, m.label]));

  return `
    <section class="panel" style="margin-bottom:18px">
      <div class="panel-header">
        <h3>Bộ chia lịch tập thông minh</h3>
        ${plans.length > 0 ? `<span class="tag">${plans.length} lịch đã lưu</span>` : ''}
      </div>
      <form id="split-gen-form" class="split-gen-grid">
        <div class="field">
          <label for="sg-days">Số buổi / tuần</label>
          <select id="sg-days" class="select" name="daysPerWeek">
            <option value="3" ${profile.days_per_week === 3 ? 'selected' : ''}>3 buổi / tuần</option>
            <option value="4" ${profile.days_per_week === 4 ? 'selected' : ''}>4 buổi / tuần</option>
            <option value="5" ${profile.days_per_week === 5 ? 'selected' : ''}>5 buổi / tuần</option>
            <option value="6" ${profile.days_per_week === 6 ? 'selected' : ''}>6 buổi / tuần</option>
          </select>
        </div>
        <div class="field">
          <label for="sg-type">Kiểu chia lịch</label>
          <select id="sg-type" class="select" name="splitType">
            <option value="auto">Tự động theo số buổi</option>
            <option value="full_body">Full Body (3 buổi)</option>
            <option value="upper_lower">Upper / Lower (4 buổi)</option>
            <option value="ppl_ul">PPL + Upper/Lower (5 buổi)</option>
            <option value="ppl">Push / Pull / Legs (6 buổi)</option>
          </select>
        </div>
        <div class="field">
          <label for="sg-eq">Dụng cụ sẵn có</label>
          <select id="sg-eq" class="select" name="equipment">
            <option value="full_gym" ${profile.equipment === 'full_gym' ? 'selected' : ''}>Phòng Gym đầy đủ</option>
            <option value="dumbbells" ${profile.equipment === 'dumbbells' ? 'selected' : ''}>Tạ đơn + Ghế tại nhà</option>
            <option value="bodyweight" ${profile.equipment === 'bodyweight' ? 'selected' : ''}>Bodyweight / Xà</option>
          </select>
        </div>
        <div class="field">
          <label for="sg-exp">Trình độ</label>
          <select id="sg-exp" class="select" name="experience">
            <option value="beginner" ${profile.experience === 'beginner' ? 'selected' : ''}>Mới tập (&lt;6 tháng)</option>
            <option value="intermediate" ${profile.experience === 'intermediate' ? 'selected' : ''}>Trung bình (6-24 tháng)</option>
            <option value="advanced" ${profile.experience === 'advanced' ? 'selected' : ''}>Nâng cao (&gt;2 năm)</option>
          </select>
        </div>
        <div class="field">
          <label for="sg-goal">Mục tiêu</label>
          <select id="sg-goal" class="select" name="goal">
            <option value="cut" ${profile.goal === 'cut' ? 'selected' : ''}>Giảm mỡ</option>
            <option value="recomp" ${profile.goal === 'recomp' ? 'selected' : ''}>Recomp</option>
            <option value="bulk" ${profile.goal === 'bulk' ? 'selected' : ''}>Tăng cơ</option>
            <option value="maintain" ${profile.goal === 'maintain' ? 'selected' : ''}>Duy trì</option>
          </select>
        </div>
        <button type="submit" class="btn btn-primary">${icon('swap', 16)} Tạo gợi ý</button>
      </form>

      ${plans.length > 0 ? `
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px;padding-top:12px;border-top:1px solid var(--border);align-items:center">
          <span class="small muted">Lịch đã lưu của bạn:</span>
          ${plans.map((p) => `
            <span style="display:inline-flex;align-items:center;gap:4px">
              <button type="button" class="btn btn-sm ${p.isActive ? 'btn-primary' : ''}" data-activate-plan="${p.id}">
                ${esc(p.name)} (${p.daysPerWeek}d)
              </button>
              ${!p.isActive ? `
                <button type="button" class="btn btn-ghost btn-icon" data-del-plan="${p.id}" title="Xóa lịch này">
                  ${icon('trash', 14)}
                </button>
              ` : ''}
            </span>
          `).join('')}
        </div>
      ` : ''}
    </section>

    ${!current ? `
      <div class="empty-box">
        <strong>Bạn chưa có lịch tập nào</strong>
        <p class="small">Chọn số buổi/tuần ở trên rồi bấm "Tạo gợi ý" để hệ thống thiết kế lịch tập ngay.</p>
      </div>
    ` : `
      <div class="grid-sidebar-right">
        <div>
          <section class="panel">
            <div class="panel-header" style="flex-wrap:wrap">
              <div style="flex:1;min-width:220px">
                <input id="plan-name-input" class="input" value="${esc(current.name)}" aria-label="Tên lịch tập" style="font-weight:700;font-size:1.05rem">
                ${current.rationale ? `<p class="small muted" style="margin-top:6px">${esc(current.rationale)}</p>` : ''}
              </div>
              <div style="display:flex;gap:8px;flex-wrap:wrap">
                ${current.id ? `
                  <button type="button" class="btn btn-primary" id="btn-update-active-plan">
                    ${icon('check', 16)} Cập nhật lịch này
                  </button>
                ` : ''}
                <button type="button" class="btn ${current.id ? '' : 'btn-primary'}" id="btn-save-active-plan">
                  ${icon('plus', 16)} Lưu thành lịch mới
                </button>
              </div>
            </div>

            ${current.weekMap ? `
              <div class="week-strip">
                ${WEEK_DAYS.map((wd, idx) => {
                  const slot = current.weekMap[idx] || 'Nghỉ';
                  const isTrain = slot !== 'Nghỉ' && !slot.startsWith('Nghỉ');
                  return `
                    <div class="week-day ${isTrain ? 'train' : ''}">
                      <strong>${wd}</strong>
                      <span>${esc(slot)}</span>
                    </div>
                  `;
                }).join('')}
              </div>
            ` : ''}
          </section>

          <div class="day-list">
            ${current.days.map((day, dayIdx) => `
              <section class="day-card">
                <div class="panel-header">
                  <div>
                    <h3>${esc(day.name)}</h3>
                    <div class="small muted">${esc(day.focus || '')} · Ước tính ~${day.estimatedMin || 45} phút</div>
                  </div>
                  <button type="button" class="btn btn-sm" data-start-day="${dayIdx}">
                    ${icon('play', 14)} Tập buổi này
                  </button>
                </div>

                <div class="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Bài tập</th>
                        <th style="width:74px">Set</th>
                        <th style="width:94px">Rep</th>
                        <th style="width:82px">Nghỉ (s)</th>
                        <th></th>
                      </tr>
                    </thead>
                    <tbody>
                      ${day.exercises.map((item, exIdx) => `
                        <tr>
                          <td>
                            <strong>${esc(item.name)}</strong>
                            <div class="small muted">${esc(muscleLabel.get(item.primaryMuscle) || item.primaryMuscle || '')}</div>
                          </td>
                          <td>
                            <input class="input tabular" style="padding:5px 8px" type="number" min="1" max="8"
                              value="${item.sets}" data-edit-day="${dayIdx}" data-edit-ex="${exIdx}" data-field="sets">
                          </td>
                          <td>
                            <input class="input tabular" style="padding:5px 8px" type="text"
                              value="${esc(item.repRange)}" data-edit-day="${dayIdx}" data-edit-ex="${exIdx}" data-field="repRange">
                          </td>
                          <td>
                            <input class="input tabular" style="padding:5px 8px" type="number" min="30" max="300" step="15"
                              value="${item.restSec}" data-edit-day="${dayIdx}" data-edit-ex="${exIdx}" data-field="restSec">
                          </td>
                          <td class="num">
                            <button type="button" class="btn btn-ghost btn-icon" data-remove-plan-ex="${dayIdx}:${exIdx}" title="Bỏ bài này">
                              ${icon('trash', 15)}
                            </button>
                          </td>
                        </tr>
                      `).join('')}
                    </tbody>
                  </table>
                </div>

                <div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap">
                  <select class="select" data-add-select="${dayIdx}" style="flex:1;min-width:180px;max-width:340px">
                    ${exercises.map((e) => `<option value="${esc(e.id)}">[${esc(muscleLabel.get(e.primaryMuscle) || e.primaryMuscle)}] ${esc(e.viName)}</option>`).join('')}
                  </select>
                  <button type="button" class="btn btn-sm" data-add-plan-ex="${dayIdx}">
                    ${icon('plus', 14)} Thêm bài
                  </button>
                </div>
              </section>
            `).join('')}
          </div>
        </div>

        <aside class="panel" style="position:sticky;top:76px">
          <div class="panel-header">
            <h3>Phân bổ Volume hàng tuần</h3>
          </div>
          <p class="small muted" style="margin-bottom:12px">
            Đếm tổng số set hiệu dụng/tuần (nhóm cơ chính tính 1 set, nhóm cơ phụ tính 0.5 set). Mức tối ưu phát triển cơ là 10-20 set/tuần.
          </p>
          <div>
            ${(current.volumeSummary || []).map((v) => {
              const info = ZONE_INFO[v.zone] || ZONE_INFO.optimal;
              const width = Math.min(100, Math.round((v.weeklySets / 22) * 100));
              return `
                <div class="volume-row">
                  <strong class="small">${esc(muscleLabel.get(v.muscle) || v.muscle)}</strong>
                  <div class="progress-track" style="margin-top:0">
                    <div class="progress-fill" style="width:${width}%"></div>
                  </div>
                  <div class="num small tabular">
                    <strong>${v.weeklySets}</strong> set
                  </div>
                </div>
                <div style="text-align:right;margin-bottom:6px">
                  <span class="tag ${info.cls}">${esc(info.label)}</span>
                </div>
              `;
            }).join('')}
          </div>
        </aside>
      </div>
    `}
  `;
}
