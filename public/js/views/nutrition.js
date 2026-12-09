import { esc } from '../api.js';
import { icon } from '../icons.js';

function pct(val, target) {
  if (!target || target <= 0) return 0;
  return Math.min(100, Math.round((val / target) * 100));
}

export function renderNutritionView(state) {
  const { nutrition, foods, profile, nutritionDraft, nutritionPreview } = state;
  const targets = nutritionPreview || nutrition.targets;
  const totals = nutrition.totals;
  const waterMl = nutrition.waterMl;

  const calPct = pct(totals.kcal, targets.targetCalories);
  const proPct = pct(totals.protein, targets.proteinG);
  const carbPct = pct(totals.carbs, targets.carbsG);
  const fatPct = pct(totals.fat, targets.fatG);
  const waterPct = pct(waterMl, targets.waterMl);

  const foodSearch = (nutritionDraft.search || '').trim().toLowerCase();
  const filteredFoods = foodSearch
    ? foods.filter((f) => `${f.name} ${f.category}`.toLowerCase().includes(foodSearch))
    : foods;
  const selectedFood = filteredFoods.find((f) => f.id === nutritionDraft.foodId) || filteredFoods[0] || foods[0];
  const customFoods = foods.filter((f) => f.isCustom);
  const previewGrams = Math.max(1, Number(nutritionDraft.grams) || 100);
  const previewRatio = previewGrams / 100;

  return `
    <div class="stat-strip">
      <div class="stat-cell">
        <div class="stat-label">Calo hôm nay (${esc(nutrition.date)})</div>
        <div class="stat-value tabular">${totals.kcal} <span class="small muted">/ ${targets.targetCalories} kcal</span></div>
        <div class="progress-track"><div class="progress-fill ${totals.kcal > targets.targetCalories * 1.08 ? 'over' : ''}" style="width:${calPct}%"></div></div>
        <div class="stat-sub">Còn lại: ${Math.max(0, targets.targetCalories - totals.kcal)} kcal (${targets.calorieDelta >= 0 ? '+' : ''}${targets.calorieDelta} so với TDEE)</div>
      </div>
      <div class="stat-cell">
        <div class="stat-label">Chất đạm (Protein)</div>
        <div class="stat-value tabular" style="color:var(--protein)">${totals.protein}g <span class="small muted">/ ${targets.proteinG}g</span></div>
        <div class="progress-track"><div class="progress-fill protein" style="width:${proPct}%"></div></div>
        <div class="stat-sub">Đạt ${proPct}% mục tiêu xây/giữ cơ</div>
      </div>
      <div class="stat-cell">
        <div class="stat-label">Tinh bột (Carbs)</div>
        <div class="stat-value tabular" style="color:var(--carbs)">${totals.carbs}g <span class="small muted">/ ${targets.carbsG}g</span></div>
        <div class="progress-track"><div class="progress-fill carbs" style="width:${carbPct}%"></div></div>
        <div class="stat-sub">Chất xơ mục tiêu: ${targets.fiberG}g/ngày</div>
      </div>
      <div class="stat-cell">
        <div class="stat-label">Chất béo (Fat) &amp; Nước</div>
        <div class="stat-value tabular" style="color:var(--fat)">${totals.fat}g <span class="small muted">/ ${targets.fatG}g</span></div>
        <div class="progress-track"><div class="progress-fill fat" style="width:${fatPct}%"></div></div>
        <div class="stat-sub">Nước: ${waterMl} / ${targets.waterMl} ml (${waterPct}%)</div>
      </div>
    </div>

    <div class="grid-sidebar-right">
      <div style="display:grid;gap:18px">
        <section class="panel">
          <div class="panel-header">
            <h3>Nhật ký ăn uống &amp; Nước</h3>
            <div style="display:flex;gap:8px;align-items:center">
              <input id="nutrition-date" class="input" type="date" value="${esc(nutrition.date)}" style="width:auto;padding:6px 10px">
            </div>
          </div>

          <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:12px;background:var(--bg);border:1px solid var(--border);border-radius:var(--radius-sm);margin-bottom:16px">
            <span style="display:inline-flex;align-items:center;gap:6px;font-weight:600;color:var(--water)">
              ${icon('droplet', 16)} Nước: <span class="tabular">${waterMl} / ${targets.waterMl} ml</span>
            </span>
            <button type="button" class="btn btn-sm" data-water-delta="250">+250ml</button>
            <button type="button" class="btn btn-sm" data-water-delta="500">+500ml</button>
            <button type="button" class="btn btn-ghost btn-sm" data-water-delta="-250">-250ml</button>
          </div>

          <form id="add-meal-form" class="form-stack">
            <div class="form-row-2">
              <div class="field">
                <label for="meal-slot">Bữa ăn</label>
                <select id="meal-slot" class="select" name="mealSlot">
                  ${targets.mealSlots.map((s) => `<option value="${esc(s.name)}" ${nutritionDraft.mealSlot === s.name ? 'selected' : ''}>${esc(s.name)}</option>`).join('')}
                </select>
              </div>
              <div class="field">
                <label for="meal-food-search">Lọc nhanh món ăn</label>
                <input id="meal-food-search" class="input" type="search" value="${esc(nutritionDraft.search || '')}" placeholder="Gõ: ức gà, cơm, phở, whey..." style="margin-bottom:6px">
                <select id="meal-food" class="select" name="foodId">
                  ${filteredFoods.length === 0 ? `<option value="">Không có món khớp "${esc(nutritionDraft.search || '')}"</option>` : filteredFoods.map((f) => `
                    <option value="${esc(f.id)}" ${selectedFood && selectedFood.id === f.id ? 'selected' : ''}>
                      [${esc(f.category)}] ${esc(f.name)}
                    </option>
                  `).join('')}
                </select>
              </div>
            </div>

            <div class="form-row-2" style="align-items:end">
              <div class="field">
                <label for="meal-grams">Khối lượng (gram)</label>
                <div style="display:flex;gap:8px;flex-wrap:wrap">
                  <input id="meal-grams" class="input tabular" style="flex:1;min-width:90px" type="number" name="grams" min="1" max="3000" value="${previewGrams}">
                  ${selectedFood ? `
                    <button type="button" class="btn btn-sm" id="btn-use-serving" data-serving="${selectedFood.servingGrams}">
                      1 phần (${selectedFood.servingGrams}g)
                    </button>
                  ` : ''}
                </div>
              </div>
              <button type="submit" class="btn btn-primary">${icon('plus', 16)} Thêm vào bữa</button>
            </div>

            ${selectedFood ? `
              <div class="small muted tabular" id="meal-live-preview">
                Ước tính ${previewGrams}g: <strong>${Math.round(selectedFood.kcal * previewRatio)} kcal</strong>
                · Đạm ${(selectedFood.protein * previewRatio).toFixed(1)}g
                · Tinh bột ${(selectedFood.carbs * previewRatio).toFixed(1)}g
                · Béo ${(selectedFood.fat * previewRatio).toFixed(1)}g
              </div>
            ` : ''}
          </form>

          <div style="margin-top:18px">
            ${nutrition.logs.length === 0 ? `
              <div class="empty-box">
                <strong>Chưa có món ăn nào trong ngày ${esc(nutrition.date)}</strong>
                <p class="small">Chọn món ăn quen thuộc ở trên để bắt đầu theo dõi lượng calo &amp; macro.</p>
              </div>
            ` : `
              <div class="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Bữa</th>
                      <th>Món ăn</th>
                      <th class="num">Gram</th>
                      <th class="num">Kcal</th>
                      <th class="num">P / C / F</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    ${nutrition.logs.map((item) => `
                      <tr>
                        <td><span class="tag">${esc(item.meal_slot)}</span></td>
                        <td>${esc(item.food_name)}</td>
                        <td class="num">${item.grams}g</td>
                        <td class="num"><strong>${item.kcal}</strong></td>
                        <td class="num">${item.protein} / ${item.carbs} / ${item.fat}</td>
                        <td class="num">
                          <button type="button" class="btn btn-ghost btn-icon" data-del-meal="${item.id}" title="Xóa món">
                            ${icon('trash', 15)}
                          </button>
                        </td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
            `}
          </div>
        </section>

        <section class="panel">
          <div class="panel-header">
            <h3>Tạo món ăn riêng (lưu cho tài khoản bạn)</h3>
          </div>
          <form id="custom-food-form" class="form-stack">
            <div class="form-row-2">
              <div class="field">
                <label for="cf-name">Tên món (theo 100g)</label>
                <input id="cf-name" class="input" name="name" required placeholder="vd: Cơm gà xé quán quen">
              </div>
              <div class="field">
                <label for="cf-serving">1 khẩu phần chuẩn (g)</label>
                <input id="cf-serving" class="input tabular" type="number" name="servingGrams" value="250" min="1">
              </div>
            </div>
            <div class="form-row-2">
              <div class="form-row-2">
                <div class="field">
                  <label for="cf-kcal">Kcal / 100g</label>
                  <input id="cf-kcal" class="input tabular" type="number" step="0.1" name="kcal" required value="160">
                </div>
                <div class="field">
                  <label for="cf-pro">Đạm (g/100g)</label>
                  <input id="cf-pro" class="input tabular" type="number" step="0.1" name="protein" required value="12">
                </div>
              </div>
              <div class="form-row-2">
                <div class="field">
                  <label for="cf-carb">Carb (g/100g)</label>
                  <input id="cf-carb" class="input tabular" type="number" step="0.1" name="carbs" required value="20">
                </div>
                <div class="field">
                  <label for="cf-fat">Fat (g/100g)</label>
                  <input id="cf-fat" class="input tabular" type="number" step="0.1" name="fat" required value="3.5">
                </div>
              </div>
            </div>
            <div>
              <button type="submit" class="btn">${icon('plus', 15)} Lưu món vào danh sách riêng</button>
            </div>
          </form>
          ${customFoods.length > 0 ? `
            <div style="margin-top:14px;padding-top:12px;border-top:1px solid var(--border);display:grid;gap:6px">
              <div class="small muted">Món tự tạo của bạn:</div>
              ${customFoods.map((cf) => `
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:6px 10px;background:var(--bg);border:1px solid var(--border);border-radius:var(--radius-sm)">
                  <span class="small"><strong>${esc(cf.name)}</strong> · ${cf.kcal} kcal / 100g (P ${cf.protein}g)</span>
                  <button type="button" class="btn btn-ghost btn-icon" data-del-custom-food="${cf.dbId}" title="Xóa món tự tạo">${icon('trash', 14)}</button>
                </div>
              `).join('')}
            </div>
          ` : ''}
        </section>
      </div>

      <div style="display:grid;gap:18px">
        <section class="panel">
          <div class="panel-header">
            <h3>Máy tính BMR · TDEE · Macro</h3>
            <span class="tag tag-accent">${esc(targets.formulaUsed)}</span>
          </div>

          <form id="nutrition-calc-form" class="form-stack">
            <div class="form-row-3">
              <div class="field">
                <label for="nc-sex">Giới tính</label>
                <select id="nc-sex" class="select" name="sex">
                  <option value="male" ${profile.sex === 'male' ? 'selected' : ''}>Nam</option>
                  <option value="female" ${profile.sex === 'female' ? 'selected' : ''}>Nữ</option>
                </select>
              </div>
              <div class="field">
                <label for="nc-age">Tuổi</label>
                <input id="nc-age" class="input tabular" type="number" name="age" min="14" max="85" value="${profile.age}">
              </div>
              <div class="field">
                <label for="nc-bf">% Mỡ (tùy chọn)</label>
                <input id="nc-bf" class="input tabular" type="number" step="0.5" min="5" max="60" name="bodyFatPct" value="${profile.body_fat_pct ?? ''}" placeholder="vd: 16">
              </div>
            </div>

            <div class="form-row-2">
              <div class="field">
                <label for="nc-height">Chiều cao (cm)</label>
                <input id="nc-height" class="input tabular" type="number" name="heightCm" min="120" max="230" value="${profile.height_cm}">
              </div>
              <div class="field">
                <label for="nc-weight">Cân nặng (kg)</label>
                <input id="nc-weight" class="input tabular" type="number" step="0.5" name="weightKg" min="35" max="250" value="${profile.weight_kg}">
              </div>
            </div>

            <div class="field">
              <label for="nc-activity">Mức độ vận động</label>
              <select id="nc-activity" class="select" name="activityLevel">
                <option value="sedentary" ${profile.activity_level === 'sedentary' ? 'selected' : ''}>Ít vận động (1.2)</option>
                <option value="light" ${profile.activity_level === 'light' ? 'selected' : ''}>Nhẹ 1-2 buổi/tuần (1.375)</option>
                <option value="moderate" ${profile.activity_level === 'moderate' ? 'selected' : ''}>Trung bình 3-5 buổi/tuần (1.55)</option>
                <option value="active" ${profile.activity_level === 'active' ? 'selected' : ''}>Năng động 6-7 buổi/tuần (1.725)</option>
                <option value="athlete" ${profile.activity_level === 'athlete' ? 'selected' : ''}>Vận động viên / cực nặng (1.9)</option>
              </select>
            </div>

            <div class="form-row-2">
              <div class="field">
                <label for="nc-goal">Mục tiêu</label>
                <select id="nc-goal" class="select" name="goal">
                  <option value="cut" ${profile.goal === 'cut' ? 'selected' : ''}>Giảm mỡ (-18% TDEE)</option>
                  <option value="recomp" ${profile.goal === 'recomp' ? 'selected' : ''}>Recomp (-5% TDEE)</option>
                  <option value="maintain" ${profile.goal === 'maintain' ? 'selected' : ''}>Duy trì (0%)</option>
                  <option value="bulk" ${profile.goal === 'bulk' ? 'selected' : ''}>Tăng cơ sạch (+12%)</option>
                </select>
              </div>
              <div class="field">
                <label for="nc-meals">Số bữa / ngày</label>
                <select id="nc-meals" class="select" name="mealsPerDay">
                  <option value="3" ${profile.meals_per_day === 3 ? 'selected' : ''}>3 bữa</option>
                  <option value="4" ${profile.meals_per_day === 4 ? 'selected' : ''}>4 bữa</option>
                  <option value="5" ${profile.meals_per_day === 5 ? 'selected' : ''}>5 bữa</option>
                  <option value="6" ${profile.meals_per_day === 6 ? 'selected' : ''}>6 bữa</option>
                </select>
              </div>
            </div>

            <div style="display:flex;gap:8px;flex-wrap:wrap">
              <button type="button" class="btn" id="btn-preview-nutrition">Tính thử</button>
              <button type="submit" class="btn btn-primary">Lưu vào hồ sơ tài khoản</button>
            </div>
          </form>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:16px;padding-top:14px;border-top:1px solid var(--border)">
            <div>
              <div class="small muted">BMR (Nền)</div>
              <div class="tabular" style="font-size:1.15rem;font-weight:800">${targets.bmr} kcal</div>
            </div>
            <div>
              <div class="small muted">TDEE (Giữ cân)</div>
              <div class="tabular" style="font-size:1.15rem;font-weight:800">${targets.tdee} kcal</div>
            </div>
            <div>
              <div class="small muted">Mục tiêu/ngày</div>
              <div class="tabular" style="font-size:1.15rem;font-weight:800;color:var(--accent)">${targets.targetCalories} kcal</div>
            </div>
            <div>
              <div class="small muted">Biến động cân/tuần</div>
              <div class="tabular" style="font-size:1.15rem;font-weight:800">${targets.expectedWeeklyChangeKg > 0 ? '+' : ''}${targets.expectedWeeklyChangeKg} kg</div>
            </div>
          </div>
        </section>

        <section class="panel">
          <div class="panel-header">
            <h3>Gợi ý chia macro theo từng bữa</h3>
          </div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Bữa</th>
                  <th class="num">Kcal</th>
                  <th class="num">Đạm</th>
                  <th class="num">Carb</th>
                  <th class="num">Fat</th>
                </tr>
              </thead>
              <tbody>
                ${targets.mealSlots.map((slot) => `
                  <tr>
                    <td><strong>${esc(slot.name)}</strong></td>
                    <td class="num">${slot.kcal}</td>
                    <td class="num" style="color:var(--protein)">${slot.proteinG}g</td>
                    <td class="num" style="color:var(--carbs)">${slot.carbsG}g</td>
                    <td class="num" style="color:var(--fat)">${slot.fatG}g</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  `;
}
