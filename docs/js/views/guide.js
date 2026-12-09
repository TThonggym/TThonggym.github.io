import { esc } from '../api.js';
import { icon } from '../icons.js';

const EQUIPMENT_LABELS = {
  all: 'Tất cả dụng cụ',
  barbell: 'Thanh đòn (Barbell)',
  dumbbell: 'Tạ đơn (Dumbbell)',
  cable: 'Dây cáp (Cable)',
  machine: 'Máy (Machine)',
  bodyweight: 'Trọng lượng cơ thể',
};

const DIFFICULTY_LABELS = {
  beginner: 'Cơ bản',
  intermediate: 'Trung bình',
  advanced: 'Nâng cao',
};

function parseYouTubeEmbedUrl(rawUrl) {
  try {
    const u = new URL(rawUrl);
    if (u.hostname.includes('youtu.be')) {
      const id = u.pathname.replace(/^\//, '').split('/')[0];
      return id ? `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?rel=0` : null;
    }
    if (u.hostname.includes('youtube.com')) {
      if (u.pathname.startsWith('/embed/')) {
        return `https://www.youtube-nocookie.com${u.pathname}?rel=0`;
      }
      if (u.pathname.startsWith('/shorts/')) {
        const id = u.pathname.split('/')[2];
        return id ? `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?rel=0` : null;
      }
      const id = u.searchParams.get('v');
      return id ? `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?rel=0` : null;
    }
  } catch {
    return null;
  }
  return null;
}

export function getSelectedGuideExercise(state) {
  const { muscleGroups, exercises, guideFilter } = state;
  const muscleLabel = new Map(muscleGroups.map((m) => [m.id, m.label]));

  const filtered = exercises.filter((ex) => {
    if (guideFilter.muscle !== 'all') {
      const hit = ex.primaryMuscle === guideFilter.muscle || ex.secondaryMuscles.includes(guideFilter.muscle);
      if (!hit) return false;
    }
    if (guideFilter.equipment !== 'all' && ex.equipment !== guideFilter.equipment) return false;
    if (guideFilter.q.trim()) {
      const q = guideFilter.q.trim().toLowerCase();
      const hay = `${ex.name} ${ex.viName} ${muscleLabel.get(ex.primaryMuscle) || ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const selected = filtered.find((e) => e.id === guideFilter.selectedId) || filtered[0] || null;
  return { filtered, selected, muscleLabel };
}

export function renderGuideView(state) {
  const { muscleGroups, exercises, guideFilter, guideMediaTab, localVideos, anatomy } = state;
  const { filtered, selected, muscleLabel } = getSelectedGuideExercise(state);
  const exById = new Map(exercises.map((e) => [e.id, e]));

  // Import-free reuse of SVG map via window/icons? Wait: icons.js exports renderMuscleMapSvgs; import it cleanly below!
  return renderGuideMarkup({
    muscleGroups,
    filtered,
    selected,
    muscleLabel,
    exById,
    guideFilter,
    guideMediaTab,
    localVideos,
    anatomy: anatomy || {},
  });
}

import { renderMuscleMapSvgs } from '../icons.js';

function renderGuideMarkup({
  muscleGroups,
  filtered,
  selected,
  muscleLabel,
  exById,
  guideFilter,
  guideMediaTab,
  localVideos,
  anatomy,
}) {
  const { frontSvg, backSvg } = renderMuscleMapSvgs(guideFilter.muscle);

  return `
    <div class="guide-layout">
      <aside class="muscle-map-card">
        <div class="panel-header" style="margin-bottom:6px">
          <h3>Bản đồ nhóm cơ</h3>
          ${guideFilter.muscle !== 'all' ? `<button type="button" class="btn btn-ghost btn-sm" data-guide-muscle="all">Xem tất cả</button>` : ''}
        </div>
        <p class="small muted">Chạm trực tiếp vào vùng cơ trên hình hoặc chọn thẻ bên dưới để lọc bài tập.</p>

        <div class="body-svg-grid">
          <div class="body-svg-wrap">
            <span>Mặt trước</span>
            ${frontSvg}
          </div>
          <div class="body-svg-wrap">
            <span>Mặt sau</span>
            ${backSvg}
          </div>
        </div>

        <div class="muscle-pill-grid">
          <button type="button" class="pill-btn ${guideFilter.muscle === 'all' ? 'active' : ''}" data-guide-muscle="all">Tất cả</button>
          ${muscleGroups.map((m) => `
            <button type="button" class="pill-btn ${guideFilter.muscle === m.id ? 'active' : ''}" data-guide-muscle="${esc(m.id)}">
              ${esc(m.label)}
            </button>
          `).join('')}
        </div>
      </aside>

      <div>
        <div class="panel" style="margin-bottom:16px">
          <div class="form-row-2">
            <div class="field">
              <label for="guide-search">Tìm tên bài tập (${filtered.length} bài khớp)</label>
              <input id="guide-search" class="input" type="search" value="${esc(guideFilter.q)}" placeholder="vd: Squat, Bench, Đẩy ngực, Xô...">
            </div>
            <div class="field">
              <label for="guide-equipment">Lọc theo dụng cụ</label>
              <select id="guide-equipment" class="select">
                ${Object.entries(EQUIPMENT_LABELS).map(([k, v]) => `
                  <option value="${k}" ${guideFilter.equipment === k ? 'selected' : ''}>${esc(v)}</option>
                `).join('')}
              </select>
            </div>
          </div>
        </div>

        ${renderAnatomyPanel(anatomy, guideFilter, muscleLabel, exById)}

        ${filtered.length === 0 ? `
          <div class="empty-box">
            <strong>Không tìm thấy bài tập khớp bộ lọc</strong>
            <p class="small">Thử xóa từ khóa hoặc chuyển dụng cụ về "Tất cả dụng cụ".</p>
          </div>
        ` : `
          <div class="exercise-split">
            <div class="exercise-list" role="listbox" aria-label="Danh sách bài tập">
              ${filtered.map((ex) => `
                <button type="button" class="exercise-row ${selected && selected.id === ex.id ? 'active' : ''}" data-select-exercise="${esc(ex.id)}">
                  <div class="exercise-row-inner">
                    ${ex.photos && ex.photos[0] ? `<img class="exercise-thumb" src="${esc(ex.photos[0])}" alt="" loading="lazy">` : ''}
                    <div style="display:grid;gap:6px;min-width:0">
                      <div style="display:flex;justify-content:space-between;gap:8px;align-items:flex-start">
                        <strong>${esc(ex.viName)}</strong>
                        <span class="tag tag-accent">${esc(muscleLabel.get(ex.primaryMuscle) || ex.primaryMuscle)}</span>
                      </div>
                      <div class="small muted">${esc(ex.name)}</div>
                      <div style="display:flex;gap:6px;flex-wrap:wrap">
                        <span class="tag">${esc(EQUIPMENT_LABELS[ex.equipment] || ex.equipment)}</span>
                        <span class="tag tabular">${ex.defaultSets}×${esc(ex.repRange)}</span>
                        ${ex.tempo ? `<span class="tag tabular">Tempo ${esc(ex.tempo)}</span>` : ''}
                      </div>
                    </div>
                  </div>
                </button>
              `).join('')}
            </div>

            ${selected ? renderExerciseInspector(selected, muscleLabel, exById, guideMediaTab, localVideos) : ''}
          </div>
        `}
      </div>
    </div>
  `;
}

function renderVideoStage(ex, localVideos) {
  const autoLocalMatch = localVideos.find((v) => v.name.toLowerCase().includes(ex.id.toLowerCase()));
  const activeUrl = ex.customVideo?.url || autoLocalMatch?.url || '';
  const ytEmbed = activeUrl ? parseYouTubeEmbedUrl(activeUrl) : null;
  const searchHref = `https://www.youtube.com/results?search_query=${encodeURIComponent(`${ex.name} proper form tutorial`)}`;

  return `
    <div class="video-panel-body">
      ${activeUrl ? `
        <div class="video-frame-wrap">
          ${ytEmbed ? `
            <iframe
              src="${esc(ytEmbed)}"
              title="Video hướng dẫn ${esc(ex.viName)}"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowfullscreen>
            </iframe>
          ` : `
            <video src="${esc(activeUrl)}" controls loop playsinline preload="metadata"></video>
          `}
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:8px;flex-wrap:wrap">
          <span class="small muted">Nguồn đang phát: <span class="mono">${esc(ex.customVideo?.title || autoLocalMatch?.name || activeUrl)}</span></span>
          ${ex.customVideo ? `
            <button type="button" class="btn btn-ghost btn-sm" data-del-ex-video="${esc(ex.id)}">Gỡ video đã gắn</button>
          ` : ''}
        </div>
      ` : `
        <div class="empty-box" style="padding:20px 16px">
          <strong>Chưa gắn video thực tế cho bài này</strong>
          <p class="small" style="margin-bottom:12px">
            Anh có thể dán link YouTube / MP4 bên dưới, chọn clip từ <span class="mono">D:\\videogym</span>, hoặc mở nhanh video mẫu trên YouTube.
          </p>
          <a href="${esc(searchHref)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">
            ${icon('play', 14)} Tìm video chuẩn trên YouTube
          </a>
        </div>
      `}

      ${localVideos.length > 0 ? `
        <div style="margin-top:12px;padding-top:10px;border-top:1px solid var(--border)">
          <div class="small muted" style="margin-bottom:6px">Video có sẵn trong <span class="mono">D:\\videogym</span>:</div>
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            ${localVideos.map((v) => `
              <button type="button" class="btn btn-sm" data-attach-local-video="${esc(ex.id)}" data-video-url="${esc(v.url)}" data-video-name="${esc(v.name)}">
                ${icon('play', 13)} ${esc(v.name)} (${v.sizeMb} MB)
              </button>
            `).join('')}
          </div>
        </div>
      ` : `
        <div class="small muted" style="margin-top:10px">
          Mẹo: Chép file <span class="mono">.mp4</span> (ví dụ <span class="mono">${esc(ex.id)}.mp4</span>) vào <span class="mono">D:\\videogym</span> là app tự nhận và phát trực tiếp tại đây.
        </div>
      `}

      <form id="ex-video-form" data-ex-id="${esc(ex.id)}" style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap">
        <input class="input" name="videoUrl" style="flex:1 1 160px;min-width:0" placeholder="Dán link YouTube hoặc .mp4..." value="${esc(ex.customVideo?.url || '')}">
        <button type="submit" class="btn btn-sm">Gắn video</button>
        <a href="${esc(searchHref)}" target="_blank" rel="noopener noreferrer" class="btn btn-ghost btn-sm">Mở YouTube</a>
      </form>
    </div>
  `;
}

function renderExerciseInspector(ex, muscleLabel, exById, guideMediaTab, localVideos) {
  const mistakes = ex.mistakes || [];
  const fixes = ex.fixes || [];
  const alternatives = (ex.alternatives || []).map((id) => exById.get(id)).filter(Boolean);

  return `
    <article class="exercise-inspector" id="exercise-inspector-card">
      <div style="display:flex;justify-content:space-between;gap:12px;align-items:flex-start;flex-wrap:wrap">
        <div>
          <h2>${esc(ex.viName)}</h2>
          <div class="small muted">${esc(ex.name)}</div>
        </div>
        <button type="button" class="btn btn-primary btn-sm" data-quick-train="${esc(ex.id)}">
          ${icon('play', 14)} Tập bài này
        </button>
      </div>

      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:10px">
        <span class="tag tag-accent">Chính: ${esc(muscleLabel.get(ex.primaryMuscle) || ex.primaryMuscle)}</span>
        ${ex.secondaryMuscles.map((s) => `<span class="tag">Phụ: ${esc(muscleLabel.get(s) || s)}</span>`).join('')}
        <span class="tag">${esc(EQUIPMENT_LABELS[ex.equipment] || ex.equipment)}</span>
        <span class="tag">${esc(DIFFICULTY_LABELS[ex.difficulty] || ex.difficulty)}</span>
      </div>

      <div class="motion-stage">
        <div class="motion-tabs" role="tablist">
          <button type="button" class="seg-tab ${guideMediaTab === 'motion' ? 'active' : ''}" data-guide-media-tab="motion">
            Sơ đồ 3D
          </button>
          <button type="button" class="seg-tab ${guideMediaTab === 'photo' ? 'active' : ''}" data-guide-media-tab="photo">
            Người thật
          </button>
          <button type="button" class="seg-tab ${guideMediaTab === 'video' ? 'active' : ''}" data-guide-media-tab="video">
            Video ${ex.customVideo ? '●' : ''}
          </button>
        </div>

        ${guideMediaTab === 'photo' ? renderPhotoStage(ex) : guideMediaTab === 'video' ? renderVideoStage(ex, localVideos) : render3dAnatomyStage(ex)}
      </div>

      ${renderDetailMuscles(ex)}

      <div class="spec-grid-4">
        <div class="spec-cell">
          <div class="small muted">Nhịp độ (Tempo)</div>
          <strong class="tabular">${esc(ex.tempo || '2-1-1-0')}</strong>
          <div class="small muted">${esc(ex.tempoDetail || 'Hạ kiểm soát · Đẩy dứt khoát')}</div>
        </div>
        <div class="spec-cell">
          <div class="small muted">Khối lượng gợi ý</div>
          <strong class="tabular">${ex.defaultSets} set × ${esc(ex.repRange)}</strong>
          <div class="small muted">RPE ${esc(ex.rpeTarget)} · Nghỉ ${ex.restSec}s</div>
        </div>
        <div class="spec-cell" style="grid-column:span 2">
          <div class="small muted">Nhịp thở &amp; Góc quay soi kỹ thuật</div>
          <strong>${esc(ex.cameraAngle || 'Góc ngang bên hông')}</strong>
          <div class="small muted">${esc(ex.breathing || 'Hít sâu khi hạ tạ, thở ra ở đoạn đẩy cuối.')}</div>
        </div>
      </div>

      <div class="guide-section">
        <h4>1. Thiết lập tư thế (Setup chuẩn trước khi nhấc tạ)</h4>
        <ol class="guide-steps">
          ${ex.setup.map((line) => `<li>${esc(line)}</li>`).join('')}
        </ol>
      </div>

      <div class="guide-section">
        <h4>2. Chi tiết chuyển động từng pha</h4>
        <ol class="guide-steps">
          ${ex.execution.map((line) => `<li>${esc(line)}</li>`).join('')}
        </ol>
      </div>

      <div class="guide-section">
        <h4 style="display:flex;align-items:center;gap:6px;color:var(--danger)">
          ${icon('warning', 16)} 3. Lỗi hay gặp &amp; Cách sửa ngay
        </h4>
        <div class="mistake-fix-list">
          ${mistakes.map((m, idx) => `
            <div class="mistake-fix-card">
              <div class="small" style="color:var(--danger)"><strong>Lỗi:</strong> ${esc(m)}</div>
              ${fixes[idx] ? `<div class="small" style="color:var(--success);margin-top:4px"><strong>Cách sửa:</strong> ${esc(fixes[idx])}</div>` : ''}
            </div>
          `).join('')}
        </div>
      </div>

      <div class="guide-section" style="padding:12px;background:var(--bg);border:1px solid var(--border);border-radius:var(--radius-sm)">
        <div class="small"><strong>Cách tăng tiến (Progressive Overload):</strong> ${esc(ex.progressionTip)}</div>
      </div>

      ${alternatives.length > 0 ? `
        <div class="guide-section">
          <h4>Bài tập thay thế cùng nhóm cơ</h4>
          <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px">
            ${alternatives.map((alt) => `
              <button type="button" class="btn btn-sm" data-select-exercise="${esc(alt.id)}">
                ${icon('swap', 13)} ${esc(alt.viName)}
              </button>
            `).join('')}
          </div>
        </div>
      ` : ''}
    </article>
  `;
}

function render3dAnatomyStage(ex) {
  const a3d = ex.anatomy3d || {};
  const muscles = a3d.muscles || [];
  const hasPlate = Boolean(a3d.plate);
  const firstCue = (a3d.phases && a3d.phases[0]) || 'Kéo để xoay 360° hoặc cuộn để phóng to bó cơ.';

  return `
    <div class="motion-canvas-wrap" id="motion-player-root">
      <div class="anatomy3d-topbar">
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;min-width:0">
          <span class="tag tag-accent" id="motion-phase-badge">${a3d.isometric ? 'SIẾT TĨNH CƠ LÕI' : 'PHA HẠ / GIÃN'}</span>
          <span class="small muted" id="anatomy3d-picked-label">Chạm vào bó cơ để xem tên · Kéo để xoay 360°</span>
        </div>
        ${hasPlate ? `
          <div class="anatomy3d-mode-switch">
            <button type="button" class="btn btn-sm active" id="btn-3d-mode-model">Mô hình 3D 360°</button>
            <button type="button" class="btn btn-sm" id="btn-3d-mode-plate">Ảnh 3D tư thế</button>
          </div>
        ` : ''}
      </div>

      <div class="anatomy3d-viewport">
        <div class="anatomy3d-loading" id="anatomy3d-loading">Đang nạp mô hình giải phẫu 3D (177 bó cơ)...</div>
        <canvas id="motion-canvas" aria-label="Mô hình giải phẫu cơ 3D cho ${esc(ex.viName)}"></canvas>
        ${hasPlate ? `
          <img id="anatomy3d-plate-img" class="anatomy3d-plate-img" src="${esc(a3d.plate)}" alt="Ảnh giải phẫu 3D tư thế ${esc(ex.viName)}" hidden>
        ` : ''}
      </div>

      <div class="motion-hud">
        <span class="small" id="motion-cue-text">${esc(firstCue)}</span>
      </div>

      <div class="motion-toolbar">
        <button type="button" class="btn btn-sm" id="btn-motion-play">Tạm dừng</button>
        <button type="button" class="btn btn-sm" id="btn-motion-speed">1x</button>
        <button type="button" class="btn btn-sm" data-cam-view="anterior">Trước</button>
        <button type="button" class="btn btn-sm" data-cam-view="posterior">Sau</button>
        <button type="button" class="btn btn-sm" data-cam-view="front-lateral">Nghiêng</button>
        <button type="button" class="btn btn-sm" data-cam-view="reset">Đặt lại góc</button>
        <button type="button" class="btn btn-sm" id="btn-3d-xray">Lớp cơ sâu</button>
      </div>

      <div class="anatomy3d-legend">
        <div class="anatomy3d-key-row">
          <span class="legend-dot primary"><i></i> Cơ chính</span>
          <span class="legend-dot secondary"><i></i> Cơ phụ</span>
          <span class="legend-dot base"><i></i> Cơ ổn định / nền</span>
          <span class="small muted" style="margin-left:auto">BodyParts3D · CC BY-SA 2.1 JP</span>
        </div>
        ${muscles.length > 0 ? `
          <div class="anatomy3d-muscle-chips">
            ${muscles.map((m) => `
              <span class="tag ${m.role === 'primary' ? 'tag-3d-primary' : 'tag-3d-secondary'}">
                <strong>${esc(m.name)}</strong> · <em>${esc(m.latin)}</em>
              </span>
            `).join('')}
          </div>
        ` : ''}
      </div>
    </div>
  `;
}

function renderPhotoStage(ex) {
  if (!ex.photos || ex.photos.length < 2) {
    return `
      <div class="empty-box" style="padding:20px 16px">
        <strong>Chưa có ảnh người thật cho bài này</strong>
        <p class="small">Chuyển sang tab Video hoặc Sơ đồ để xem chuyển động.</p>
      </div>
    `;
  }
  return `
    <div class="photo-stage" id="photo-player-root">
      <div class="photo-frame">
        <img class="ph-a" src="${esc(ex.photos[0])}" alt="Tư thế bắt đầu: ${esc(ex.viName)}">
        <img class="ph-b" src="${esc(ex.photos[1])}" alt="Tư thế kết thúc: ${esc(ex.viName)}">
        <span class="tag tag-accent photo-badge" id="photo-badge">Tư thế bắt đầu</span>
      </div>
      <label class="small muted" for="photo-scrub" style="display:block;margin-top:8px">Kéo để xem từng khoảnh khắc giữa hai tư thế</label>
      <input id="photo-scrub" class="photo-scrub" type="range" min="0" max="100" value="0" aria-label="Tiến trình chuyển động">
      <div class="motion-hud">
        <span class="small">Nhịp chuẩn: <strong class="tabular">${esc(ex.tempo || '2-1-1-0')}</strong> — ${esc(ex.tempoDetail || 'Hạ kiểm soát · Đẩy dứt khoát')}</span>
      </div>
      <div class="motion-toolbar">
        <button type="button" class="btn btn-sm" id="btn-photo-play">Tạm dừng</button>
        <button type="button" class="btn btn-sm" id="btn-photo-speed">1x</button>
        <button type="button" class="btn btn-sm" id="btn-photo-split">So sánh 2 tư thế</button>
      </div>
      <div class="small muted" style="margin-top:8px">
        Ảnh người thật ở hai tư thế đầu và cuối, chuyển động mượt giữa hai ảnh để dễ nhìn. Đây không phải video quay liên tục.
      </div>
    </div>
  `;
}

function renderDetailMuscles(ex) {
  const dm = ex.detailMuscles || { primary: [], secondary: [] };
  if (dm.primary.length === 0 && dm.secondary.length === 0) return '';
  return `
    <div class="guide-section" style="margin-top:12px">
      <h4>Cơ tham gia chi tiết</h4>
      <div style="display:flex;gap:6px;flex-wrap:wrap">
        ${dm.primary.map((m) => `<span class="tag tag-accent">Chính: ${esc(m)}</span>`).join('')}
        ${dm.secondary.map((m) => `<span class="tag">Phụ: ${esc(m)}</span>`).join('')}
      </div>
    </div>
  `;
}

function renderAnatomyPanel(anatomy, guideFilter, muscleLabel, exById) {
  const info = anatomy[guideFilter.muscle];
  if (guideFilter.muscle === 'all' || !info) {
    return `
      <div class="panel" style="margin-bottom:16px">
        <div class="small muted">Chọn một nhóm cơ trên sơ đồ hoặc bấm thẻ nhóm cơ để xem giải phẫu chi tiết từng bó cơ, chức năng và cách tập đúng.</div>
      </div>
    `;
  }
  return `
    <section class="panel anatomy-panel" style="margin-bottom:16px">
      <div class="panel-header" style="margin-bottom:8px">
        <h3>Giải phẫu: ${esc(muscleLabel.get(guideFilter.muscle) || guideFilter.muscle)}</h3>
        <span class="tag">${info.parts.length} bó / cơ</span>
      </div>
      <p class="small" style="max-width:72ch;margin-bottom:12px">${esc(info.overview)}</p>
      <div class="anatomy-grid">
        ${info.parts.map((p) => `
          <div class="anatomy-card">
            <strong>${esc(p.name)}</strong>
            <div class="small muted" style="font-style:italic">${esc(p.latin)}</div>
            <div class="small"><span class="muted">Vị trí:</span> ${esc(p.location)}</div>
            <div class="small"><span class="muted">Chức năng:</span> ${esc(p.function)}</div>
            <div class="small"><span class="muted">Cách tập:</span> ${esc(p.tip)}</div>
            ${p.exercises.length > 0 ? `
              <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:4px">
                ${p.exercises.map((id) => exById.get(id)).filter(Boolean).map((e) => `
                  <button type="button" class="btn btn-sm" data-select-exercise="${esc(e.id)}">${esc(e.viName)}</button>
                `).join('')}
              </div>
            ` : '<div class="small muted">Không tập riêng; được kích hoạt gián tiếp qua các bài đa khớp.</div>'}
          </div>
        `).join('')}
      </div>
    </section>
  `;
}
