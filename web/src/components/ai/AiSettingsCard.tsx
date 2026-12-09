import { RotateCcw, Settings } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Accordion } from '@/components/ui/Accordion'
import { Card } from '@/components/ui/Card'
import { Field } from '@/components/ui/Field'
import { NumberInput as NumberInputField } from '@/components/ui/NumberInput'
import { ModelPicker } from '@/components/ui/ModelPicker'
import { PresetPicker } from '@/components/ui/PresetPicker'
import { ShortsGroup } from '@/components/ui/ShortsGroup'
import { StabilityFields } from '@/components/ui/StabilityFields'
import { Tip } from '@/components/ui/Tip'
import { AI_TFS } from '@/lib/constants'
import { CALLS_FIELD, EDGE_FIELDS, MONEY_FIELDS, PARALLEL_FIELD, RHYTHM_FIELDS, SHORT_FEE_FIELD, SHORT_FIELD, TEMPERATURE_FIELD, type NumberField } from '@/lib/aiForm'
import { changedKeys } from '@/lib/aiConfigView'
import type { Aggressiveness } from '@/lib/types'
import { useAiStore } from '@/stores/aiStore'
import { AiWarnings } from './AiWarnings'

/** Champ numérique lié au brouillon du formulaire. */
function NumberInput({ def }: { def: NumberField }) {
  const value = useAiStore((s) => s.draft?.[def.name])
  const setField = useAiStore((s) => s.setField)
  return <NumberInputField def={def} value={value} onChange={(v) => setField(def.name, v)} />
}

/** Réglages du Bot IA : modèle, agressivité, limites, stratégies et paires autorisées ; contrôles du bot en dessous. */
export function AiSettingsCard() {
  const status = useAiStore((s) => s.status)
  const draft = useAiStore((s) => s.draft)
  const { setField, toggleIn, save, restore, applyPreset } = useAiStore.getState()
  if (!status || !draft) return <Card id="ai-settings" title="Réglages IA" icon={Settings}>Chargement…</Card>

  const { options, key_ok, credit_low } = status
  const provider = options.providers[draft.provider]
  const unsaved = changedKeys(draft, status.config).length

  return (
    <Card id="ai-settings" title="Réglages IA" icon={Settings}>
      <AiWarnings keyOk={key_ok} keyEnv={provider?.env ?? ''} creditLow={credit_low} />

      <form onSubmit={(e) => { e.preventDefault(); void save() }}>
        <PresetPicker presets={options.presets} onPick={applyPreset} />
        <ModelPicker providers={options.providers} provider={draft.provider} model={draft.model}
          onChange={(p, m) => { setField('provider', p); setField('model', m) }} />
        <NumberInput def={TEMPERATURE_FIELD} />
        <NumberInput def={CALLS_FIELD} />
        <Field label="Agressivité" tip="Le code impose selon ce profil : la confiance minimale du modèle pour ouvrir, la taille maximale d'une position et le stop loss maximal. Prudent = rare et petit, agressif = plus d'ordres et plus gros.">
          <select value={draft.aggressiveness} onChange={(e) => setField('aggressiveness', e.target.value as Aggressiveness)}>
            <option value="prudent">Prudent</option>
            <option value="equilibre">Équilibré</option>
            <option value="agressif">Agressif</option>
          </select>
        </Field>
        <div className="hint">{options.profiles[draft.aggressiveness]}</div>

        <Field label="Bougie analysée" tip="Durée des bougies que le modèle voit (15 min à 1 jour). Plus court = plus de bruit et plus d'ordres ; plus long = moins de signaux. Nos tests donnent de meilleurs résultats en 4 h.">
          <select value={draft.timeframe} onChange={(e) => setField('timeframe', e.target.value)}>
            {AI_TFS.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>
        </Field>
        {RHYTHM_FIELDS.map((d) => <NumberInput key={d.name} def={d} />)}
        <NumberInput def={PARALLEL_FIELD} />
        {MONEY_FIELDS.map((d) => <NumberInput key={d.name} def={d} />)}
        {EDGE_FIELDS.map((d) => <NumberInput key={d.name} def={d} />)}

        <ShortsGroup id="ai-shorts" allow={draft.allow_short} onAllow={(on) => setField('allow_short', on)}
          tip="En plus des achats (qui restent possibles), le modèle peut parier sur la baisse (vente à découvert en marge, avec levier), en paper comme en live. Décochée, il ne fait que des achats. Risque : la perte peut dépasser la mise et la position peut être liquidée si le prix monte ; frais de report toutes les 4 h. Le code impose un stop loss, un levier borné, une confiance plus élevée que pour un achat. En LIVE, la marge Kraken n'a jamais été validée : lance d'abord `python -m server.check_kraken`. Désactivé par défaut."
          note="Marge Kraken jamais validée : à tes risques en live.">
          <NumberInput def={SHORT_FIELD} />
          <NumberInput def={SHORT_FEE_FIELD} />
        </ShortsGroup>

        <StabilityFields id="ai-stability" trendFilter={draft.trend_filter} onTrendFilter={(on) => setField('trend_filter', on)}
          value={(k) => draft[k]} onChange={(k, v) => setField(k, v)} />

        <Accordion id="ai-strategies" title={<>Stratégies autorisées<Tip text="Les approches que le modèle a le droit d'utiliser pour ouvrir un trade. Décoche celles que tu ne veux pas ; il en faut au moins une." /></>}>
          {Object.entries(options.strategies).map(([k, desc]) => (
            <label className="check" key={k}>
              <input type="checkbox" checked={draft.strategies.includes(k)} onChange={() => toggleIn('strategies', k)} />
              <span><b>{k}</b><br /><small>{desc}</small></span>
            </label>
          ))}
        </Accordion>

        <Accordion id="ai-pairs" title={<>Paires surveillées<Tip text="Les cryptos que le modèle peut analyser et trader. Moins de paires = moins de tokens par analyse." /></>}>
          {options.pairs.map((p) => (
            <label className="check" key={p.pair}>
              <input type="checkbox" checked={draft.pairs.includes(p.pair)} onChange={() => toggleIn('pairs', p.pair)} />
              {p.label}
            </label>
          ))}
        </Accordion>

        <label className="field block">
          <span>Consignes libres pour le modèle (optionnel)<Tip text="Texte ajouté au prompt du modèle (500 caractères max). Il ne peut pas lever les garde-fous du code : stop loss obligatoire, exposition, perte journalière…" /></span>
          <textarea rows={3} maxLength={500} value={draft.notes} onChange={(e) => setField('notes', e.target.value)} placeholder="Ex : évite les memecoins, privilégie BTC et ETH" />
        </label>

        {unsaved > 0 && <div className="hint t-ko">{unsaved} réglage{unsaved > 1 ? 's' : ''} modifié{unsaved > 1 ? 's' : ''} non enregistré{unsaved > 1 ? 's' : ''} : le bot applique encore la configuration active.</div>}
        <div className="row">
          <Button type="submit">Enregistrer</Button>
          <Button variant="sec" onClick={restore}><RotateCcw className="ic mr" />Restaurer</Button>
        </div>
      </form>

    </Card>
  )
}
