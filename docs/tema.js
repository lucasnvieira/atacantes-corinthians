/* Tema claro ou escuro. Sem escolha, a página segue o sistema; a escolha fica guardada no navegador. */
{
  const raiz = document.documentElement,
    en = raiz.lang === 'en',
    escuro = matchMedia('(prefers-color-scheme:dark)');
  let salvo = null;
  try {
    salvo = localStorage.getItem('tema');
  } catch (e) {}
  if (salvo === 'dark' || salvo === 'light') raiz.dataset.theme = salvo;
  const atual = () => raiz.dataset.theme || (escuro.matches ? 'dark' : 'light');
  document.addEventListener('DOMContentLoaded', () => {
    const b = document.querySelector('.tema');
    if (!b) return;
    const mostra = () => {
      const e = atual() === 'dark',
        t = en
          ? e
            ? 'Switch to light theme'
            : 'Switch to dark theme'
          : e
            ? 'Mudar para o tema claro'
            : 'Mudar para o tema escuro';
      b.setAttribute('aria-label', t);
      b.title = t;
      b.classList.toggle('sol', e);
    };
    b.addEventListener('click', () => {
      raiz.dataset.theme = atual() === 'dark' ? 'light' : 'dark';
      try {
        localStorage.setItem('tema', raiz.dataset.theme);
      } catch (e) {}
      mostra();
    });
    escuro.addEventListener('change', mostra);
    new MutationObserver(mostra).observe(raiz, { attributes: true, attributeFilter: ['data-theme'] });
    mostra();
  });
  /* links para outra parte da mesma página rolam até lá, e o endereço continua limpo */
  const limpa = () => {
    if (location.hash) history.replaceState(history.state, '', location.pathname + location.search);
  };
  const vai = (e, suave) => {
    e.scrollIntoView({ behavior: suave && !matchMedia('(prefers-reduced-motion:reduce)').matches ? 'smooth' : 'instant' });
    if (!e.hasAttribute('tabindex')) {
      e.tabIndex = -1;
      e.style.outline = 'none';
    }
    e.focus({ preventScroll: true });
  };
  document.addEventListener('click', (ev) => {
    const a = ev.target.closest && ev.target.closest('a[href^="#"]');
    if (!a || ev.defaultPrevented || ev.button || ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.altKey) return;
    const e = document.getElementById(a.getAttribute('href').slice(1));
    if (e) {
      ev.preventDefault();
      vai(e, true);
    }
  });
  /* quem chega por um link com # vai para a parte certa depois que os gráficos estão prontos */
  addEventListener('load', () => {
    const e = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (e) vai(e);
    limpa();
  });
}
