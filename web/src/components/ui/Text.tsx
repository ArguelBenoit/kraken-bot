import { Alert, Flex, Text, type FlexProps, type TextProps } from '@chakra-ui/react'
import type { ReactNode } from 'react'

/** Petite note grisée sous un champ ou un bloc. */
export function Hint(props: TextProps) {
  return <Text color="fg.muted" fontSize="xs" my="1" {...props} />
}

/** Encadré d'avertissement (couleur d'accent, ou rouge avec `danger`). */
export function Warn({ danger, children }: { danger?: boolean; children: ReactNode }) {
  return (
    <Alert.Root status={danger ? 'error' : 'warning'} variant="outline" colorPalette={danger ? 'ko' : 'primary'} mb="2" size="sm">
      <Alert.Indicator />
      <Alert.Description fontSize="xs">{children}</Alert.Description>
    </Alert.Root>
  )
}

/** Ligne de boutons ou de contrôles, qui passe à la ligne si besoin. */
export function ButtonRow(props: FlexProps) {
  return <Flex gap="2" mt="3" wrap="wrap" align="center" {...props} />
}
