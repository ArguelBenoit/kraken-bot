/** Contrôles de formulaire du thème : saisie, liste, case à cocher, choix segmenté, puce. */
import { Button, Checkbox, Group, Input, NativeSelect, Textarea, type ButtonProps, type InputProps, type NativeSelectRootProps, type TextareaProps } from '@chakra-ui/react'
import type { ReactNode } from 'react'

/** Champ de saisie compact. */
export function TextInput(props: InputProps) {
  return <Input size="xs" width="150px" flexShrink={0} bg="bg.inset" borderColor="border" {...props} />
}

/** Zone de texte sur toute la largeur. */
export function TextArea(props: TextareaProps) {
  return <Textarea size="xs" bg="bg.inset" borderColor="border" resize="vertical" {...props} />
}

interface SelectProps extends Omit<NativeSelectRootProps, 'onChange'> {
  value: string | number
  onChange: (value: string) => void
  children: ReactNode
}

/** Liste déroulante native, habillée par Chakra. */
export function Select({ value, onChange, children, width = '160px', ...rest }: SelectProps) {
  return (
    <NativeSelect.Root size="xs" width={width} flexShrink={0} {...rest}>
      <NativeSelect.Field value={value} onChange={(e) => onChange(e.target.value)} bg="bg.inset" borderColor="border">{children}</NativeSelect.Field>
      <NativeSelect.Indicator />
    </NativeSelect.Root>
  )
}

/** Case à cocher et son libellé. */
export function Check({ checked, onChange, children }: { checked: boolean; onChange: (checked: boolean) => void; children: ReactNode }) {
  return (
    <Checkbox.Root checked={checked} onCheckedChange={(e) => onChange(e.checked === true)} size="sm" colorPalette="primary" alignItems="flex-start" display="flex" my="1.5">
      <Checkbox.HiddenInput />
      <Checkbox.Control />
      <Checkbox.Label fontWeight="normal">{children}</Checkbox.Label>
    </Checkbox.Root>
  )
}

interface Option<T> {
  value: T
  label: string
  /** Couleur quand l'option est choisie (dégradé d'accent par défaut). */
  tone?: 'ko'
}

/** Choix exclusif en boutons accolés (Long / Short, Marché / Limite). */
export function Segmented<T extends string>({ value, options, onChange }: { value: T; options: Option<T>[]; onChange: (value: T) => void }) {
  return (
    <Group attached>
      {options.map((o) => {
        const on = o.value === value
        return (
          <Button key={o.value} type="button" size="2xs" variant="outline" px="3" textTransform="uppercase" fontWeight="bold" aria-pressed={on}
            borderColor={on ? (o.tone ?? 'transparent') : 'border.emphasized'} color={on ? (o.tone ? 'black' : 'white') : 'fg.muted'}
            bg={on && o.tone ? o.tone : undefined} bgImage={on && !o.tone ? 'var(--grad)' : undefined} onClick={() => onChange(o.value)}>
            {o.label}
          </Button>
        )
      })}
    </Group>
  )
}

/** Petite pastille cliquable (raccourcis de valeur, filtres). */
export function Chip({ active, ...rest }: ButtonProps & { active?: boolean }) {
  return (
    <Button type="button" size="2xs" variant="outline" colorPalette="primary" fontWeight="normal" color={active ? 'primary' : 'fg'}
      borderColor={active ? 'primary' : 'border.emphasized'} _hover={{ borderColor: 'primary', color: 'primary' }} {...rest} />
  )
}
