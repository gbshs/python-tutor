(function () {
  'use strict';

  const DISK_COLORS = ['#5b8dee', '#8b6fd4', '#3ecf8e', '#f0a04b', '#4ecdc4', '#e05c5c'];

  // ── 이동 시퀀스 + 호출 스택 계산 ─────────────────────────────
  function buildMoves(n) {
    const moves  = [];
    const frames = [];
    function hanoi(n, from, to, aux) {
      frames.push({ n, from, to, aux });
      if (n === 1) {
        moves.push({ disk: 1, from, to, stack: frames.map(f => ({ ...f })) });
      } else {
        hanoi(n - 1, from, aux, to);
        moves.push({ disk: n, from, to, stack: frames.map(f => ({ ...f })) });
        hanoi(n - 1, aux, to, from);
      }
      frames.pop();
    }
    hanoi(n, 'A', 'C', 'B');
    return moves;
  }

  function initPegs(n) {
    const p = [[], [], []];
    for (let i = n; i >= 1; i--) p[0].push(i); // bottom→top: n…1
    return p;
  }

  // ── 레이아웃 상수 ─────────────────────────────────────────────
  const DISK_H  = 14;
  const DISK_GAP = 3;
  const BASE_H  = 8;
  const PEG_W   = 6;
  const PAD_H   = 16;
  const PAD_V   = 12;
  const LABEL_H = 18;

  function getLayout(W, H, n) {
    const pegSpacing = (W - PAD_H * 2) / 3;
    const pegX  = [0, 1, 2].map(i => PAD_H + pegSpacing * (i + 0.5));
    const baseY = H - PAD_V - BASE_H - LABEL_H;
    const liftY = PAD_V + DISK_H / 2;
    const maxDW = pegSpacing * 0.82;
    const minDW = Math.max(20, pegSpacing * 0.25);
    const dStep = n > 1 ? (maxDW - minDW) / (n - 1) : 0;
    return {
      pegX, baseY, liftY,
      diskW: d  => minDW + (d - 1) * dStep,
      diskY: (pi, pos) => baseY - pos * (DISK_H + DISK_GAP) - DISK_H / 2,
    };
  }

  // ── 드로잉 ───────────────────────────────────────────────────
  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y); ctx.arcTo(x + w, y, x + w, y + r, r);
    ctx.lineTo(x + w, y + h - r); ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
    ctx.lineTo(x + r, y + h); ctx.arcTo(x, y + h, x, y + h - r, r);
    ctx.lineTo(x, y + r); ctx.arcTo(x, y, x + r, y, r);
    ctx.closePath();
  }

  function drawDisk(ctx, cx, cy, w, disk, highlight) {
    const color = DISK_COLORS[(disk - 1) % DISK_COLORS.length];
    const x = cx - w / 2, y = cy - DISK_H / 2;
    ctx.fillStyle = color;
    roundRect(ctx, x, y, w, DISK_H, 5);
    ctx.fill();
    if (highlight) {
      ctx.strokeStyle = 'rgba(255,255,255,0.65)';
      ctx.lineWidth = 1.5;
      roundRect(ctx, x, y, w, DISK_H, 5);
      ctx.stroke();
    }
  }

  function drawFrame(canvas, pegs, animDisk, n, hiDisk) {
    const dpr = window.devicePixelRatio || 1;
    const ctx = canvas.getContext('2d');
    const W   = parseInt(canvas.style.width)  || canvas.width  / dpr;
    const H   = parseInt(canvas.style.height) || canvas.height / dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);

    const { pegX, baseY, liftY, diskW, diskY } = getLayout(W, H, n);

    // 기단
    ctx.fillStyle = '#252a3d';
    roundRect(ctx, PAD_H, baseY + 1, W - PAD_H * 2, BASE_H, 4);
    ctx.fill();

    // 기둥 라벨
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '600 11px "JetBrains Mono", monospace';
    ['A', 'B', 'C'].forEach((lbl, i) => {
      ctx.fillStyle = '#4a5270';
      ctx.fillText(lbl, pegX[i], baseY + BASE_H + LABEL_H / 2 + 2);
    });

    // 기둥
    const pegTop = liftY + DISK_H;
    pegs.forEach((_, i) => {
      ctx.fillStyle = '#2e3450';
      roundRect(ctx, pegX[i] - PEG_W / 2, pegTop, PEG_W, baseY - pegTop + 1, 3);
      ctx.fill();
    });

    // 정적 원판
    pegs.forEach((peg, pi) => {
      peg.forEach((disk, j) => {
        drawDisk(ctx, pegX[pi], diskY(pi, j), diskW(disk), disk,
          !animDisk && disk === hiDisk);
      });
    });

    // 애니메이션 중 원판
    if (animDisk) {
      drawDisk(ctx, animDisk.x, animDisk.y, diskW(animDisk.disk), animDisk.disk, true);
    }
  }

  function ease(t) { return t * t * (3 - 2 * t); }

  // ── 공개 함수 ─────────────────────────────────────────────────
  window.initHanoiViz = function (containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    container.innerHTML = `
      <div class="fviz-body">
        <div class="fviz-canvas-col" style="padding:0.5rem 0.5rem 0.25rem">
          <canvas id="${containerId}-canvas"></canvas>
        </div>
        <div class="hviz-stack-col">
          <div class="fviz-col-label">호출 스택</div>
          <div class="hviz-stack-box" id="${containerId}-stack">
            <span class="fviz-desc-text">▶ 한 단계 버튼을 눌러보세요</span>
          </div>
          <div class="hviz-move-info" id="${containerId}-move">현재 이동: —</div>
          <div class="fviz-progress" id="${containerId}-progress">0 / 0 단계</div>
        </div>
      </div>
      <div class="fviz-controls">
        <label class="viz-label" style="margin-right:4px">n =
          <input type="number" id="${containerId}-n" class="viz-input" value="3" min="1" max="6" step="1">
        </label>
        <label class="viz-label" style="margin-right:auto">속도
          <input type="range" id="${containerId}-speed" min="1" max="100" value="50"
            style="width:68px;margin-left:5px;accent-color:var(--accent)">
        </label>
        <button class="btn-viz-step"  id="${containerId}-step">한 단계 ▶</button>
        <button class="btn-viz-auto"  id="${containerId}-auto">자동 실행</button>
        <button class="btn-viz-reset" id="${containerId}-reset">↺ 초기화</button>
      </div>
    `;

    const canvas   = document.getElementById(`${containerId}-canvas`);
    const nInput   = document.getElementById(`${containerId}-n`);
    const speedEl  = document.getElementById(`${containerId}-speed`);
    const stackEl  = document.getElementById(`${containerId}-stack`);
    const moveEl   = document.getElementById(`${containerId}-move`);
    const progEl   = document.getElementById(`${containerId}-progress`);
    const stepBtn  = document.getElementById(`${containerId}-step`);
    const autoBtn  = document.getElementById(`${containerId}-auto`);
    const resetBtn = document.getElementById(`${containerId}-reset`);

    let moves = [], pegs = [], cursor = -1, n = 3;
    let animDisk = null, isAnim = false, isAuto = false, rafId = null;

    const PIX = { A: 0, B: 1, C: 2 };
    function getN()    { return Math.max(1, Math.min(6, parseInt(nInput.value) || 3)); }
    function animMs()  {
      const s = parseInt(speedEl.value) || 50;
      return Math.round(1500 - (s - 1) * 13.5); // 1500ms … ~165ms
    }

    function resizeCanvas() {
      const W = canvas.parentElement.clientWidth || 300;
      const dpr = window.devicePixelRatio || 1;
      canvas.width  = W * dpr;
      canvas.height = 200 * dpr;
      canvas.style.width  = W + 'px';
      canvas.style.height = '200px';
    }

    function redraw(hi) { drawFrame(canvas, pegs, animDisk, n, hi ?? null); }

    function renderStack(move) {
      if (!move) {
        stackEl.innerHTML = '<span class="fviz-desc-text">▶ 한 단계 버튼을 눌러보세요</span>';
        return;
      }
      stackEl.innerHTML = move.stack.map((fr, i) => {
        const leaf = i === move.stack.length - 1;
        return `<div class="${leaf ? 'hviz-frame hviz-frame-active' : 'hviz-frame'}"
          style="padding-left:${i * 10}px">${leaf ? '▶ ' : ''}hanoi(${fr.n}, ${fr.from}, ${fr.to}, ${fr.aux})</div>`;
      }).join('');
    }

    function stopAuto() {
      isAuto = false;
      autoBtn.textContent = '자동 실행';
      autoBtn.classList.remove('running');
    }

    function init() {
      stopAuto();
      if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
      isAnim = false; animDisk = null;
      n = getN();
      moves  = buildMoves(n);
      pegs   = initPegs(n);
      cursor = -1;
      resizeCanvas();
      redraw(null);
      renderStack(null);
      moveEl.textContent  = '현재 이동: —';
      progEl.textContent  = `0 / ${moves.length} 단계`;
      stepBtn.disabled    = false;
    }

    function startMove(idx) {
      if (idx >= moves.length) { stopAuto(); return; }
      const move = moves[idx];
      const fi = PIX[move.from], ti = PIX[move.to];

      const W = parseInt(canvas.style.width) || 300;
      const lay = getLayout(W, 200, n);
      const { pegX, liftY, diskY } = lay;

      const sx = pegX[fi], sy = diskY(fi, pegs[fi].length - 1);
      const ex = pegX[ti], ey = diskY(ti, pegs[ti].length);

      pegs[fi].pop();
      animDisk = { disk: move.disk, x: sx, y: sy };
      cursor = idx;
      isAnim = true;
      stepBtn.disabled = true;

      renderStack(move);
      moveEl.textContent = `현재 이동: 원판 ${move.disk}: ${move.from} → ${move.to}`;
      progEl.textContent = `${cursor + 1} / ${moves.length} 단계`;

      const dur  = animMs();
      const lDur = dur * 0.28, sDur = dur * 0.44, dDur = dur * 0.28;
      let t0 = null;

      function tick(ts) {
        if (!t0) t0 = ts;
        const el = ts - t0;

        if (el < lDur) {
          animDisk.x = sx;
          animDisk.y = sy + (liftY - sy) * ease(el / lDur);
        } else if (el < lDur + sDur) {
          animDisk.x = sx + (ex - sx) * ease((el - lDur) / sDur);
          animDisk.y = liftY;
        } else if (el < lDur + sDur + dDur) {
          animDisk.x = ex;
          animDisk.y = liftY + (ey - liftY) * ease((el - lDur - sDur) / dDur);
        } else {
          animDisk = null;
          pegs[ti].push(move.disk);
          isAnim = false;
          redraw(move.disk);
          if (cursor === moves.length - 1) {
            stepBtn.disabled = true;
            stopAuto();
          } else {
            stepBtn.disabled = false;
            if (isAuto) {
              rafId = requestAnimationFrame(() => { rafId = null; if (isAuto) startMove(cursor + 1); });
            }
          }
          return;
        }
        redraw(move.disk);
        rafId = requestAnimationFrame(tick);
      }
      rafId = requestAnimationFrame(tick);
    }

    stepBtn.addEventListener('click', () => { if (!isAnim) startMove(cursor + 1); });

    autoBtn.addEventListener('click', () => {
      if (isAuto) { stopAuto(); return; }
      if (!isAnim && cursor >= moves.length - 1) init();
      isAuto = true;
      autoBtn.textContent = '일시정지';
      autoBtn.classList.add('running');
      if (!isAnim) startMove(cursor + 1);
    });

    resetBtn.addEventListener('click', init);
    nInput.addEventListener('change', init);

    requestAnimationFrame(init);
  };
})();
