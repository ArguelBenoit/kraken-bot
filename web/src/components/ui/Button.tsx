import { Button as ChakraButton, type ButtonProps } from '@chakra-ui/react'
import type { Ref } from 'react'

type Variant = 'primary' | 'sec' | 'ko' | 'buy' | 'sell'

interface Props extends Omit<ButtonProps, 'variant' | 'size'> {
  variant?: Variant
  /** `xs` et `title` : petits boutons (tableaux, titres de cartes) ; `block` : pleine largeur. */
  size?: 'xs' | 'title' | 'block'
  ref?: Ref<HTMLButtonElement>
}

const LOOK: Record<Variant, ButtonProps> = {
  primary: { variant: 'solid', colorPalette: 'primary', bgImage: 'var(--grad)', color: 'white', borderWidth: '0' },
  sec: { variant: 'outline', colorPalette: 'primary', borderColor: 'border.emphasized', color: 'fg' },
  ko: { variant: 'outline', colorPalette: 'ko', borderColor: 'ko', color: 'ko' },
  buy: { variant: 'solid', colorPalette: 'ok' },
  sell: { variant: 'solid', colorPalette: 'ko' },
}

/** Bouton aux variantes du thème (principal, secondaire, danger, achat, vente) ; de type `button` par défaut pour ne pas soumettre un formulaire. */
export function Button({ variant = 'primary', size, type = 'button', asChild, ...rest }: Props) {
  const small = size === 'xs' || size === 'title'
  return (
    <ChakraButton
      {...LOOK[variant]} size={small ? '2xs' : size === 'block' ? 'md' : 'xs'} width={size === 'block' ? 'full' : undefined}
      textTransform="uppercase" letterSpacing="0.06em" fontWeight="bold" _hover={{ filter: 'brightness(1.2)' }}
      asChild={asChild} type={asChild ? undefined : type} {...rest}
    />
  )
}
