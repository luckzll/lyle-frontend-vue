<script setup lang="ts">
import { ref } from 'vue'
import { Copy, Mail } from '@lucide/vue'
import SettingsFrame from '@/components/settings/SettingsFrame.vue'
import AppButton from '@/components/ui/AppButton.vue'
import AppCard from '@/components/ui/AppCard.vue'

const supportEmail = 'luckzll.dev@gmail.com'
const copyStatus = ref<'copied' | 'failed' | null>(null)

async function copyEmail() {
  copyStatus.value = null
  try {
    await navigator.clipboard.writeText(supportEmail)
    copyStatus.value = 'copied'
  } catch {
    copyStatus.value = 'failed'
  }
}
</script>

<template>
  <SettingsFrame>
    <section class="feedback-page" aria-labelledby="feedback-title">
      <header class="feedback-heading">
        <h2 id="feedback-title">帮助与反馈</h2>
        <p>遇到使用问题，或有功能建议？欢迎通过邮件联系我们。</p>
      </header>

      <AppCard as="section" class="contact-card" aria-labelledby="contact-title">
        <div class="contact-details">
          <span class="contact-icon"><Mail :size="23" aria-hidden="true" /></span>
          <div>
            <h3 id="contact-title">客服邮箱</h3>
            <p>{{ supportEmail }}</p>
          </div>
        </div>
        <div class="contact-actions">
          <AppButton variant="secondary" @click="copyEmail">
            <Copy :size="16" aria-hidden="true" />
            复制邮箱
          </AppButton>
          <a class="button-link primary send-email" :href="`mailto:${supportEmail}`">
            <Mail :size="16" aria-hidden="true" />
            发送邮件
          </a>
        </div>
      </AppCard>
      <p class="copy-status" role="status">
        {{ copyStatus === 'copied' ? '邮箱已复制' : copyStatus === 'failed' ? '复制失败，请手动选择邮箱地址并复制。' : '' }}
      </p>
    </section>
  </SettingsFrame>
</template>

<style scoped>
.feedback-page { display: grid; gap: 18px; max-width: 980px; }
.feedback-heading h2 { margin: 0; color: var(--foreground); font-size: 24px; letter-spacing: -.025em; }
.feedback-heading p { margin: 6px 0 0; color: var(--muted-foreground); font-size: 14px; }
.contact-card {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 16px 24px;
  box-shadow: var(--shadow-xs);
}
.contact-details { display: flex; min-width: 0; align-items: center; gap: 14px; }
.contact-icon {
  display: grid;
  flex: 0 0 46px;
  height: 46px;
  place-items: center;
  border-radius: var(--radius-md);
  background: var(--primary-soft);
  color: var(--primary);
}
.contact-details h3 { margin: 0; font-size: 16px; }
.contact-details p { margin: 4px 0 0; overflow-wrap: anywhere; font-weight: 650; }
.contact-actions { display: flex; flex-wrap: wrap; gap: 8px; }
.send-email {
  justify-content: center;
  gap: var(--space-2);
  min-height: 40px;
  border: 1px solid transparent;
  padding: 9px 14px;
  font-weight: 650;
  line-height: 1.2;
  text-decoration: none;
}
.send-email:hover { background: var(--primary-hover); }
.contact-actions :focus-visible { outline: 2px solid var(--primary); outline-offset: 3px; }
.copy-status { margin: -10px 0 0; color: var(--muted-foreground); font-size: 13px; }
</style>
