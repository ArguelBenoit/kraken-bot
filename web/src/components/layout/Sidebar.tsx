import { Box, chakra, Flex, Text } from '@chakra-ui/react'
import { Pause, Play } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { Kraken } from '@/components/ui/Kraken'
import { Bubble } from '@/components/ui/Tip'
import { readActivity } from '@/lib/activity'
import { progress } from '@/lib/learn/trials'
import { useActivityStore } from '@/stores/activityStore'
import { useLearnStore } from '@/stores/learnStore'
import { GLASS, GRAD_TEXT } from '@/theme/styles'
import { Connections } from './Connections'
import { NavIndicators } from './NavIndicators'
import { NAV_GROUPS } from './navigation'
import { SectionLabel } from './SectionLabel'

const NavItem = chakra(NavLink)

/** Barre latérale : menu par groupes (avec tooltips et pastilles d'activité des bots), puis état des connexions. */
export function Sidebar() {
  const activity = useActivityStore((s) => s.activity)
  const trials = useLearnStore((s) => s.trials)
  const learn = progress(trials)
  const backtesting = activity?.backtest?.running === true
  const btPaused = activity?.backtest?.paused === true
  return (
    <Flex as="aside" css={GLASS} borderWidth="0" borderRightWidth="1px" borderRadius="0" position="sticky" top="0" zIndex="docked" alignSelf="flex-start"
      h="100vh" w="250px" flexShrink={0} direction="column" gap="6" py="6" overflowY="auto">
      <Flex align="center" gap="2.5" px="6" fontSize="xl" fontWeight="bold" textTransform="uppercase" letterSpacing="0.12em" color="secondary" whiteSpace="nowrap">
        <Kraken width={32} height={32} />
        <Box as="span" css={GRAD_TEXT}>Kraken Bot</Box>
      </Flex>
      <Flex as="nav" direction="column" gap="5" aria-label="Menu principal">
        {NAV_GROUPS.map((group) => (
          <Flex key={group.label} direction="column">
            <Box px="6" pb="2"><SectionLabel>{group.label}</SectionLabel></Box>
            {group.items.map(({ to, label, icon: Icon, tip, activity: key, badge }) => {
              const view = key && activity ? readActivity(key, activity) : null
              const state = badge === 'learn' ? `Avancement : ${learn.done}/${learn.total} épreuves validées.` : badge === 'backtest' && backtesting ? (btPaused ? 'Un backtest est en pause.' : 'Un backtest est en cours.') : null
              return (
                <Bubble key={to} placement="right" content={view || state ? `${tip}\n\n${view?.summary ?? state}` : tip}>
                  <NavItem
                    to={to} end={to === '/'} aria-label={view || state ? `${label} — ${view?.summary ?? state}` : label}
                    display="flex" alignItems="center" gap="3" px="6" py="3" color="fg.muted" textTransform="uppercase" fontSize="md" letterSpacing="0.08em"
                    whiteSpace="nowrap" borderLeftWidth="4px" borderColor="transparent" _hover={{ color: 'fg', bg: 'hover' }}
                    _currentPage={{ color: 'white', borderColor: 'secondary', bgImage: 'linear-gradient(90deg, color-mix(in srgb, var(--chakra-colors-primary-500) 34%, transparent), color-mix(in srgb, var(--chakra-colors-secondary-500) 6%, transparent))' }}
                  >
                    <Icon size={18} />
                    {label}
                    {view && <NavIndicators view={view} />}
                    {badge === 'learn' && <Text as="span" ml="auto" fontSize="sm" color="fg.muted" aria-hidden>{learn.done}/{learn.total}</Text>}
                    {badge === 'backtest' && backtesting && (
                      <Box as="span" ml="auto" color={btPaused ? 'warn' : 'ok'} aria-hidden>{btPaused ? <Pause size={15} fill="currentColor" /> : <Play size={15} fill="currentColor" />}</Box>
                    )}
                  </NavItem>
                </Bubble>
              )
            })}
          </Flex>
        ))}
      </Flex>
      <Connections />
    </Flex>
  )
}
