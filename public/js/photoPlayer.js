/**
 * Trình xem chuyển động bằng ảnh người thật: chuyển mượt giữa tư thế đầu và cuối,
 * có thanh kéo từng khoảnh khắc và chế độ so sánh 2 tư thế cạnh nhau.
 */
function smoothstep(t) {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

// Một vòng: đi (2s) → giữ (0.8s) → về (2s) → giữ (0.8s)
const MOVE_SEC = 2;
const HOLD_SEC = 0.8;
const CYCLE_SEC = MOVE_SEC * 2 + HOLD_SEC * 2;

function blendAt(sec) {
  if (sec < MOVE_SEC) return smoothstep(sec / MOVE_SEC);
  if (sec < MOVE_SEC + HOLD_SEC) return 1;
  if (sec < MOVE_SEC * 2 + HOLD_SEC) return 1 - smoothstep((sec - MOVE_SEC - HOLD_SEC) / MOVE_SEC);
  return 0;
}

export function mountPhotoPlayer(root) {
  const imgB = root.querySelector('.ph-b');
  const badge = root.querySelector('#photo-badge');
  const scrub = root.querySelector('#photo-scrub');
  const btnPlay = root.querySelector('#btn-photo-play');
  const btnSpeed = root.querySelector('#btn-photo-speed');
  const btnSplit = root.querySelector('#btn-photo-split');
  if (!imgB || !scrub) return () => {};

  let playing = true;
  let speed = 1;
  let split = false;
  let clock = 0;
  let last = performance.now();
  let rafId = 0;

  const paint = (blend) => {
    imgB.style.opacity = String(blend);
    scrub.value = String(Math.round(blend * 100));
    if (badge) {
      badge.textContent = blend < 0.15 ? 'Tư thế bắt đầu' : blend > 0.85 ? 'Tư thế kết thúc' : 'Đang chuyển động';
    }
  };

  const tick = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (playing && !split) {
      clock = (clock + dt * speed) % CYCLE_SEC;
      paint(blendAt(clock));
    }
    rafId = requestAnimationFrame(tick);
  };

  const onPlay = () => {
    playing = !playing;
    btnPlay.textContent = playing ? 'Tạm dừng' : 'Phát tiếp';
  };
  const onSpeed = () => {
    speed = speed === 1 ? 0.5 : speed === 0.5 ? 1.5 : 1;
    btnSpeed.textContent = speed === 0.5 ? '0.5x (chậm)' : `${speed}x`;
  };
  const onSplit = () => {
    split = !split;
    root.classList.toggle('split', split);
    btnSplit.textContent = split ? 'Quay lại chuyển động' : 'So sánh 2 tư thế';
    if (!split) {
      last = performance.now();
      paint(Number(scrub.value) / 100);
    } else {
      imgB.style.opacity = '1';
      if (badge) badge.textContent = 'Đầu | Cuối';
    }
  };
  const onScrub = () => {
    playing = false;
    btnPlay.textContent = 'Phát tiếp';
    if (!split) paint(Number(scrub.value) / 100);
  };

  btnPlay?.addEventListener('click', onPlay);
  btnSpeed?.addEventListener('click', onSpeed);
  btnSplit?.addEventListener('click', onSplit);
  scrub.addEventListener('input', onScrub);
  rafId = requestAnimationFrame(tick);

  return () => {
    cancelAnimationFrame(rafId);
    btnPlay?.removeEventListener('click', onPlay);
    btnSpeed?.removeEventListener('click', onSpeed);
    btnSplit?.removeEventListener('click', onSplit);
    scrub.removeEventListener('input', onScrub);
  };
}
