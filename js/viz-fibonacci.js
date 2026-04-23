(function () {
  'use strict';

  function fib(n) { return n <= 1 ? n : fib(n - 1) + fib(n - 2); }

  // Korean subject particle
  function ga(n) { return [1, 3, 6, 7, 8].includes(n % 10) ? '이' : '가'; }

  // ── 트리 구조 ───────────────────────────────────────────────
  function buildTree(n, id) {
    return n <= 1
      ? { id, n, isBase: true,  left: null, right: null }
      : { id, n, isBase: false, left: buildTree(n - 1, id + 'L'), right: buildTree(n - 2, id + 'R') };
  }

  function countLeaves(node) {
    return node.isBase ? 1 : countLeaves(node.left) + countLeaves(node.right);
  }

  function treeMaxDepth(node) {
    return node.isBase ? 0 : 1 + Math.max(treeMaxDepth(node.left), treeMaxDepth(node.right));
  }

  function collectNodes(node, map) {
    map[node.id] = node;
    if (node.left)  collectNodes(node.left,  map);
    if (node.right) collectNodes(node.right, map);
  }

  // 각 노드에 canvas x,y 좌표 부여 (Reingold-Tilford 스타일)
  function assignPositions(node, depth, ctx) {
    // ctx: { leafIdx, leafSpacing, originX, levelH, padTop, nodeH }
    node.depth = depth;
    node.cy = ctx.padTop + depth * ctx.levelH + ctx.nodeH / 2; // center y
    if (node.isBase) {
      node.cx = ctx.originX + (ctx.leafIdx.val + 0.5) * ctx.leafSpacing;
      ctx.leafIdx.val++;
    } else {
      assignPositions(node.left,  depth + 1, ctx);
      assignPositions(node.right, depth + 1, ctx);
      node.cx = (node.left.cx + node.right.cx) / 2;
    }
  }

  // ── 스텝 생성 (DFS 시뮬레이션) ─────────────────────────────
  function buildSteps(n) {
    const tree    = buildTree(n, 'root');
    const nodeMap = {};
    collectNodes(tree, nodeMap);

    const nodeStates = {};
    Object.keys(nodeMap).forEach(id => nodeStates[id] = { state: 'hidden', val: null });

    const steps = [];
    function snap() { return JSON.parse(JSON.stringify(nodeStates)); }

    function dfs(node, parentId) {
      const { id, n: val, isBase } = node;

      // ── 호출 단계 ──────────────────────────────────────
      if (parentId) nodeStates[parentId].state = 'waiting';
      nodeStates[id].state = isBase ? 'base' : 'calling';

      let callDesc, callDescType;
      if (!parentId) {
        callDesc     = `fib(${val}) 처음 호출됐습니다`;
        callDescType = 'call';
      } else if (isBase) {
        callDesc     = `fib(${val}) → base case!  반환값 = ${val}`;
        callDescType = 'base';
      } else {
        const pn = nodeMap[parentId].n;
        callDesc     = `fib(${pn})${ga(pn)} fib(${val})를 호출했습니다`;
        callDescType = 'call';
      }
      steps.push({ nodes: snap(), desc: callDesc, descType: callDescType });

      if (isBase) {
        nodeStates[id].state = 'done';
        nodeStates[id].val   = val;
        return val;
      }

      // ── 왼쪽 자식 호출 ─────────────────────────────────
      nodeStates[id].state = 'waiting';
      const leftVal = dfs(node.left, id);

      // ── 왼쪽 반환 후 재개 (오른쪽 호출 전) ────────────
      nodeStates[id].state = 'calling';
      const rn = node.right.n;
      steps.push({
        nodes:    snap(),
        desc:     `fib(${node.left.n}) = ${leftVal} 반환 → fib(${val})${ga(val)} fib(${rn}) 호출`,
        descType: 'call',
      });

      // ── 오른쪽 자식 호출 ───────────────────────────────
      nodeStates[id].state = 'waiting';
      const rightVal = dfs(node.right, id);

      // ── 결과 계산 단계 ─────────────────────────────────
      const result = leftVal + rightVal;
      nodeStates[id].state = 'calling';
      const isRoot = !parentId;
      steps.push({
        nodes:    snap(),
        desc:     isRoot
          ? `fib(${val}) = ${leftVal} + ${rightVal} = ${result} 🎉`
          : `fib(${val}) = fib(${val - 1}) + fib(${val - 2}) = ${leftVal} + ${rightVal} = ${result} 반환`,
        descType: isRoot ? 'final' : 'compute',
      });

      // ── done 처리 ──────────────────────────────────────
      nodeStates[id].state = 'done';
      nodeStates[id].val   = result;

      if (isRoot) {
        steps.push({ nodes: snap(), desc: `fib(${val}) = ${result} 🎉`, descType: 'final' });
      }

      return result;
    }

    dfs(tree, null);
    return { steps, tree, nodeMap };
  }

  // ── 캔버스 상수 ────────────────────────────────────────────
  const NODE_H   = 40;
  const NODE_R   = 7;
  const LEVEL_H  = 78;
  const PAD_TOP  = 20;
  const PAD_H    = 16;
  const AH = 7, AW = 4; // 화살촉

  function canvasDims(tree, leafSpacing) {
    const leaves = countLeaves(tree);
    const depth  = treeMaxDepth(tree);
    return {
      w: leaves * leafSpacing + PAD_H * 2,
      h: PAD_TOP * 2 + (depth + 1) * LEVEL_H,
    };
  }

  // ── 드로잉 ─────────────────────────────────────────────────
  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y); ctx.arcTo(x + w, y, x + w, y + r, r);
    ctx.lineTo(x + w, y + h - r); ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
    ctx.lineTo(x + r, y + h); ctx.arcTo(x, y + h, x, y + h - r, r);
    ctx.lineTo(x, y + r); ctx.arcTo(x, y, x + r, y, r);
    ctx.closePath();
  }

  function drawEdge(ctx, px, py, cx, cy, nodeH) {
    const x1 = px, y1 = py + nodeH / 2 + 2;
    const x2 = cx, y2 = cy - nodeH / 2 - AH;
    ctx.strokeStyle = '#2e3450'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.fillStyle = '#2e3450';
    ctx.beginPath();
    ctx.moveTo(x2, y2 + AH); ctx.lineTo(x2 - AW, y2); ctx.lineTo(x2 + AW, y2);
    ctx.closePath(); ctx.fill();
  }

  function drawNode(ctx, node, state, nodeW) {
    const { cx, cy } = node;
    const x = cx - nodeW / 2;
    const y = cy - NODE_H / 2;

    let bg, border, fg, lw;
    switch (state.state) {
      case 'calling': case 'base':
        bg = '#1e1b0e'; border = '#f0a04b'; fg = '#f0a04b'; lw = 2; break;
      case 'waiting':
        bg = '#13161f'; border = '#252a3d'; fg = '#4a5270'; lw = 1; break;
      case 'done':
        bg = '#0c1e14'; border = '#3ecf8e'; fg = '#3ecf8e'; lw = 1.5; break;
      default: return; // hidden
    }

    ctx.fillStyle = bg; roundRect(ctx, x, y, nodeW, NODE_H, NODE_R); ctx.fill();
    ctx.strokeStyle = border; ctx.lineWidth = lw;
    roundRect(ctx, x, y, nodeW, NODE_H, NODE_R); ctx.stroke();

    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = fg;

    if (state.state === 'done') {
      ctx.font = '500 11px "JetBrains Mono", monospace';
      ctx.fillText(`fib(${node.n})=${state.val}`, cx, cy);
    } else if (state.state === 'base') {
      ctx.font = '500 11px "JetBrains Mono", monospace';
      ctx.fillText(`fib(${node.n})`, cx, cy - 6);
      ctx.font = '400 9px "JetBrains Mono", monospace';
      ctx.fillStyle = '#f0a04b99';
      ctx.fillText('base', cx, cy + 8);
    } else {
      ctx.font = '500 11px "JetBrains Mono", monospace';
      ctx.fillText(`fib(${node.n})`, cx, cy);
    }
  }

  function drawTree(canvas, nodesSnap, nodeMap, nodeW) {
    const dpr = window.devicePixelRatio || 1;
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const W = parseInt(canvas.style.width) || canvas.width / dpr;
    const H = parseInt(canvas.style.height) || canvas.height / dpr;
    ctx.clearRect(0, 0, W, H);

    // 부모→자식 엣지 먼저
    Object.keys(nodeMap).forEach(id => {
      const node = nodeMap[id];
      if (node.isBase) return;
      const pState = nodesSnap[id];
      if (!pState || pState.state === 'hidden') return;
      [node.left, node.right].forEach(child => {
        const cState = nodesSnap[child.id];
        if (!cState || cState.state === 'hidden') return;
        drawEdge(ctx, node.cx, node.cy, child.cx, child.cy, NODE_H);
      });
    });

    // 노드
    Object.keys(nodeMap).forEach(id => {
      const state = nodesSnap[id];
      if (!state || state.state === 'hidden') return;
      drawNode(ctx, nodeMap[id], state, nodeW);
    });
  }

  // ── 공개 함수 ───────────────────────────────────────────────
  window.initFibViz = function (containerId) {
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
          <input type="number" id="${containerId}-n" class="viz-input" value="4" min="1" max="5" step="1">
        </label>
        <button class="btn-viz-step"  id="${containerId}-step">한 단계 ▶</button>
        <button class="btn-viz-auto"  id="${containerId}-auto">자동 실행</button>
        <button class="btn-viz-reset" id="${containerId}-reset">↺ 초기화</button>
      </div>
    `;

    let steps = [], nodeMap = {}, tree = null;
    let cursor = -1, autoTimer = null;
    let nodeW = 80;

    const canvas   = document.getElementById(`${containerId}-canvas`);
    const nInput   = document.getElementById(`${containerId}-n`);
    const descEl   = document.getElementById(`${containerId}-desc`);
    const progEl   = document.getElementById(`${containerId}-progress`);
    const stepBtn  = document.getElementById(`${containerId}-step`);
    const autoBtn  = document.getElementById(`${containerId}-auto`);
    const resetBtn = document.getElementById(`${containerId}-reset`);

    function getN() { return Math.max(1, Math.min(5, parseInt(nInput.value) || 4)); }

    function initLayout(n) {
      const result = buildSteps(n);
      steps   = result.steps;
      tree    = result.tree;
      nodeMap = result.nodeMap;

      const colW      = canvas.parentElement.clientWidth || 300;
      const leaves    = countLeaves(tree);
      const leafSpacing = Math.max(52, (colW - PAD_H * 2) / leaves);
      nodeW = Math.min(90, Math.max(52, leafSpacing - 6));

      const dims = canvasDims(tree, leafSpacing);
      const dpr  = window.devicePixelRatio || 1;
      canvas.width  = dims.w * dpr;
      canvas.height = dims.h * dpr;
      canvas.style.width  = dims.w + 'px';
      canvas.style.height = dims.h + 'px';

      // 위치 부여
      assignPositions(tree, 0, {
        leafIdx:     { val: 0 },
        leafSpacing,
        originX:     PAD_H,
        levelH:      LEVEL_H,
        padTop:      PAD_TOP + NODE_H / 2,
        nodeH:       NODE_H,
      });
    }

    function init() {
      stopAuto();
      const n = getN();
      initLayout(n);
      cursor = -1;
      // 모든 노드 hidden 상태로 빈 캔버스
      const emptySnap = {};
      Object.keys(nodeMap).forEach(id => emptySnap[id] = { state: 'hidden', val: null });
      drawTree(canvas, emptySnap, nodeMap, nodeW);
      descEl.innerHTML = `<span class="fviz-desc-text">▶ 한 단계 버튼을 눌러보세요</span>`;
      progEl.textContent = `0 / ${steps.length} 단계`;
      stepBtn.disabled = false;
      autoBtn.textContent = '자동 실행';
      autoBtn.classList.remove('running');
    }

    function render(step) {
      drawTree(canvas, step.nodes, nodeMap, nodeW);
      const cls = {
        call:    'fviz-desc-call',
        base:    'fviz-desc-base',
        compute: 'fviz-desc-return',
        final:   'fviz-desc-final',
      }[step.descType] || 'fviz-desc-call';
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
      }, 500);
    });
    resetBtn.addEventListener('click', init);
    nInput.addEventListener('change', init);

    requestAnimationFrame(init);
  };
})();
