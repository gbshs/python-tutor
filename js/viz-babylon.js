(function () {
  'use strict';

  // ── 수렴 단계 계산 ──────────────────────────────────────────
  function computeAllSteps(x, initGuess, tol = 1e-10) {
    const target = Math.sqrt(x);
    let guess = initGuess;
    const steps = [{ n: 0, guess, error: Math.abs(guess - target) }];
    while (Math.abs(guess * guess - x) > tol && steps.length < 60) {
      guess = (guess + x / guess) / 2;
      steps.push({ n: steps.length, guess, error: Math.abs(guess - target) });
    }
    return steps;
  }

  function getYRange(allSteps, target) {
    const vals = allSteps.map(s => s.guess).concat([target]);
    let yMin = Math.min(...vals);
    let yMax = Math.max(...vals);
    const rng = yMax - yMin || 1;
    return { yMin: yMin - rng * 0.22, yMax: yMax + rng * 0.22 };
  }

  // ── Y축 nice 눈금 헬퍼 ─────────────────────────────────────
  function niceStep(range, targetCount) {
    if (range <= 0) return 1;
    const rawStep = range / targetCount;
    const mag = Math.pow(10, Math.floor(Math.log10(rawStep)));
    const norm = rawStep / mag;
    let nice;
    if      (norm <= 1)   nice = 1;
    else if (norm <= 2)   nice = 2;
    else if (norm <= 2.5) nice = 2.5;
    else if (norm <= 5)   nice = 5;
    else                  nice = 10;
    return nice * mag;
  }

  function buildYTicks(yMin, yMax, target, initGuess) {
    const range = yMax - yMin;
    const step = niceStep(range, 5);
    const decimals = step >= 10 ? 0 : step >= 1 ? 1 : step >= 0.1 ? 2 : 3;

    // nice 기본 눈금
    const first = Math.ceil(yMin / step) * step;
    const regular = [];
    for (let t = first; t < yMax + step * 0.001; t = +(t + step).toFixed(12)) {
      if (t > yMin - step * 0.001) regular.push(parseFloat(t.toFixed(12)));
    }

    // 특수값(target, initGuess)에 너무 가까운 기본 눈금 제거
    const guessDistinct = Math.abs(initGuess - target) > step * 0.25;
    const specials = guessDistinct ? [target, initGuess] : [target];
    const filtered = regular.filter(v =>
      specials.every(sv => Math.abs(v - sv) > step * 0.25)
    );

    const fmtRegular = v => v.toFixed(decimals);
    const fmtSpecial = v => {
      if (Math.abs(v - Math.round(v)) < 1e-9) return String(Math.round(v));
      return v.toFixed(6).replace(/\.?0+$/, '');
    };

    return [
      ...filtered.map(v => ({ v, type: 'regular', label: fmtRegular(v) })),
      { v: target,    type: 'target', label: fmtSpecial(target) },
      ...(guessDistinct ? [{ v: initGuess, type: 'guess', label: fmtSpecial(initGuess) }] : []),
    ].sort((a, b) => a.v - b.v);
  }

  // ── 캔버스 그리기 ──────────────────────────────────────────
  function draw(canvas, visibleSteps, target, yMin, yMax, totalSteps) {
    const dpr = window.devicePixelRatio || 1;
    const CW = canvas.clientWidth;
    const CH = canvas.clientHeight;
    if (!CW || !CH) return;

    canvas.width = Math.round(CW * dpr);
    canvas.height = Math.round(CH * dpr);
    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);

    const P = { t: 32, r: 18, b: 42, l: 82 };
    const W = CW - P.l - P.r;
    const H = CH - P.t - P.b;

    ctx.fillStyle = '#090b10';
    ctx.fillRect(0, 0, CW, CH);

    const xMax = Math.max(totalSteps - 1, 1);
    const sx = n => P.l + (n / xMax) * W;
    const sy = v => P.t + H * (1 - (v - yMin) / (yMax - yMin));

    // ── Y축 nice 눈금
    const initGuess = visibleSteps.length > 0 ? visibleSteps[0].guess : target;
    const yTicks = buildYTicks(yMin, yMax, target, initGuess);

    yTicks.forEach(tick => {
      if (tick.v < yMin - 1e-9 || tick.v > yMax + 1e-9) return;
      const gy = sy(tick.v);
      if (tick.type === 'target') return; // 정답선은 아래에서 별도 처리

      // 그리드 선
      ctx.strokeStyle = tick.type === 'guess' ? 'rgba(240,160,75,0.18)' : '#1a1e2e';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(P.l, gy);
      ctx.lineTo(P.l + W, gy);
      ctx.stroke();

      // Y축 레이블
      ctx.fillStyle = tick.type === 'guess' ? '#c07830' : '#4a5270';
      ctx.font = tick.type === 'guess'
        ? `bold 9px 'JetBrains Mono', monospace`
        : `9px 'JetBrains Mono', monospace`;
      ctx.textAlign = 'right';
      ctx.fillText(tick.label, P.l - 6, gy + 3);
    });

    // ── X 눈금 레이블 (미래 단계는 흐리게)
    for (let n = 0; n <= xMax; n++) {
      const revealed = visibleSteps.some(s => s.n === n);
      ctx.fillStyle = revealed ? '#8892b0' : '#252a3d';
      ctx.font = `9px 'JetBrains Mono', monospace`;
      ctx.textAlign = 'center';
      ctx.fillText(n, sx(n), P.t + H + 15);
    }

    // ── 축 선
    ctx.strokeStyle = '#252a3d';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(P.l, P.t);
    ctx.lineTo(P.l, P.t + H);
    ctx.lineTo(P.l + W, P.t + H);
    ctx.stroke();

    // ── 정답 점선 (초록)
    const ty = sy(target);
    ctx.save();
    ctx.strokeStyle = '#3ecf8e';
    ctx.lineWidth = 1.5;
    ctx.globalAlpha = 0.72;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.moveTo(P.l, ty);
    ctx.lineTo(P.l + W, ty);
    ctx.stroke();
    ctx.restore();
    ctx.fillStyle = '#3ecf8e';
    ctx.globalAlpha = 0.85;
    ctx.font = `9px 'JetBrains Mono', monospace`;
    ctx.textAlign = 'left';
    ctx.fillText(`√x = ${target.toFixed(7)}`, P.l + 5, ty - 4);
    ctx.globalAlpha = 1;
    // 정답 Y축 레이블 (왼쪽, 초록 굵게)
    const targetTick = yTicks.find(t => t.type === 'target');
    if (targetTick) {
      ctx.fillStyle = '#3ecf8e';
      ctx.font = `bold 9px 'JetBrains Mono', monospace`;
      ctx.textAlign = 'right';
      ctx.fillText(targetTick.label, P.l - 6, ty + 3);
    }

    if (!visibleSteps.length) return;

    // ── 오차 수직선 (주황 점선)
    visibleSteps.forEach(s => {
      ctx.save();
      ctx.strokeStyle = '#f0a04b';
      ctx.lineWidth = 1;
      ctx.globalAlpha = 0.18;
      ctx.setLineDash([2, 3]);
      ctx.beginPath();
      ctx.moveTo(sx(s.n), sy(s.guess));
      ctx.lineTo(sx(s.n), ty);
      ctx.stroke();
      ctx.restore();
    });

    // ── guess 경로 선 (파랑)
    if (visibleSteps.length > 1) {
      ctx.strokeStyle = '#5b8dee';
      ctx.lineWidth = 2;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      visibleSteps.forEach((s, i) => {
        i === 0
          ? ctx.moveTo(sx(s.n), sy(s.guess))
          : ctx.lineTo(sx(s.n), sy(s.guess));
      });
      ctx.stroke();
    }

    // ── 점 (현재 단계는 주황 강조)
    visibleSteps.forEach((s, i) => {
      const isCurrent = i === visibleSteps.length - 1;
      const px = sx(s.n);
      const py = sy(s.guess);

      if (isCurrent) {
        ctx.save();
        ctx.shadowColor = '#f0a04b';
        ctx.shadowBlur = 14;
        ctx.fillStyle = '#f0a04b';
        ctx.beginPath();
        ctx.arc(px, py, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // 툴팁 말풍선
        const label = s.guess.toFixed(7);
        ctx.font = `bold 10px 'JetBrains Mono', monospace`;
        const tw = ctx.measureText(label).width;
        const bw = tw + 14, bh = 19;
        const bx = (px + bw + 10 > P.l + W) ? px - bw - 6 : px + 8;
        const by = (py < P.t + 28) ? py + 6 : py - bh - 5;
        ctx.fillStyle = '#1a1e2e';
        ctx.strokeStyle = '#f0a04b';
        ctx.lineWidth = 1;
        roundRect(ctx, bx, by, bw, bh, 3);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#f0a04b';
        ctx.textAlign = 'left';
        ctx.fillText(label, bx + 7, by + 13);
      } else {
        ctx.fillStyle = '#5b8dee';
        ctx.beginPath();
        ctx.arc(px, py, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    // ── 축 레이블
    ctx.fillStyle = '#8892b0';
    ctx.font = `10px 'Noto Sans KR', sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText('단계 (iteration)', P.l + W / 2, CH - 4);
    ctx.save();
    ctx.translate(13, P.t + H / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText('guess 값', 0, 0);
    ctx.restore();
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  // ── 테이블 업데이트 ─────────────────────────────────────────
  function updateTable(el, steps) {
    el.innerHTML = `<table class="viz-table">
      <thead><tr><th>단계</th><th>guess</th><th>오차</th></tr></thead>
      <tbody>
      ${steps.map((s, i) => {
        const isCurrent = i === steps.length - 1;
        const e = s.error;
        let errStr, errColor;
        if (e < 1e-12)     { errStr = '≈ 0'; errColor = '#3ecf8e'; }
        else if (e < 1e-6) { errStr = e.toExponential(2); errColor = '#3ecf8e'; }
        else if (e < 1e-2) { errStr = e.toExponential(2); errColor = '#5b8dee'; }
        else               { errStr = e.toFixed(6); errColor = '#f0a04b'; }
        return `<tr class="${isCurrent ? 'active' : ''}">
          <td style="color:var(--text3)">${s.n}</td>
          <td style="color:var(--text)">${s.guess.toFixed(8)}</td>
          <td style="color:${errColor}">${errStr}</td>
        </tr>`;
      }).join('')}
      </tbody>
    </table>`;
    el.scrollTop = el.scrollHeight;
  }

  // ── 계산 과정 표시 ─────────────────────────────────────────
  function updateFormula(el, steps, x) {
    if (steps.length < 2) {
      el.innerHTML = `<span style="color:var(--text3)">▲ 한 단계 버튼을 눌러 수렴 과정을 시작하세요.</span>`;
      return;
    }
    const prev = steps[steps.length - 2];
    const curr = steps[steps.length - 1];
    const pg = prev.guess.toFixed(6);
    const xdg = (x / prev.guess).toFixed(6);
    const ng = curr.guess.toFixed(6);
    el.innerHTML = `
      <span class="formula-label">단계 ${curr.n} 계산</span>
      <span class="formula-expr">
        새 guess
        <span class="fc-dim"> = </span>
        <span class="fc-paren">(</span><span class="fc-blue">${pg}</span>
        <span class="fc-dim"> + </span>
        <span class="fc-blue">${x}</span><span class="fc-dim"> ÷ </span><span class="fc-blue">${pg}</span>
        <span class="fc-paren">)</span>
        <span class="fc-dim"> ÷ 2 = </span>
        <span class="fc-paren">(</span><span class="fc-blue">${pg}</span>
        <span class="fc-dim"> + </span><span class="fc-blue">${xdg}</span>
        <span class="fc-paren">)</span>
        <span class="fc-dim"> ÷ 2 = </span>
        <span class="fc-amber">${ng}</span>
      </span>
    `;
  }

  // ── 공개 함수 ───────────────────────────────────────────────
  window.initBabylonViz = function (containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    container.innerHTML = `
      <div class="viz-header">
        <span class="viz-title">바빌로니아 수렴 시각화</span>
        <div class="viz-input-row">
          <label class="viz-label">x (제곱근 구할 수)
            <input type="number" id="${containerId}-x" class="viz-input" value="2" min="0.01" step="any">
          </label>
          <label class="viz-label">초기 guess
            <input type="number" id="${containerId}-g" class="viz-input" value="1.0" min="0.01" step="any">
          </label>
        </div>
      </div>
      <div class="viz-body">
        <div class="viz-canvas-col">
          <canvas id="${containerId}-canvas" class="viz-canvas"></canvas>
        </div>
        <div class="viz-table-col">
          <div class="viz-table-inner" id="${containerId}-table"></div>
        </div>
      </div>
      <div class="viz-formula" id="${containerId}-formula">
        <span style="color:var(--text3)">▲ 한 단계 버튼을 눌러 수렴 과정을 시작하세요.</span>
      </div>
      <div class="viz-btns">
        <button class="btn-viz-step" id="${containerId}-step">한 단계</button>
        <button class="btn-viz-auto" id="${containerId}-auto">▶ 자동 실행</button>
        <button class="btn-viz-reset" id="${containerId}-reset">↺ 초기화</button>
      </div>
    `;

    const canvas    = document.getElementById(`${containerId}-canvas`);
    const tableEl   = document.getElementById(`${containerId}-table`);
    const formulaEl = document.getElementById(`${containerId}-formula`);
    const xInput    = document.getElementById(`${containerId}-x`);
    const gInput    = document.getElementById(`${containerId}-g`);
    const stepBtn   = document.getElementById(`${containerId}-step`);
    const autoBtn   = document.getElementById(`${containerId}-auto`);
    const resetBtn  = document.getElementById(`${containerId}-reset`);

    let autoTimer = null;
    let isRunning = false;
    let visibleSteps = [];
    let allSteps = [];
    let target = 0;
    let yRange = { yMin: 0, yMax: 2 };
    let curX = 2;

    function reset() {
      stopAuto();
      curX = Math.max(0.01, parseFloat(xInput.value) || 2);
      const g = Math.max(0.01, parseFloat(gInput.value) || 1.0);
      target = Math.sqrt(curX);
      allSteps = computeAllSteps(curX, g);
      yRange = getYRange(allSteps, target);
      visibleSteps = [allSteps[0]];
      const converged = allSteps.length <= 1;
      stepBtn.disabled = converged;
      autoBtn.disabled = converged;
      redraw();
      updateFormula(formulaEl, visibleSteps, curX);
    }

    function step() {
      if (visibleSteps.length >= allSteps.length) {
        stopAuto();
        stepBtn.disabled = true;
        autoBtn.disabled = true;
        return;
      }
      visibleSteps = allSteps.slice(0, visibleSteps.length + 1);
      const done = visibleSteps.length >= allSteps.length;
      if (done) {
        stepBtn.disabled = true;
        stopAuto();
      }
      redraw();
      updateFormula(formulaEl, visibleSteps, curX);
    }

    function redraw() {
      draw(canvas, visibleSteps, target, yRange.yMin, yRange.yMax, allSteps.length);
      updateTable(tableEl, visibleSteps);
    }

    function startAuto() {
      if (isRunning) return;
      isRunning = true;
      autoBtn.textContent = '⏸ 일시정지';
      autoBtn.classList.add('running');
      autoTimer = setInterval(step, 400);
    }

    function stopAuto() {
      clearInterval(autoTimer);
      isRunning = false;
      autoBtn.textContent = '▶ 자동 실행';
      autoBtn.classList.remove('running');
    }

    stepBtn.addEventListener('click', step);
    autoBtn.addEventListener('click', () => isRunning ? stopAuto() : startAuto());
    resetBtn.addEventListener('click', reset);
    xInput.addEventListener('change', reset);
    gInput.addEventListener('change', reset);

    const resizeObserver = new ResizeObserver(redraw);
    resizeObserver.observe(container);

    setTimeout(reset, 100);
  };

})();
