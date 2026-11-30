export function aplicarAcessibilidade(usuario) {
  if (typeof document === 'undefined') return;
  const preferencias = usuario?.preferenciasAcessibilidade || {};
  const root = document.documentElement;
  root.dataset.tema = preferencias.temaEscuro ? 'escuro' : 'claro';
  root.dataset.visao = preferencias.modoVisao || 'padrao';
}