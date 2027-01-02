(() => {
  const root = document.documentElement;
  const button = document.getElementById('themeToggle');
  if (!button) return;

  const getSavedTheme = () => {
    try { return localStorage.getItem('distrophy-theme') || 'auto'; }
    catch (_) { return 'auto'; }
  };

  const updateButton = () => {
    const current = root.dataset.theme || 'auto';
    const isLight = current === 'light' ||
      (current === 'auto' && window.matchMedia('(prefers-color-scheme: light)').matches);
    const icon = button.querySelector('.theme-icon');
    if (icon) icon.textContent = isLight ? '☼' : '◐';
    button.setAttribute('aria-label', isLight ? 'Включить тёмную тему' : 'Включить светлую тему');
    button.setAttribute('title', isLight ? 'Тёмная тема' : 'Светлая тема');
  };

  root.dataset.theme = getSavedTheme();
  updateButton();

  button.addEventListener('click', () => {
    const current = root.dataset.theme || 'auto';
    const currentlyLight = current === 'light' ||
      (current === 'auto' && window.matchMedia('(prefers-color-scheme: light)').matches);
    const next = currentlyLight ? 'dark' : 'light';
    root.dataset.theme = next;
    try { localStorage.setItem('distrophy-theme', next); } catch (_) {}
    updateButton();
  });

  window.matchMedia('(prefers-color-scheme: light)').addEventListener?.('change', () => {
    if ((root.dataset.theme || 'auto') === 'auto') updateButton();
  });
})();