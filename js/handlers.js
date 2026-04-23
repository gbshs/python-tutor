window.runEx = async function (id) {
  const btn = document.getElementById(`btn-${id}`);
  const out = document.getElementById(`out-${id}`);
  if (!btn || !out) return;

  const code = btn.closest('.code-wrap').querySelector('.code-body').textContent;
  btn.disabled = true;
  btn.textContent = '실행 중...';
  await runPy(code, out);
  btn.disabled = false;
  btn.textContent = '▶ 다시 실행';
};

window.runEditor = async function (pid) {
  const btn = document.getElementById(`run-${pid}`);
  const out = document.getElementById(`out-${pid}`);
  const code = document.getElementById(`ed-${pid}`).value;
  btn.disabled = true;
  btn.textContent = '실행 중...';
  await runPy(code, out);
  btn.disabled = false;
  btn.textContent = '▶ 실행';
};

window.resetEditor = function (pid) {
  const ta = document.getElementById(`ed-${pid}`);
  if (ta && window._starters && window._starters[pid]) {
    ta.value = window._starters[pid];
    const out = document.getElementById(`out-${pid}`);
    if (out) out.classList.remove('show', 'err');
  }
};

window.showHint = function (pid, hi) {
  for (let i = 0; i <= hi; i++) {
    const box = document.getElementById(`hint-${pid}-${i}`);
    const btn = document.getElementById(`hbtn-${pid}-${i}`);
    if (box) box.classList.add('show');
    if (btn) btn.disabled = true;
  }
};

window.markDone = markDone;

document.addEventListener('keydown', e => {
  if (e.key === 'Tab' && e.target.classList.contains('editor')) {
    e.preventDefault();
    const ta = e.target;
    const s = ta.selectionStart;
    ta.value = ta.value.substring(0, s) + '    ' + ta.value.substring(ta.selectionEnd);
    ta.selectionStart = ta.selectionEnd = s + 4;
  }
});
