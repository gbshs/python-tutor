const STORAGE_KEY = 'py_tutor_v2';

let state = loadState();

function loadState() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || { done: {} }; }
  catch { return { done: {} }; }
}

function saveState(s) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(s)); } catch {}
}

function markDone(uid) {
  state.done[uid] = true;
  saveState(state);
  updateProgress();
  buildSidebar();
}

function updateProgress() {
  const done = Object.keys(state.done).length;
  const total = UNITS.length;
  document.getElementById('prog-label').textContent = `${done} / ${total} 단원`;
  document.getElementById('prog-fill').style.width = (done / total * 100) + '%';
}
