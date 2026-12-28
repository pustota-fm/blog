// Выбор темы оформления в подвале, запоминается в браузере читателя
(function () {
  const switcher = document.querySelector('.js-schemes');
  const buttons = switcher.querySelectorAll('button');

  function markCurrent() {
    buttons.forEach((button) => button.setAttribute('aria-pressed', button.value === window.aegea.scheme));
  }

  function setScheme(scheme) {
    if (scheme === window.aegea.scheme) return;
    const current = document.getElementById('scheme-css');
    const next = document.createElement('link');
    next.rel = 'stylesheet';
    next.href = window.aegea.urls[scheme];
    // Старые стили убираем, только когда загрузились новые
    next.addEventListener('load', function () {
      current.remove();
      next.id = 'scheme-css';
    });
    current.after(next);
    window.aegea.scheme = scheme;
    markCurrent();
    try {
      localStorage.setItem('scheme', scheme);
    } catch (error) {
      console.warn('Scheme is not saved:', error);
    }
  }

  buttons.forEach((button) => button.addEventListener('click', () => setScheme(button.value)));
  markCurrent();
  switcher.hidden = false;
})();
