'use strict';

const scenarios = document.querySelector('.scenario-desk');
if (scenarios) {
  const links = [...scenarios.querySelectorAll('.scenario-nav a')];
  const cards = [...scenarios.querySelectorAll('.scenario-card')];
  const select = (index) => {
    cards.forEach((card, i) => { card.hidden = i !== index; });
    links.forEach((link, i) => {
      if (i === index) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  };
  const sync = () => {
    const index = links.findIndex(link => link.hash === location.hash);
    if (index >= 0) select(index);
  };
  links.forEach((link, index) => link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    select(index);
    history.replaceState(null, '', link.hash);
  }));
  select(0);
  sync();
  window.addEventListener('hashchange', sync);
  scenarios.classList.add('is-interactive');
}
