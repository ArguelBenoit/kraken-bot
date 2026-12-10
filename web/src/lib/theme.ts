/** Valeur d'une couleur du thème (`styles/theme.css`), pour les graphiques dessinés sur canvas qui ne lisent pas le CSS. */
export const themeColor = (name: '--primary' | '--secondary') =>
  getComputedStyle(document.documentElement).getPropertyValue(name).trim()
