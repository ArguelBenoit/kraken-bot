import { Box } from '@chakra-ui/react'
import { ScrollText } from 'lucide-react'
import { Card } from './Card'

/** Journal des derniers événements d'un bot (du plus récent au plus ancien). */
export function LogCard({ id, logs }: { id: string; logs: string[] }) {
  return (
    <Card id={id} title="Journal" icon={ScrollText}>
      <Box as="pre" maxH="200px" overflow="auto" fontSize="xs" color="fg.muted">{logs.length ? logs.join('\n') : 'Aucun événement pour le moment.'}</Box>
    </Card>
  )
}
