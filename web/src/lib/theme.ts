/** Valeur d'une couleur d'accent du thème (`theme/system.ts`), pour les graphiques dessinés sur canvas qui ne lisent pas le CSS. */
export const themeColor = (name: 'primary' | 'secondary') =>
  getComputedStyle(document.documentElement).getPropertyValue(`--chakra-colors-${name}-500`).trim()
