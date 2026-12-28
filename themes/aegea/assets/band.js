// Прокрутка меню и строк с тегами: край, за которым есть ещё пункты, плавно гаснет
document.querySelectorAll('.js-band-scrollable').forEach(function (band) {
  const inner = band.querySelector('.js-band-scrollable-inner');

  function update() {
    const hidden = inner.scrollWidth - inner.clientWidth;
    band.parentElement.classList.toggle('is__scrollable', hidden > 1);
    band.classList.toggle('has__startHide', inner.scrollLeft > 1);
    band.classList.toggle('has__endHide', hidden - inner.scrollLeft > 1);
  }

  inner.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
});
