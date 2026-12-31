(() => {
  const root = document.documentElement;
  const key = 'greenloop-visual-theme';
  const saved = localStorage.getItem(key);
  let theme = saved === 'light' ? 'light' : 'dark';
  const button = document.querySelector('[data-action="theme-toggle"]');
  function apply() {
    root.dataset.theme = theme;
    root.style.colorScheme = theme;
    if (button) {
      button.textContent = theme === 'dark' ? '☼' : '☾';
      button.setAttribute('aria-label', `Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`);
      button.title = `Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`;
    }
    localStorage.setItem(key, theme);
  }
  document.addEventListener('click', event => {
    const target = event.target.closest('[data-action="theme-toggle"]');
    if (!target) return;
    theme = theme === 'dark' ? 'light' : 'dark';
    apply();
  });
  apply();
})();
