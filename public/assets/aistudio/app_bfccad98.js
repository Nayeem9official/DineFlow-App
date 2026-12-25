const root = document.documentElement;
const themeToggle = document.getElementById('themeToggle');
const toast = document.getElementById('toast');
const sidebar = document.getElementById('sidebar');
const overlay = document.getElementById('mobileOverlay');

function showToast(message) {
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
}

const savedTheme = localStorage.getItem('dineflow-theme');
if (savedTheme) root.dataset.theme = savedTheme;
if (themeToggle) {
  themeToggle.textContent = root.dataset.theme === 'dark' ? '☼' : '☾';
  themeToggle.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    localStorage.setItem('dineflow-theme', root.dataset.theme);
    themeToggle.textContent = root.dataset.theme === 'dark' ? '☼' : '☾';
  });
}

function closeSidebar() {
  sidebar?.classList.remove('open');
  overlay?.classList.remove('show');
}
document.getElementById('menuToggle')?.addEventListener('click', () => {
  sidebar?.classList.toggle('open');
  overlay?.classList.toggle('show');
});
overlay?.addEventListener('click', closeSidebar);

document.querySelector('.notification-btn')?.addEventListener('click', () => showToast('You’re all caught up. No new notifications.'));
document.getElementById('downloadReport')?.addEventListener('click', () => {
  const csv = 'Metric,Value\\nToday revenue,24580 BDT\\nTotal orders,148\\nAverage order value,166.08 BDT\\nTable occupancy,76%';
  const blob = new Blob([csv], {type:'text/csv;charset=utf-8;'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = 'dineflow-daily-report.csv'; a.click();
  URL.revokeObjectURL(url);
  showToast('Daily report exported.');
});
document.getElementById('periodSelect')?.addEventListener('change', e => showToast(`Showing ${e.target.value.toLowerCase()} revenue preview.`));
document.querySelectorAll('.nav-item[href="#"]').forEach(link => link.addEventListener('click', e => {e.preventDefault();showToast('This section is planned for the next development phase.');}));
