(function () {
  'use strict';

  // base case: n <= 1 → 1
  function fact(x) { return x <= 1 ? 1 : x * fact(x - 1); }

  // Korean subject particle
  function ga(n) {
    return [1, 3, 6, 7, 8].includes(n % 10) ? '이' : '가';
  }

  // ── 스텝 생성 ───────────────────────────────────────────────
  // 노드 인덱스: 0 = factorial(n) (루트), n-1 = factorial(1) (base case)
  // nodeState: { state: 'hidden'|'waiting'|'calling'|'base'|'returning'|'done', val }
  function buildSteps(n) {
    const steps = [];

    // 호출 단계 (i = 0..n-1): 노드 하나씩 등장
    for (let i = 0; i < n; i++) {
      const isBase = (i === n - 1);
      const factArg = n - i;
      const nodeStates = Array.from({ length: n }, (_, j) => {
        if (j > i)  return { state: 'hidden',  val: null };
        if (j === i) return { state: isBase ? 'base' : 'calling', val: null };
        return       { state: 'waiting', val: null };
      });

      let desc, descType;
      if (i === 0) {
        desc = `factorial(${n})${ga(n)} 처음 호출됐습니다`;
        descType = 'call';
      } else if (isBase) {
        desc = `factorial(1) → base case 도달!  1 반환`;
        descType = 'base';
      } else {
        const parent = factArg + 1;
        desc = `factorial(${parent})${ga(parent)} factorial(${factArg})를 호출했습니다`;
        descType = 'call';
      }
      steps.push({ nodeStates, desc, descType });
    }

    // 반환 단계 (r = 0..n-1): 아래에서 위로 초록색으로 변환
    for (let r = 0; r < n; r++) {
      const returnedIdx = n - 1 - r;   // 이번에 완료된 노드
      const parentIdx   = returnedIdx - 1; // 부모 (오렌지로)
      const factArg     = n - returnedIdx; // 완료 노드가 나타내는 factorial 인수
      const returnedVal = fact(factArg);

      const nodeStates = Array.from({ length: n }, (_, j) => {
        if (j > returnedIdx)  return { state: 'done',      val: fact(n - j) };
        if (j === returnedIdx) return { state: 'done',      val: returnedVal };
        if (j === parentIdx && parentIdx >= 0)
                               return { state: 'returning', val: null };
        return                        { state: 'waiting',   val: null };
      });

      let desc, descType;
      if (r === n - 1) {
        // 최종 반환
        desc = `factorial(${n}) = ${fact(n)} 🎉`;
        descType = 'final';
      } else if (r === 0) {
        // base case 반환
        desc = `factorial(1) = 1 반환 → factorial(2) 계속 실행`;
        descType = 'return';
      } else {
        const childVal = fact(factArg - 1);
        desc = `factorial(${factArg}) = ${factArg} × ${childVal} = ${returnedVal} 반환`;
        descType = 'return';
      }
      steps.push({ nodeStates, desc, descType });
    }

    return steps;
  }

  // ── 캔버스 상수 ────────────────────────────────────────────
  const NODE_H  = 44;
  const NODE_R  = 8;
  const V_GAP   = 28;  // 노드 사이 공백
  const SPACING = NODE_H + V_GAP;
  const PAD_V   = 22;
  const PAD_H   = 20;
  const ARROW_H = 7;   // 화살촉 높이
  const ARROW_W = 5;   // 화살촉 반너비

  function canvasH(n) { return PAD_V * 2 + (n - 1) * SPACING + NODE_H; }
  function nodeTop(i) { return PAD_V + i * SPACING; }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y); ctx.arcTo(x + w, y, x + w, y + r, r);
    ctx.lineTo(x + w, y + h - r); ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
    ctx.lineTo(x + r, y + h); ctx.arcTo(x, y + h, x, y + h - r, r);
    ctx.lineTo(x, y + r); ctx.arcTo(x, y, x + r, y, r);
    ctx.closePath();
  }

  function drawArrow(ctx, cx, y1, y2) {
    ctx.strokeStyle = '#2e3450';
    ctx.fillStyle   = '#2e3450';
    ctx.lineWidth   = 1.5;
    ctx.beginPath(); ctx.moveTo(cx, y1); ctx.lineTo(cx, y2 - ARROW_H); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx, y2);
    ctx.lineTo(cx - ARROW_W, y2 - ARROW_H);
    ctx.lineTo(cx + ARROW_W, y2 - ARROW_H);
    ctx.closePath(); ctx.fill();
  }

  function drawTree(canvas, nodeStates, n) {
    const dpr = window.devicePixelRatio || 1;
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const W  = parseInt(canvas.style.width)  || canvas.width  / dpr;
    const H  = parseInt(canvas.style.height) || canvas.height / dpr;
    ctx.clearRect(0, 0, W, H);

    const NW = Math.min(W - PAD_H * 2, 210);
    const cx = W / 2;
    const nx = cx - NW / 2;

    for (let i = 0; i < n; i++) {
      const ns  = nodeStates[i];
      if (ns.state === 'hidden') continue;

      const y   = nodeTop(i);
      const factArg = n - i;

      // 화살표 (부모 → 자식)
      if (i > 0 && nodeStates[i - 1].state !== 'hidden') {
        drawArrow(ctx, cx, nodeTop(i - 1) + NODE_H, y);
      }

      // 색상
      let bg, border, fg, lw;
      switch (ns.state) {
        case 'calling':
        case 'returning':
          bg = '#1e1b0e'; border = '#f0a04b'; fg = '#f0a04b'; lw = 2; break;
        case 'base':
          bg = '#1e1b0e'; border = '#f0a04b'; fg = '#f0a04b'; lw = 2; break;
        case 'waiting':
          bg = '#13161f'; border = '#252a3d'; fg = '#4a5270'; lw = 1; break;
        case 'done':
          bg = '#0c1e14'; border = '#3ecf8e'; fg = '#3ecf8e'; lw = 1.5; break;
      }

      ctx.fillStyle = bg;
      roundRect(ctx, nx, y, NW, NODE_H, NODE_R);
      ctx.fill();

      ctx.strokeStyle = border;
      ctx.lineWidth = lw;
      roundRect(ctx, nx, y, NW, NODE_H, NODE_R);
      ctx.stroke();

      // 텍스트
      ctx.textAlign    = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle    = fg;

      if (ns.state === 'done') {
        ctx.font = '500 12.5px "JetBrains Mono", monospace';
        ctx.fillText(`factorial(${factArg}) = ${ns.val}`, cx, y + NODE_H / 2);
      } else if (ns.state === 'base') {
        ctx.font = '500 12.5px "JetBrains Mono", monospace';
        ctx.fillText(`factorial(${factArg})`, cx, y + NODE_H / 2 - 7);
        ctx.font = '400 10px "JetBrains Mono", monospace';
        ctx.fillStyle = '#f0a04b99';
        ctx.fillText('base case', cx, y + NODE_H / 2 + 9);
      } else {
        ctx.font = '500 12.5px "JetBrains Mono", monospace';
        ctx.fillText(`factorial(${factArg})`, cx, y + NODE_H / 2);
      }
    }
  }

  // ── 공개 함수 ───────────────────────────────────────────────
  window.initFactorialViz = function (containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    container.innerHTML = `
      <div class="fviz-body">
        <div class="fviz-canvas-col">
          <canvas id="${containerId}-canvas"></canvas>
        </div>
        <div class="fviz-desc-col">
          <div class="fviz-col-label">현재 단계 설명</div>
          <div class="fviz-desc-box" id="${containerId}-desc">
            <span class="fviz-desc-text">▶ 한 단계 버튼을 눌러보세요</span>
          </div>
          <div class="fviz-progress" id="${containerId}-progress">0 / 0 단계</div>
        </div>
      </div>
      <div class="fviz-controls">
        <label class="viz-label" style="margin-right:auto">n =
          <input type="number" id="${containerId}-n" class="viz-input" value="4" min="1" max="8" step="1">
        </label>
        <button class="btn-viz-step" id="${containerId}-step">한 단계 ▶</button>
        <button class="btn-viz-auto" id="${containerId}-auto">자동 실행</button>
        <button class="btn-viz-reset" id="${containerId}-reset">↺ 초기화</button>
      </div>
    `;

    let steps = [], cursor = -1, autoTimer = null;

    const canvas  = document.getElementById(`${containerId}-canvas`);
    const nInput  = document.getElementById(`${containerId}-n`);
    const descEl  = document.getElementById(`${containerId}-desc`);
    const progEl  = document.getElementById(`${containerId}-progress`);
    const stepBtn = document.getElementById(`${containerId}-step`);
    const autoBtn = document.getElementById(`${containerId}-auto`);
    const resetBtn= document.getElementById(`${containerId}-reset`);

    function getN() { return Math.max(1, Math.min(8, parseInt(nInput.value) || 4)); }

    function resizeCanvas(n) {
      const col = canvas.parentElement;
      const W   = col.clientWidth  || 260;
      const H   = canvasH(n);
      const dpr = window.devicePixelRatio || 1;
      canvas.width  = W * dpr;
      canvas.height = H * dpr;
      canvas.style.width  = W + 'px';
      canvas.style.height = H + 'px';
    }

    function init() {
      stopAuto();
      const n = getN();
      steps  = buildSteps(n);
      cursor = -1;
      resizeCanvas(n);
      drawTree(canvas, Array.from({ length: n }, () => ({ state: 'hidden', val: null })), n);
      descEl.innerHTML = `<span class="fviz-desc-text">▶ 한 단계 버튼을 눌러보세요</span>`;
      progEl.textContent = `0 / ${steps.length} 단계`;
      stepBtn.disabled = false;
      autoBtn.textContent = '자동 실행';
      autoBtn.classList.remove('running');
    }

    function render(step) {
      drawTree(canvas, step.nodeStates, getN());
      const cls = { call:'fviz-desc-call', base:'fviz-desc-base', return:'fviz-desc-return', final:'fviz-desc-final' }[step.descType] || 'fviz-desc-call';
      descEl.innerHTML = `<span class="${cls}">${step.desc}</span>`;
    }

    function advance() {
      cursor++;
      if (cursor >= steps.length) { stopAuto(); return; }
      render(steps[cursor]);
      progEl.textContent = `${cursor + 1} / ${steps.length} 단계`;
      if (cursor === steps.length - 1) { stopAuto(); stepBtn.disabled = true; }
    }

    function stopAuto() {
      if (autoTimer) { clearInterval(autoTimer); autoTimer = null; }
      autoBtn.textContent = '자동 실행';
      autoBtn.classList.remove('running');
    }

    stepBtn.addEventListener('click', advance);
    autoBtn.addEventListener('click', () => {
      if (autoTimer) { stopAuto(); return; }
      if (cursor >= steps.length - 1) init();
      autoBtn.textContent = '일시정지';
      autoBtn.classList.add('running');
      autoTimer = setInterval(() => {
        if (cursor >= steps.length - 1) { stopAuto(); return; }
        advance();
      }, 600);
    });
    resetBtn.addEventListener('click', init);
    nInput.addEventListener('change', init);

    // 컨테이너 width 확정 후 init
    requestAnimationFrame(init);
  };
})();
