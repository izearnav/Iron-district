document.documentElement.classList.add('js');
const $ = s => document.querySelector(s);
const $$ = s => document.querySelectorAll(s);

// Failed photos fall back to the gradient behind them
addEventListener('error', e => e.target.tagName === 'IMG' && e.target.classList.add('broken'), true);
addEventListener('load', e => e.target.tagName === 'IMG' && e.target.classList.remove('broken'), true);
$$('img').forEach(i => i.complete && !i.naturalWidth && i.classList.add('broken'));

function show(filter) {
  $$('#filters button').forEach(b => b.setAttribute('aria-pressed', b.dataset.f === filter));
  $$('.day ul').forEach(ul => {
    let count = 0;
    ul.querySelectorAll('li[data-c]').forEach(li => {
      li.hidden = filter !== 'all' && li.dataset.c !== filter;
      count += !li.hidden;
    });
    let none = ul.querySelector('.none');
    if (!none) {
      none = ul.appendChild(document.createElement('li'));
      none.className = 'none';
      none.textContent = 'No classes of this type';
    }
    none.hidden = count > 0;
  });
}
show('all');

// Athlete reveal starts once the photo is ready
const figure = $('.athlete');
figure.classList.add('wait');
figure.querySelector('img').decode().catch(() => {}).then(() => setTimeout(() => figure.classList.remove('wait'), 150));

const burger = $('#burger');
const setMenu = open => {
  document.body.classList.toggle('open', open);
  burger.setAttribute('aria-expanded', open);
};
burger.onclick = () => setMenu(!document.body.classList.contains('open'));
addEventListener('keydown', e => e.key === 'Escape' && setMenu(false));
matchMedia('(min-width:961px)').addEventListener('change', () => setMenu(false));

addEventListener('click', e => {
  const el = e.target.closest('a,button');
  if (!el) return;
  if (el.dataset.plan) $('#plan').value = el.dataset.plan;
  if (el.dataset.f) show(el.dataset.f);
  if (el !== burger && el.closest('header')) setMenu(false);
});

const solid = () => $('header').classList.toggle('solid', scrollY > 30);
addEventListener('scroll', solid, { passive: true });
solid();

addEventListener('pointermove', e => {
  const card = e.target.closest?.('.card');
  if (!card) return;
  const r = card.getBoundingClientRect();
  card.style.setProperty('--x', `${e.clientX - r.left}px`);
  card.style.setProperty('--y', `${e.clientY - r.top}px`);
});

// Scroll reveals, with cards staggered one after another
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(list => list.forEach(x => {
    if (x.isIntersecting) { x.target.classList.add('seen'); io.unobserve(x.target); }
  }), { rootMargin: '0px 0px -12% 0px' });
  $$('section:not(.hero) > :not(img, .grid), .grid > *').forEach(el => {
    const box = el.parentNode;
    if (box.classList.contains('grid')) el.style.setProperty('--delay', `${[...box.children].indexOf(el) % 4 * 0.14}s`);
    el.classList.add('reveal');
    io.observe(el);
  });
}

$('#form').addEventListener('submit', e => {
  e.preventDefault();
  $('#status').textContent = 'Demo only: your details passed the checks, but no enquiry was sent or stored.';
});
