<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { Gift } from '@lucide/vue'
import { getCreditGrantNotices, markCreditGrantRead, type CreditGrantNotice } from '@/api/billing'
import { formatGrantCredits, grantValidity } from '@/domain/billing'
import { useBillingStore } from '@/stores/billing'

const router = useRouter()
const billing = useBillingStore()
const notices = ref<CreditGrantNotice[]>([])
const current = computed(() => notices.value[0])
const saving = ref(false)
const error = ref('')
const session = new AbortController()
let poll: number
let pending: AbortController | undefined

async function refresh() {
  if (document.hidden || saving.value || pending || session.signal.aborted) return
  const request = new AbortController()
  pending = request
  try {
    const { data } = await getCreditGrantNotices(request.signal)
    if (!request.signal.aborted && Array.isArray(data)) {
      if (data[0]?.id !== current.value?.id) error.value = ''
      if (router.currentRoute.value.name === 'billing' && billing.status === 'ready' &&
          data.some(item => !notices.value.some(existing => existing.id === item.id))) {
        void billing.loadDashboard().catch(() => { error.value = '账单刷新失败，请重新查看额度明细。' })
      }
      notices.value = data
    }
  } catch {
    // A temporary outage should not hide a notice already on screen.
  } finally {
    if (pending === request) pending = undefined
  }
}

async function acknowledge(viewDetails: boolean) {
  const notice = current.value
  if (!notice || saving.value) return
  saving.value = true
  error.value = ''
  pending?.abort()
  pending = undefined
  try {
    const { data } = await markCreditGrantRead(notice.id, session.signal)
    if (session.signal.aborted) return
    if (!data.read) throw new Error('Read not confirmed')
    notices.value.shift()
  } catch {
    error.value = '暂时无法保存已读状态，请重试。'
    return
  } finally {
    saving.value = false
  }
  if (viewDetails) await router.push({ name: 'billing', query: { grant: notice.id } })
}

onMounted(() => {
  void refresh()
  poll = window.setInterval(refresh, 60000)
  document.addEventListener('visibilitychange', refresh)
})
onBeforeUnmount(() => {
  window.clearInterval(poll)
  document.removeEventListener('visibilitychange', refresh)
  session.abort()
  pending?.abort()
})
</script>

<template>
  <aside v-if="current" class="grant-notice" aria-label="AI 额度到账通知" aria-live="polite">
    <header>
      <span class="gift"><Gift :size="19" aria-hidden="true" /></span>
      <strong>{{ formatGrantCredits(current.creditMicros) }} 点 AI 额度已到账</strong>
    </header>
    <p v-if="current.reason" class="reason">{{ current.reason }}</p>
    <p>{{ grantValidity(current.expiresAt) }}</p>
    <p>到账后余额 {{ formatGrantCredits(current.balanceAfterMicros) }} 点</p>
    <p v-if="error" role="alert">{{ error }}</p>
    <footer>
      <button type="button" :disabled="saving" @click="acknowledge(true)">查看额度明细</button>
      <button type="button" class="acknowledge" :disabled="saving" @click="acknowledge(false)">
        {{ saving ? '保存中…' : '知道了' }}
      </button>
    </footer>
  </aside>
</template>

<style scoped>
.grant-notice {
  position: fixed;
  z-index: 110;
  top: calc(16px + env(safe-area-inset-top));
  right: 16px;
  box-sizing: border-box;
  width: min(370px, calc(100vw - 32px));
  max-height: calc(100dvh - 32px - env(safe-area-inset-top) - env(safe-area-inset-bottom));
  overflow: auto;
  overflow-wrap: anywhere;
  padding: 18px;
  border: 1px solid var(--border);
  border-radius: 16px;
  background: var(--surface);
  box-shadow: var(--shadow-popover);
  color: var(--foreground);
}
header, footer { display: flex; gap: 10px; align-items: center; }
header { margin-bottom: 12px; font-size: 16px; }
.gift { display: grid; place-items: center; flex: 0 0 34px; height: 34px; color: var(--primary); background: var(--primary-soft); border-radius: 10px; }
p { margin: 3px 0; font-size: 12px; line-height: 1.6; color: var(--muted-foreground); }
.reason { margin-bottom: 8px; font-size: 14px; white-space: pre-wrap; color: var(--foreground); }
p[role=alert] { color: var(--danger-strong); }
footer { justify-content: space-between; margin-top: 14px; }
button { padding: 0; min-height: 36px; font-size: 13px; font-weight: 600; color: var(--primary); border: 0; background: transparent; cursor: pointer; }
.acknowledge { padding: 0 16px; border-radius: 9px; background: var(--primary); color: var(--primary-foreground); }
button:disabled { opacity: .65; cursor: wait; }
</style>
