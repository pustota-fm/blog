// Светлый и тёмный режим. Пока читатель не выбрал сам, следуем за системой
(function () {
  const root = document.documentElement;
  const button = document.querySelector('.js-mode');
  const systemDark = matchMedia('(prefers-color-scheme: dark)');

  function getSystemMode() {
    return systemDark.matches ? 'dark' : 'light';
  }

  function hasSavedMode() {
    try {
      return localStorage.getItem('mode') !== null;
    } catch (error) {
      return false; // хранилище запрещено: сохранённого выбора быть не может
    }
  }

  function applyMode(mode) {
    root.dataset.mode = mode;
    const label = mode === 'dark' ? 'Включить светлый режим' : 'Включить тёмный режим';
    button.title = label;
    button.setAttribute('aria-label', label);
  }

  function saveMode(mode) {
    try {
      // Выбор совпал с системой — снова следуем за ней
      if (mode === getSystemMode()) localStorage.removeItem('mode');
      else localStorage.setItem('mode', mode);
    } catch (error) {
      console.warn('Mode is not saved:', error);
    }
  }

  button.addEventListener('click', function () {
    const mode = root.dataset.mode === 'dark' ? 'light' : 'dark';
    applyMode(mode);
    saveMode(mode);
  });
  systemDark.addEventListener('change', function () {
    if (!hasSavedMode()) applyMode(getSystemMode());
  });

  applyMode(root.dataset.mode);
  button.hidden = false;
})();
