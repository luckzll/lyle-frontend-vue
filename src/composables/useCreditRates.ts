import { computed, shallowRef, watch } from 'vue'
import { http } from '@/api/http'
import { authState } from '@/auth'
import { CHAT_MODEL_OPTIONS } from '@/domain/chat-model'
import { formatCredits } from '@/domain/billing'

type Price = { input: number; output: number; cacheRead?: number; cacheWrite?: number }
type ModelRate = Price & {
  tiers?: (Price & { above: number })[]
  peak?: Price & { startHour: number; endHour: number }
}
type Rule = { creditMicros: number; models?: Record<string, ModelRate> }
type Tariff = { active: boolean; rules: Record<string, Rule> }

// The API stores microcredits per token. Show points per thousand tokens.
function points(price: number) {
  return formatCredits(price * 1000)
}

export function useCreditRates() {
  const rates = shallowRef<Tariff['rules']>()
  watch(() => authState.status, (status, _, onCleanup) => {
    rates.value = undefined
    if (status !== 'authenticated') return
    const controller = new AbortController()
    onCleanup(() => controller.abort())
    http.get<Tariff>('/billing/account/credit-rates', { signal: controller.signal, timeout: 10000 })
      .then(({ data }) => {
        if (!controller.signal.aborted && data?.active) rates.value = data.rules
      })
      .catch(() => { /* Optional display. The server enforces the published tariff. */ })
  }, { immediate: true })

  function rateLabel(id: string) {
    const rate = rates.value?.LLM_TEXT?.models?.[id]
    if (!rate) return ''
    const suffix = rate.peak ? '起，峰谷价' : rate.tiers?.length ? '起，分档' : ''
    return ' · 每千 Token 输入 ' + points(rate.input) + ' / 输出 ' + points(rate.output) + ' 点' + suffix
  }

  const rows = computed(() => {
    const result: { name: string; range: string; input: string; output: string; read: string; write: string }[] = []
    for (const rule of [rates.value?.LLM_TEXT, rates.value?.LLM_VISION]) {
      for (const [id, rate] of Object.entries(rule?.models ?? {})) {
        const name = CHAT_MODEL_OPTIONS.find(m => m.id === id)?.name ?? id
        function add(range: string, price: Price) {
          result.push({ name, range, input: points(price.input), output: points(price.output),
            read: points(price.cacheRead ?? price.input), write: points(price.cacheWrite ?? price.input) })
        }
        const peak = rate.peak
        const tiers = rate.tiers ?? []
        if (peak) {
          add('非高峰', rate)
          add(peak.startHour + ':00–' + peak.endHour + ':00', peak)
        } else {
          add(tiers.length ? '≤ ' + tiers[0].above.toLocaleString() : '全部', rate)
          tiers.forEach((tier, i) => {
            const next = tiers[i + 1]
            add((tier.above + 1).toLocaleString() + (next ? '–' + next.above.toLocaleString() : ' 及以上'), tier)
          })
        }
      }
    }
    return result
  })
  const imagePrice = computed(() => formatCredits(rates.value?.IMAGE_GENERATION?.creditMicros ?? 0))
  return { rateLabel, rows, imagePrice }
}
