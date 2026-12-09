import { esc } from '../api.js';
import { icon } from '../icons.js';

export function formatClock(totalSec) {
  const s = Math.max(0, Math.round(totalSec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

export function renderWorkoutView(state) {
  const { user, activePlan, workoutDraft, workouts, nutrition, exercises, timer } = state;
  const prs = workouts.personalRecords || [];
  const sessions = workouts.sessions || [];
  const targets = nutrition.targets;
  const totals = nutrition.totals;
  const liveVolumeKg = Math.round(
    workoutDraft.entries.reduce(
      (sum, entry) => sum + entry.sets.reduce((sSum, s) => sSum + (Number(s.weightKg) || 0) * (Number(s.reps) || 0), 0),
      0
    ) * 10
  ) / 10;

  return `
    <div class="stat-strip">
      <div class="stat-cell">
        <div class="stat-label">Học viên đang đăng nhập</div>
        <div class="stat-value" style="font-size:1.2rem">${esc(user.displayName)}</div>
        <div class="stat-sub">@${esc(user.username)} · ${esc(targets.goalLabel)}</div>
      </div>
      <div class="stat-cell">
        <div class="stat-label">Dinh dưỡng hôm nay</div>
        <div class="stat-value tabular">${totals.kcal} <span class="small muted">/ ${targets.targetCalories}</span></div>
        <div class="stat-sub">Đạm ${totals.protein}g / ${targets.proteinG}g · Nước ${nutrition.waterMl}ml</div>
      </div>
      <div class="stat-cell">
        <div class="stat-label">Buổi tập đã hoàn thành</div>
        <div class="stat-value tabular">${sessions.length}</div>
        <div class="stat-sub">${activePlan ? esc(activePlan.name) : 'Chưa kích hoạt lịch tập'}</div>
      </div>
      <div class="stat-cell">
        <div class="stat-label">Kỷ lục 1RM nổi bật</div>
        <div class="stat-value tabular">${prs[0] ? `${prs[0].best1RM} kg` : '--'}</div>
        <div class="stat-sub">${prs[0] ? esc(prs[0].name) : 'Lưu buổi tập đầu để tính PR'}</div>
      </div>
    </div>

    <div class="timer-bar">
      <div style="display:flex;align-items:center;gap:14px">
        ${icon('clock', 22)}
        <div>
          <div class="small muted">Đồng hồ nghỉ giữa set</div>
          <div id="rest-clock-display" class="timer-clock">${formatClock(timer.remainingSec)}</div>
        </div>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button type="button" class="btn btn-sm" data-timer-start="60">60s</button>
        <button type="button" class="btn btn-sm" data-timer-start="90">90s</button>
        <button type="button" class="btn btn-sm" data-timer-start="120">120s</button>
        <button type="button" class="btn btn-sm" data-timer-start="180">180s</button>
        <button type="button" class="btn btn-sm" id="btn-timer-plus15">+15s</button>
        <button type="button" class="btn btn-ghost btn-sm" id="btn-timer-stop">${timer.running ? 'Dừng' : 'Đặt lại'}</button>
      </div>
    </div>

    <div class="grid-sidebar-right">
      <section class="panel">
        <div class="panel-header" style="flex-wrap:wrap">
          <h3>Nhật ký buổi tập trực tiếp</h3>
          ${activePlan && activePlan.days.length > 0 ? `
            <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
              <select id="workout-day-picker" class="select" style="width:auto;max-width:260px">
                ${activePlan.days.map((d, i) => `
                  <option value="${i}" ${workoutDraft.selectedDayIdx === i ? 'selected' : ''}>${esc(d.name)}</option>
                `).join('')}
              </select>
              <button type="button" class="btn btn-sm" id="btn-load-plan-day">Nạp buổi</button>
            </div>
          ` : ''}
        </div>

        <div class="form-row-3" style="margin-bottom:14px">
          <div class="field" style="grid-column:span 2">
            <label for="wo-day-name">Tên buổi tập</label>
            <input id="wo-day-name" class="input" value="${esc(workoutDraft.dayName)}">
          </div>
          <div class="field">
            <label for="wo-duration">Thời lượng (phút)</label>
            <input id="wo-duration" class="input tabular" type="number" min="5" max="240" value="${workoutDraft.durationMin}">
          </div>
        </div>

        ${workoutDraft.entries.length === 0 ? `
          <div class="empty-box">
            <strong>Chưa có bài tập nào trong buổi đang mở</strong>
            <p class="small">Chọn buổi từ lịch tập ở trên hoặc thêm bài thủ công bên dưới.</p>
          </div>
        ` : `
          <div style="display:grid;gap:14px">
            ${workoutDraft.entries.map((entry, eIdx) => `
              <div class="day-card" style="padding:14px">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px">
                  <div>
                    <strong>${esc(entry.name)}</strong>
                    <div class="small muted">Gợi ý: ${esc(entry.repRange || '8-12')} rep · Nghỉ ${entry.restSec || 90}s</div>
                  </div>
                  <div style="display:flex;gap:6px">
                    <button type="button" class="btn btn-sm" data-wo-add-set="${eIdx}">${icon('plus', 14)} Set</button>
                    <button type="button" class="btn btn-ghost btn-icon" data-wo-del-ex="${eIdx}" title="Xóa bài">${icon('trash', 15)}</button>
                  </div>
                </div>

                <div class="set-grid small muted" style="margin-top:0;margin-bottom:4px">
                  <span>Set</span>
                  <span>Tạ (kg)</span>
                  <span>Số rep</span>
                  <span>RPE</span>
                  <span>Xong</span>
                </div>

                ${entry.sets.map((s, sIdx) => `
                  <div class="set-grid">
                    <span class="tabular muted">#${sIdx + 1}</span>
                    <input class="input tabular" style="padding:6px 8px" type="number" step="0.5" min="0"
                      value="${s.weightKg}" data-wo-set="${eIdx}:${sIdx}:weightKg" aria-label="Tạ kg">
                    <input class="input tabular" style="padding:6px 8px" type="number" min="0" max="100"
                      value="${s.reps}" data-wo-set="${eIdx}:${sIdx}:reps" aria-label="Số rep">
                    <input class="input tabular" style="padding:6px 8px" type="number" step="0.5" min="5" max="10"
                      value="${s.rpe ?? 8}" data-wo-set="${eIdx}:${sIdx}:rpe" aria-label="RPE">
                    <div style="display:flex;gap:4px;align-items:center">
                      <button type="button" class="set-check ${s.done ? 'done' : ''}"
                        data-wo-toggle="${eIdx}:${sIdx}" data-rest="${entry.restSec || 90}" title="Hoàn thành set &amp; bấm giờ nghỉ">
                        ${icon('check', 16)}
                      </button>
                      ${entry.sets.length > 1 ? `
                        <button type="button" class="btn btn-ghost btn-icon" style="padding:4px" data-wo-del-set="${eIdx}:${sIdx}" title="Xóa set này">
                          ${icon('trash', 13)}
                        </button>
                      ` : ''}
                    </div>
                  </div>
                `).join('')}
              </div>
            `).join('')}
          </div>
        `}

        <div style="display:flex;gap:8px;margin-top:14px;padding-top:14px;border-top:1px solid var(--border);flex-wrap:wrap">
          <select id="wo-extra-ex" class="select" style="flex:1;min-width:220px">
            ${exercises.map((e) => `<option value="${esc(e.id)}">${esc(e.viName)}</option>`).join('')}
          </select>
          <button type="button" class="btn" id="btn-wo-add-ex">${icon('plus', 15)} Thêm bài vào buổi</button>
        </div>

        <div class="field" style="margin-top:14px">
          <label for="wo-notes">Ghi chú buổi tập (cảm giác tạ, khớp vai/lưng...)</label>
          <textarea id="wo-notes" class="textarea" rows="2" placeholder="vd: Hôm nay ngủ đủ nên Bench lên thêm 2.5kg mượt...">${esc(workoutDraft.notes)}</textarea>
        </div>

        <div style="margin-top:14px;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
          <div class="small muted tabular">Tổng volume dự kiến: <strong id="live-volume-display">${liveVolumeKg} kg</strong></div>
          <button type="button" class="btn btn-primary" id="btn-save-workout">
            ${icon('check', 16)} Hoàn thành &amp; Lưu buổi tập
          </button>
        </div>
      </section>

      <div style="display:grid;gap:18px">
        <section class="panel">
          <div class="panel-header">
            <h3>Kỷ lục sức mạnh ước tính (1RM Epley)</h3>
          </div>
          ${prs.length === 0 ? `
            <div class="empty-box">
              <strong>Chưa có dữ liệu PR</strong>
              <p class="small">Lưu buổi tập đầu tiên để hệ thống tự tính 1RM tối đa theo từng bài.</p>
            </div>
          ` : `
            <div class="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Bài tập</th>
                    <th class="num">Mức tốt nhất</th>
                    <th class="num">1RM</th>
                  </tr>
                </thead>
                <tbody>
                  ${prs.slice(0, 8).map((pr) => `
                    <tr>
                      <td><strong>${esc(pr.name)}</strong><div class="small muted">${esc(pr.date)}</div></td>
                      <td class="num">${pr.weightKg}kg × ${pr.reps}</td>
                      <td class="num"><span class="tag tag-accent">${pr.best1RM} kg</span></td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          `}
        </section>

        <section class="panel">
          <div class="panel-header">
            <h3>Lịch sử tập gần đây</h3>
          </div>
          ${sessions.length === 0 ? `
            <div class="empty-box">
              <strong>Chưa có lịch sử tập</strong>
              <p class="small">Mỗi tài khoản có nhật ký riêng biệt — bắt đầu từ nút Lưu buổi tập bên trái.</p>
            </div>
          ` : `
            <div style="display:grid;gap:10px">
              ${sessions.slice(0, 8).map((s) => `
                <div style="padding:12px;background:var(--bg);border:1px solid var(--border);border-radius:var(--radius-sm);display:flex;justify-content:space-between;gap:10px;align-items:flex-start">
                  <div>
                    <strong>${esc(s.dayName)}</strong>
                    <div class="small muted tabular">${esc(s.sessionDate)} · ${s.durationMin} phút · Tổng volume: <strong>${s.totalVolumeKg} kg</strong></div>
                    ${(s.entries || []).length > 0 ? `
                      <div class="small muted" style="margin-top:4px">
                        ${s.entries.map((en) => `${esc(en.name)}: ${en.sets.map((st) => `${st.weightKg}kg×${st.reps}`).join(', ')}`).join(' · ')}
                      </div>
                    ` : ''}
                    ${s.notes ? `<div class="small" style="margin-top:4px">${esc(s.notes)}</div>` : ''}
                  </div>
                  <button type="button" class="btn btn-ghost btn-icon" data-del-workout="${s.id}" title="Xóa buổi tập">
                    ${icon('trash', 15)}
                  </button>
                </div>
              `).join('')}
            </div>
          `}
        </section>
      </div>
    </div>
  `;
}
