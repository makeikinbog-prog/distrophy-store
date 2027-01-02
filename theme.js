/* DISTROPHY.0SIZE — theme and editorial image */
(() => {
  const root = document.documentElement;
  const button = document.getElementById('themeToggle');
  const media = window.matchMedia('(prefers-color-scheme: light)');

  const getSavedTheme = () => {
    try {
      return localStorage.getItem('distrophy-theme') || 'auto';
    } catch (_) {
      return 'auto';
    }
  };

  const isLightTheme = () => {
    const theme = root.dataset.theme || 'auto';
    return theme === 'light' || (theme === 'auto' && media.matches);
  };

  const updateEditorialImage = () => {
    const editorialImage = document.querySelector('.editorial-photo img');
    if (!editorialImage) return;

    const nextSrc = isLightTheme()
      ? 'girl-editorial.webp'
      : 'girl-editorial-dark.webp';

    if (!editorialImage.src.endsWith(nextSrc)) {
      editorialImage.src = nextSrc;
    }
  };

  const updateButton = () => {
    if (!button) return;

    const light = isLightTheme();
    const icon = button.querySelector('.theme-icon');

    if (icon) icon.textContent = light ? '☼' : '◐';

    button.setAttribute(
      'aria-label',
      light ? 'Включить тёмную тему' : 'Включить светлую тему'
    );
  };

  const updateThemeAssets = () => {
    updateButton();
    updateEditorialImage();
  };

  root.dataset.theme = getSavedTheme();
  updateThemeAssets();

  if (button) {
    button.addEventListener('click', () => {
      const next = isLightTheme() ? 'dark' : 'light';
      root.dataset.theme = next;

      try {
        localStorage.setItem('distrophy-theme', next);
      } catch (_) {}

      updateThemeAssets();
    });
  }

  media.addEventListener?.('change', () => {
    if ((root.dataset.theme || 'auto') === 'auto') {
      updateThemeAssets();
    }
  });
})();
