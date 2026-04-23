let pyodide = null;

async function initPyodide() {
  try {
    pyodide = await loadPyodide();
    document.getElementById('loading').style.display = 'none';
  } catch (e) {
    document.querySelector('.load-text').textContent = '로딩 실패. 새로고침해주세요.';
  }
}

async function runPy(code, outEl) {
  if (!pyodide) {
    outEl.textContent = 'Pyodide 준비 중...';
    outEl.classList.add('show');
    return;
  }
  outEl.classList.remove('err');
  outEl.classList.add('show');
  outEl.textContent = '실행 중...';
  try {
    pyodide.runPython(`import sys, io\nsys.stdout = io.StringIO()`);
    pyodide.runPython(code);
    const out = pyodide.runPython(`sys.stdout.getvalue()`);
    outEl.textContent = out || '(출력 없음)';
  } catch (e) {
    outEl.classList.add('err');
    outEl.textContent = '오류: ' + e.message;
  }
}
