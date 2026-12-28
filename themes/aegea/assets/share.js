// Копирование ссылки на пост. Без HTTPS браузер не даёт буфер обмена: кнопка остаётся скрытой
document.querySelectorAll('.js-copy-link').forEach(function (button) {
  const RESET_DELAY = 2000;
  const label = button.textContent;
  if (!navigator.clipboard) return;
  button.hidden = false;

  button.addEventListener('click', async function () {
    try {
      await navigator.clipboard.writeText(button.dataset.url);
      button.textContent = 'Ссылка скопирована';
    } catch (error) {
      console.error('Copy failed:', error);
      button.textContent = 'Не получилось скопировать';
    }
    setTimeout(() => { button.textContent = label; }, RESET_DELAY);
  });
});
