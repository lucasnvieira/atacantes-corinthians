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
    /* a troca de idioma mantém a parte da página em que a pessoa está */
    const l = document.querySelector('.lingua'),
      h = l.getAttribute('href');
    l.addEventListener('click', () => {
      l.setAttribute('href', h + location.hash);
    });
  });
}
