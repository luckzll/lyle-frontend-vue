import { describe, expect, it } from 'vitest'
import {
  CHAT_MODEL_OPTIONS,
  DEFAULT_CHAT_MODEL_ID,
  isChatModelConnectionError,
  resolveChatModelId
} from '../../src/domain/chat-model'

describe('chat model selection', () => {
  it('offers the verified Bailian models without duplicate IDs', () => {
    const ids = CHAT_MODEL_OPTIONS.map(option => option.id)
    expect(new Set(ids).size).toBe(ids.length)
    expect(ids).toEqual(expect.arrayContaining([
      'qwen3.8-flash',
      'qwen4-max',
      'qwen4-35b-a3b',
      'deepseek-v4.1-flash',
      'kimi-k3.1-pro',
      'glm-5.4',
      'glm-5.3-prime',
      'kimi-k2.7-code',
      'qwen3-coder-flash',
    ]))
  })

  it('keeps every supported model id', () => {
    for (const option of CHAT_MODEL_OPTIONS) {
      expect(resolveChatModelId(option.id)).toBe(option.id)
    }
  })

  it('falls back to the token-saving default for unknown persisted values', () => {
    expect(resolveChatModelId('unsupported-model')).toBe(DEFAULT_CHAT_MODEL_ID)
    expect(resolveChatModelId(null)).toBe(DEFAULT_CHAT_MODEL_ID)
  })

  it.each(['gpt-5.5', 'claude-opus-4.6', 'gemini-3.5-flash', 'deepseek-v4-flash'])(
    'falls back to the default for the retired model %s',
    (modelId) => expect(resolveChatModelId(modelId)).toBe(DEFAULT_CHAT_MODEL_ID)
  )

  it('recognizes model connection failures that should offer a Qwen recovery', () => {
    expect(isChatModelConnectionError('当前模型暂时无法连接，请切换到 Qwen 模型。')).toBe(true)
    expect(isChatModelConnectionError('Connection error.')).toBe(true)
    expect(isChatModelConnectionError('模型服务当前限流了，请稍后再试。')).toBe(false)
  })
})
