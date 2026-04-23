let currentUnit = 0;

function scrollToTop() {
  const content = document.getElementById('content');
  const main = document.querySelector('main');
  if (content) content.scrollTop = 0;
  if (main) main.scrollTop = 0;
  document.documentElement.scrollTop = 0;
  document.body.scrollTop = 0;
  window.scrollTo(0, 0);
}

function escHtml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function renderCodeBlock(code, runnable = true, id = '') {
  const btnId = id ? `btn-${id}` : '';
  const outId = id ? `out-${id}` : '';
  return `<div class="code-wrap">
    <div class="code-head">
      <span class="code-lang">python</span>
      ${runnable ? `<button class="btn-run-ex" id="${btnId}" onclick="runEx('${id}')">▶ 실행</button>` : ''}
    </div>
    <pre class="code-body">${escHtml(code)}</pre>
    ${runnable ? `<div class="output" id="${outId}"></div>` : ''}
  </div>`;
}

function buildSidebar() {
  const aside = document.getElementById('sidebar');
  aside.innerHTML = '<div class="sidebar-label">단원</div>';
  UNITS.forEach((u, i) => {
    const done = !!state.done[u.id];
    const btn = document.createElement('button');
    btn.className = 'unit-btn' + (done ? ' done' : '') + (i === currentUnit ? ' active' : '');
    btn.innerHTML = `<span class="unit-num">${u.id}</span><span>${u.title}</span>`;
    btn.onclick = () => loadUnit(i);
    aside.appendChild(btn);
  });

  const finalBtn = document.createElement('button');
  finalBtn.className = 'unit-btn' + (currentUnit === UNITS.length ? ' active' : '');
  finalBtn.innerHTML = `<span class="unit-num">★</span><span>탐구 활동 정리</span>`;
  finalBtn.onclick = () => loadFinal();
  aside.appendChild(finalBtn);
}

function loadUnit(idx) {
  currentUnit = idx;
  buildSidebar();
  const u = UNITS[idx];
  const content = document.getElementById('content');

  let html = `<div class="unit-tag">${u.tag}</div>
    <div class="unit-title">${u.title}</div>
    <div class="unit-divider"></div>`;

  u.sections.forEach((sec, si) => {
    const uid = `u${u.id}s${si}`;

    if (sec.type === 'desc') {
      html += `<div class="section">
        <div class="section-title">${sec.title}</div>
        ${sec.content ? `<div class="desc">${sec.content}</div>` : ''}
        ${sec.code ? renderCodeBlock(sec.code, true, uid) : ''}
        ${sec.after ? `<div class="desc" style="margin-top:0.75rem">${sec.after}</div>` : ''}
      </div>`;
    }

    else if (sec.type === 'story') {
      let tableHtml = '';
      if (sec.table) {
        tableHtml = `<table class="simple-table">
          ${sec.table.map((row, ri) => `<tr>${row.map(cell => ri === 0 ? `<th>${cell}</th>` : `<td>${cell}</td>`).join('')}</tr>`).join('')}
        </table>`;
      }
      html += `<div class="section">
        <div class="section-title">${sec.title}</div>
        <div class="story-box">
          <div class="story-body">${sec.content.replace(/\n/g, '')}</div>
          ${tableHtml}
          ${sec.after ? `<div class="story-body" style="margin-top:0.75rem">${sec.after}</div>` : ''}
        </div>
        ${sec.code ? renderCodeBlock(sec.code, true, uid) : ''}
        ${sec.codeAfter ? `<div class="desc" style="margin-top:0.75rem">${sec.codeAfter}</div>` : ''}
        ${(sec.viz === 'babylon' || sec.viz === 'factorial' || sec.viz === 'fibonacci' || sec.viz === 'hanoi') ? `<div class="viz-wrap" id="viz-${uid}"></div>` : ''}
      </div>`;
    }

    else if (sec.type === 'explore') {
      html += `<div class="section">
        <div class="section-title">🔬 ${sec.title}</div>
        <div class="explore-box">
          <div class="explore-title">EXPLORE</div>
          <div class="explore-q">${sec.q}</div>
        </div>
        ${sec.code ? renderCodeBlock(sec.code, true, uid) : ''}
      </div>`;
    }

    else if (sec.type === 'practice') {
      html += `<div class="section">
        <div class="section-title">🛠 ${sec.title}</div>`;
      sec.problems.forEach((prob, pi) => {
        const pid = `u${u.id}p${pi}`;
        html += `<div style="margin-bottom:1.5rem">
          <div style="font-size:0.8rem;color:var(--text3);font-family:var(--mono);margin-bottom:0.5rem">${prob.title}</div>
          <div class="problem-box">
            ${prob.desc}
            <div class="expected-output"># 예상 출력\n${prob.expected}</div>
          </div>
          <div class="editor-wrap">
            <div class="editor-head">
              <span class="editor-fname">${pid}.py</span>
              <div class="editor-btns">
                <button class="btn-reset" onclick="resetEditor('${pid}')">↺ 초기화</button>
                <button class="btn-run" id="run-${pid}" onclick="runEditor('${pid}')">▶ 실행</button>
              </div>
            </div>
            <textarea class="editor" id="ed-${pid}" spellcheck="false">${escHtml(prob.starter)}</textarea>
            <div class="output" id="out-${pid}"></div>
          </div>
          <div class="hint-wrap">
            <div class="hint-label">막히면 힌트를 확인하세요 (순서대로)</div>
            <div class="hint-btns">
              ${prob.hints.map((h, hi) => `<button class="btn-hint" id="hbtn-${pid}-${hi}" onclick="showHint('${pid}',${hi})">💡 힌트 ${hi + 1}</button>`).join('')}
            </div>
            ${prob.hints.map((h, hi) => `
              <div class="hint-box" id="hint-${pid}-${hi}">
                <div class="hint-lv">힌트 ${hi + 1}/${prob.hints.length}${hi === prob.hints.length - 1 ? ' · 정답 코드' : ''}</div>
                ${hi === prob.hints.length - 1 ? `<pre>${escHtml(h)}</pre>` : h}
              </div>`).join('')}
          </div>
        </div>`;
      });
      html += `</div>`;
    }
  });

  if (idx < UNITS.length - 1) {
    html += `<button class="btn-next" onclick="markDone(${u.id}); loadUnit(${idx + 1})">다음 단원: ${UNITS[idx + 1].title} →</button>`;
  } else {
    html += `<button class="btn-next" onclick="markDone(${u.id}); loadFinal()">탐구 활동 정리 →</button>`;
  }

  content.innerHTML = html;
  scrollToTop();

  // 시각화 초기화
  u.sections.forEach((sec, si) => {
    if (sec.viz === 'babylon' && typeof initBabylonViz === 'function') {
      initBabylonViz(`viz-u${u.id}s${si}`);
    }
    if (sec.viz === 'factorial' && typeof initFactorialViz === 'function') {
      initFactorialViz(`viz-u${u.id}s${si}`);
    }
    if (sec.viz === 'fibonacci' && typeof initFibViz === 'function') {
      initFibViz(`viz-u${u.id}s${si}`);
    }
    if (sec.viz === 'hanoi' && typeof initHanoiViz === 'function') {
      initHanoiViz(`viz-u${u.id}s${si}`);
    }
  });

  window._starters = window._starters || {};
  u.sections.forEach((sec) => {
    if (sec.type === 'practice') {
      sec.problems.forEach((prob, pi) => {
        const pid = `u${u.id}p${pi}`;
        window._starters[pid] = prob.starter;
      });
    }
  });
}

function loadFinal() {
  currentUnit = UNITS.length;
  buildSidebar();
  const content = document.getElementById('content');

  const explores = UNITS.map((u) => {
    const sec = u.sections.find(s => s.type === 'explore');
    return sec ? `<div style="margin-bottom:1.25rem">
      <div style="font-size:0.72rem;color:var(--accent);font-family:var(--mono);margin-bottom:0.4rem">${u.tag} · ${u.title}</div>
      <div class="explore-box"><div class="explore-title">EXPLORE</div><div class="explore-q">${sec.summary}</div></div>
    </div>` : '';
  }).join('');

  content.innerHTML = `
    <div class="unit-tag">FINAL</div>
    <div class="unit-title">탐구 활동 정리</div>
    <div class="unit-divider"></div>
    <div class="desc"><p>지금까지 배운 파이썬 함수의 4가지 주제를 돌아보며 탐구 활동을 마무리해요. 각 단원의 핵심 내용을 확인하고 구글 폼에 여러분의 생각을 정리해보세요.</p></div>
    <div class="section">
      <div class="section-title">단원별 핵심 정리</div>
      ${explores}
    </div>
    <div class="section">
      <div class="section-title">탐구 활동 제출</div>
      <div class="desc"><p>위 질문들에 대한 생각을 아래 구글 폼에 정리해서 제출해주세요.</p></div>
      <a class="btn-form" href="${FORM_URL}" target="_blank">📝 구글 폼으로 제출하기</a>
    </div>
    <div class="complete-wrap">
      <div class="complete-emoji">🎉</div>
      <div class="complete-title">파이썬 함수 완주!</div>
      <div class="complete-desc">함수 정의/매개변수 · return · 재귀 · 람다/일급함수<br>모두 수고했어요!</div>
    </div>
  `;
  scrollToTop();
}
