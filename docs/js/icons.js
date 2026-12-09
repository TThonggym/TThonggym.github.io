/**
 * Consistent stroke-weight SVG icon set + interactive anatomical muscle map
 * and exercise posture schematic diagrams.
 */

export function icon(name, size = 18) {
  const paths = {
    dumbbell: '<path d="M6.5 6.5v11M17.5 6.5v11M3 9v6M21 9v6M6.5 12h11"/>',
    book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
    flame: '<path d="M12 2c.5 3.5-2 5.5-2 8.5a4 4 0 0 0 8 0c0-2.5-1.5-4.5-2-6 3 1.5 5 5 5 8.5a9 9 0 1 1-18 0c0-4.5 3.5-8 9-11z"/>',
    calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/>',
    moon: '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>',
    check: '<polyline points="20 6 9 17 4 12"/>',
    plus: '<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>',
    trash: '<polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/>',
    clock: '<circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 15"/>',
    play: '<polygon points="6 4 20 12 6 20 6 4"/>',
    droplet: '<path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/>',
    swap: '<polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
    warning: '<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>',
  };
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || ''}</svg>`;
}

/**
 * Interactive Front & Back human muscle SVG diagrams.
 * Clicking any zone triggers data-muscle="<id>".
 */
export function renderMuscleMapSvgs(activeMuscle) {
  const cls = (m) => `muscle-zone${activeMuscle === m ? ' active' : ''}`;
  const defs = `
    <defs>
      <radialGradient id="ecorcheBg" cx="50%" cy="42%" r="64%">
        <stop offset="0%" stop-color="#0044cc"/>
        <stop offset="60%" stop-color="#002180"/>
        <stop offset="100%" stop-color="#000a28"/>
      </radialGradient>
    </defs>
  `;

  const frontSvg = `
    <svg viewBox="0 0 140 260" width="124" height="226" role="img" aria-label="Sơ đồ giải phẫu mặt trước">
      ${defs}
      <rect x="0" y="0" width="140" height="260" rx="8" fill="url(#ecorcheBg)"/>
      <!-- Head, neck & tendons -->
      <path d="M58 14 C58 7 82 7 82 14 L80 28 C80 35 60 35 60 28 Z" fill="#8b95a5" stroke="#475569" stroke-width="0.9"/>
      <path d="M62 31 L56 44 L84 44 L78 31 Z" fill="#9ca3af" stroke="#475569" stroke-width="0.8"/>
      <path d="M46 43 Q70 48 94 43" fill="none" stroke="#e2e8f0" stroke-width="1.6" stroke-linecap="round"/>

      <!-- Shoulders (Deltoids front) -->
      <path data-muscle="shoulders" class="${cls('shoulders')}" d="M44 45 C31 46 25 56 26 70 L39 67 L43 53 Z"/>
      <path data-muscle="shoulders" class="${cls('shoulders')}" d="M96 45 C109 46 115 56 114 70 L101 67 L97 53 Z"/>

      <!-- Chest (Pectoralis major striated fan) -->
      <path data-muscle="chest" class="${cls('chest')}" d="M44 46 Q57 48 68 50 L68 74 Q54 78 40 70 Q39 58 44 46 Z"/>
      <path data-muscle="chest" class="${cls('chest')}" d="M96 46 Q83 48 72 50 L72 74 Q86 78 100 70 Q101 58 96 46 Z"/>
      <line x1="70" y1="47" x2="70" y2="76" stroke="#e2e8f0" stroke-width="1.4" pointer-events="none"/>

      <!-- Biceps & Forearms -->
      <path data-muscle="biceps" class="${cls('biceps')}" d="M27 72 L39 70 C40 84 37 97 32 104 L23 101 C22 89 24 79 27 72 Z"/>
      <path data-muscle="biceps" class="${cls('biceps')}" d="M113 72 L101 70 C100 84 103 97 108 104 L117 101 C118 89 116 79 113 72 Z"/>
      <path d="M23 103 L32 106 L27 137 L19 135 Z" fill="#8b95a5" stroke="#475569" stroke-width="0.8"/>
      <path d="M117 103 L108 106 L113 137 L121 135 Z" fill="#8b95a5" stroke="#475569" stroke-width="0.8"/>

      <!-- Core (Rectus abdominis + obliques) -->
      <path data-muscle="core" class="${cls('core')}" d="M43 75 L97 75 L92 128 L70 136 L48 128 Z"/>
      <g stroke="#0f172a" stroke-opacity="0.45" stroke-width="1" pointer-events="none">
        <line x1="70" y1="77" x2="70" y2="134"/>
        <path d="M55 89 Q70 91 85 89" fill="none"/>
        <path d="M54 102 Q70 104 86 102" fill="none"/>
        <path d="M55 115 Q70 117 85 115" fill="none"/>
      </g>

      <!-- Quads (Rectus femoris, Vastus lateralis & medialis) -->
      <path data-muscle="quads" class="${cls('quads')}" d="M46 132 L68 138 L66 188 L49 186 C42 169 41 149 46 132 Z"/>
      <path data-muscle="quads" class="${cls('quads')}" d="M94 132 L72 138 L74 188 L91 186 C98 169 99 149 94 132 Z"/>

      <!-- Knees & Shins -->
      <ellipse cx="57" cy="193" rx="6" ry="5" fill="#e2e8f0"/>
      <ellipse cx="83" cy="193" rx="6" ry="5" fill="#e2e8f0"/>
      <path d="M49 200 L64 200 L60 242 L51 242 Z" fill="#8b95a5" stroke="#475569" stroke-width="0.8"/>
      <path d="M91 200 L76 200 L80 242 L89 242 Z" fill="#8b95a5" stroke="#475569" stroke-width="0.8"/>
    </svg>
  `;

  const backSvg = `
    <svg viewBox="0 0 140 260" width="124" height="226" role="img" aria-label="Sơ đồ giải phẫu mặt sau">
      ${defs}
      <rect x="0" y="0" width="140" height="260" rx="8" fill="url(#ecorcheBg)"/>
      <!-- Head & neck -->
      <path d="M58 14 C58 7 82 7 82 14 L80 29 C76 34 64 34 60 29 Z" fill="#8b95a5" stroke="#475569" stroke-width="0.9"/>

      <!-- Rear Shoulders -->
      <path data-muscle="shoulders" class="${cls('shoulders')}" d="M43 44 C30 46 25 56 26 70 L39 67 L43 53 Z"/>
      <path data-muscle="shoulders" class="${cls('shoulders')}" d="M97 44 C110 46 115 56 114 70 L101 67 L97 53 Z"/>

      <!-- Back (Trapezius + Latissimus dorsi V-taper) -->
      <path data-muscle="back" class="${cls('back')}" d="M62 32 L78 32 L98 46 L94 78 L86 108 L70 112 L54 108 L46 78 L42 46 Z"/>
      <path d="M70 34 L70 112" stroke="#e2e8f0" stroke-width="1.2" stroke-opacity="0.7" pointer-events="none"/>

      <!-- Triceps -->
      <path data-muscle="triceps" class="${cls('triceps')}" d="M27 72 L39 70 C40 84 37 97 32 104 L23 101 C22 89 24 79 27 72 Z"/>
      <path data-muscle="triceps" class="${cls('triceps')}" d="M113 72 L101 70 C100 84 103 97 108 104 L117 101 C118 89 116 79 113 72 Z"/>
      <path d="M23 103 L32 106 L27 137 L19 135 Z" fill="#8b95a5" stroke="#475569" stroke-width="0.8"/>
      <path d="M117 103 L108 106 L113 137 L121 135 Z" fill="#8b95a5" stroke="#475569" stroke-width="0.8"/>

      <!-- Glutes -->
      <path data-muscle="glutes" class="${cls('glutes')}" d="M47 112 L69 114 L68 144 C56 146 46 140 44 130 Z"/>
      <path data-muscle="glutes" class="${cls('glutes')}" d="M93 112 L71 114 L72 144 C84 146 94 140 96 130 Z"/>

      <!-- Hamstrings -->
      <path data-muscle="hamstrings" class="${cls('hamstrings')}" d="M46 144 L68 147 L66 190 L50 189 C45 174 44 159 46 144 Z"/>
      <path data-muscle="hamstrings" class="${cls('hamstrings')}" d="M94 144 L72 147 L74 190 L90 189 C95 174 96 159 94 144 Z"/>

      <!-- Calves + Achilles -->
      <path data-muscle="calves" class="${cls('calves')}" d="M49 196 C55 194 63 195 65 204 C66 218 61 226 57 228 C51 226 47 215 49 196 Z"/>
      <path data-muscle="calves" class="${cls('calves')}" d="M91 196 C85 194 77 195 75 204 C74 218 79 226 83 228 C89 226 93 215 91 196 Z"/>
      <line x1="57" y1="227" x2="57" y2="244" stroke="#e2e8f0" stroke-width="2.4" stroke-linecap="round" pointer-events="none"/>
      <line x1="83" y1="227" x2="83" y2="244" stroke="#e2e8f0" stroke-width="2.4" stroke-linecap="round" pointer-events="none"/>
    </svg>
  `;

  return { frontSvg, backSvg };
}

/**
 * Clean biomechanical pose schematic showing movement trajectory for the selected exercise.
 */
export function renderPoseDiagram(poseType) {
  const diagrams = {
    press: `
      <rect x="18" y="64" width="84" height="7" rx="3" fill="var(--border-strong)"/>
      <line x1="28" y1="71" x2="28" y2="82" stroke="var(--border-strong)" stroke-width="3"/>
      <line x1="92" y1="71" x2="92" y2="82" stroke="var(--border-strong)" stroke-width="3"/>
      <circle cx="32" cy="54" r="6" fill="none" stroke="var(--text)" stroke-width="2"/>
      <line x1="38" y1="58" x2="86" y2="58" stroke="var(--text)" stroke-width="3" stroke-linecap="round"/>
      <line x1="56" y1="58" x2="56" y2="28" stroke="var(--accent)" stroke-width="2.5"/>
      <line x1="36" y1="28" x2="76" y2="28" stroke="var(--accent)" stroke-width="3" stroke-linecap="round"/>
      <path d="M62 20 L62 46" stroke="var(--success)" stroke-width="1.5" stroke-dasharray="3 2"/>
    `,
    squat: `
      <circle cx="66" cy="20" r="6" fill="none" stroke="var(--text)" stroke-width="2"/>
      <line x1="48" y1="27" x2="84" y2="27" stroke="var(--accent)" stroke-width="3" stroke-linecap="round"/>
      <polyline points="66,27 52,50 70,58 58,78" fill="none" stroke="var(--text)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      <line x1="46" y1="79" x2="76" y2="79" stroke="var(--border-strong)" stroke-width="2"/>
      <path d="M88 30 L88 55" stroke="var(--success)" stroke-width="1.5" stroke-dasharray="3 2"/>
    `,
    hinge: `
      <circle cx="82" cy="30" r="6" fill="none" stroke="var(--text)" stroke-width="2"/>
      <polyline points="78,34 46,48 54,78" fill="none" stroke="var(--text)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      <line x1="72" y1="38" x2="72" y2="66" stroke="var(--accent)" stroke-width="2.5"/>
      <circle cx="72" cy="68" r="5" fill="none" stroke="var(--accent)" stroke-width="2.5"/>
      <path d="M44 42 L34 42" stroke="var(--success)" stroke-width="1.5" stroke-dasharray="3 2"/>
    `,
    pull: `
      <line x1="20" y1="12" x2="100" y2="12" stroke="var(--border-strong)" stroke-width="3" stroke-linecap="round"/>
      <circle cx="60" cy="30" r="6" fill="none" stroke="var(--text)" stroke-width="2"/>
      <polyline points="42,12 52,36 68,36 78,12" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linejoin="round"/>
      <line x1="60" y1="36" x2="60" y2="68" stroke="var(--text)" stroke-width="3" stroke-linecap="round"/>
      <path d="M90 42 L90 20" stroke="var(--success)" stroke-width="1.5" stroke-dasharray="3 2"/>
    `,
    row: `
      <circle cx="82" cy="32" r="6" fill="none" stroke="var(--text)" stroke-width="2"/>
      <polyline points="78,36 46,48 52,78" fill="none" stroke="var(--text)" stroke-width="3" stroke-linecap="round"/>
      <polyline points="68,40 60,58 72,58" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M68 62 L68 46" stroke="var(--success)" stroke-width="1.5" stroke-dasharray="3 2"/>
    `,
    overhead: `
      <circle cx="60" cy="34" r="6" fill="none" stroke="var(--text)" stroke-width="2"/>
      <line x1="60" y1="40" x2="60" y2="74" stroke="var(--text)" stroke-width="3" stroke-linecap="round"/>
      <polyline points="48,38 48,18 72,18 72,38" fill="none" stroke="var(--accent)" stroke-width="2.5"/>
      <line x1="36" y1="18" x2="84" y2="18" stroke="var(--accent)" stroke-width="3" stroke-linecap="round"/>
    `,
    fly: `
      <circle cx="60" cy="24" r="6" fill="none" stroke="var(--text)" stroke-width="2"/>
      <line x1="60" y1="30" x2="60" y2="68" stroke="var(--text)" stroke-width="3" stroke-linecap="round"/>
      <path d="M56 40 Q32 42 26 26" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M64 40 Q88 42 94 26" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linecap="round"/>
    `,
    curl: `
      <circle cx="56" cy="22" r="6" fill="none" stroke="var(--text)" stroke-width="2"/>
      <line x1="56" y1="28" x2="56" y2="72" stroke="var(--text)" stroke-width="3" stroke-linecap="round"/>
      <polyline points="56,34 58,50 74,40" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M74 52 Q80 44 74 36" fill="none" stroke="var(--success)" stroke-width="1.5" stroke-dasharray="3 2"/>
    `,
    pushdown: `
      <line x1="88" y1="12" x2="88" y2="74" stroke="var(--border-strong)" stroke-width="3"/>
      <circle cx="48" cy="22" r="6" fill="none" stroke="var(--text)" stroke-width="2"/>
      <line x1="48" y1="28" x2="48" y2="74" stroke="var(--text)" stroke-width="3" stroke-linecap="round"/>
      <polyline points="48,34 52,50 70,58" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linecap="round"/>
      <line x1="88" y1="18" x2="70" y2="58" stroke="var(--warning)" stroke-width="1.5" stroke-dasharray="3 2"/>
    `,
    pushup: `
      <line x1="16" y1="68" x2="104" y2="68" stroke="var(--border-strong)" stroke-width="2"/>
      <circle cx="88" cy="40" r="6" fill="none" stroke="var(--text)" stroke-width="2"/>
      <line x1="24" y1="66" x2="84" y2="44" stroke="var(--text)" stroke-width="3" stroke-linecap="round"/>
      <line x1="78" y1="46" x2="78" y2="66" stroke="var(--accent)" stroke-width="2.5" stroke-linecap="round"/>
    `,
    dip: `
      <line x1="26" y1="42" x2="94" y2="42" stroke="var(--border-strong)" stroke-width="3"/>
      <circle cx="62" cy="20" r="6" fill="none" stroke="var(--text)" stroke-width="2"/>
      <line x1="60" y1="26" x2="54" y2="64" stroke="var(--text)" stroke-width="3" stroke-linecap="round"/>
      <polyline points="58,30 48,42" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linecap="round"/>
    `,
    core: `
      <line x1="16" y1="72" x2="104" y2="72" stroke="var(--border-strong)" stroke-width="2"/>
      <circle cx="72" cy="42" r="6" fill="none" stroke="var(--text)" stroke-width="2"/>
      <path d="M52 70 Q54 48 68 44" fill="none" stroke="var(--text)" stroke-width="3" stroke-linecap="round"/>
      <polyline points="52,70 34,70" fill="none" stroke="var(--text)" stroke-width="3" stroke-linecap="round"/>
      <line x1="92" y1="14" x2="76" y2="38" stroke="var(--accent)" stroke-width="2" stroke-dasharray="3 2"/>
    `,
  };
  return `<svg viewBox="0 0 120 84" aria-hidden="true">${diagrams[poseType] || diagrams.press}</svg>`;
}
