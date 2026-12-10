import { Grid, type GridProps } from '@chakra-ui/react'

/** Récapitulatif libellé / valeur sur deux colonnes, encadré en pointillés (les enfants alternent libellé, valeur). */
export function Summary(props: GridProps) {
  return (
    <Grid templateColumns="1fr auto" gap="1" columnGap="3" my="2.5" px="2.5" py="2" borderWidth="1px" borderStyle="dashed" borderColor="border.emphasized" borderRadius="l3" fontSize="xs"
      css={{ '& > :nth-of-type(odd)': { color: 'fg.muted' }, '& > :nth-of-type(even)': { textAlign: 'right' } }} {...props} />
  )
}
