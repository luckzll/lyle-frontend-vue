export type ChatModelId = (typeof CHAT_MODEL_OPTIONS)[number]['id']

export interface ChatModelOption {
  id: ChatModelId
  name: string
  description: string
}

export const CHAT_MODEL_STORAGE_KEY = 'lyle.chat.model'
export const DEFAULT_CHAT_MODEL_ID: ChatModelId = 'qwen3.7-flash'

const MODEL_CONNECTION_ERROR_MARKERS = [
  '当前模型暂时无法连接',
  '模型服务暂时不可用',
  'network is unreachable',
  'connection error'
]

export const CHAT_MODEL_OPTIONS = [
  {
    id: 'qwen3.8-flash',
    name: 'Qwen 3.8 Flash',
    description: '日常问答与快速回复'
  },
  {
    id: 'qwen4-max',
    name: 'Qwen 4 Max',
    description: '复杂任务与综合分析'
  },
  {
    id: 'qwen4-35b-a3b',
    name: 'Qwen 4 35B',
    description: '通用问答与文本处理'
  },
  {
    id: 'deepseek-v4.1-flash',
    name: 'DeepSeek V4.1 Flash',
    description: '快速推理与分析'
  },
  {
    id: 'kimi-k3.1-pro',
    name: 'Kimi K3.1 Pro',
    description: '长文档阅读与写作'
  },
  {
    id: 'glm-5.4',
    name: 'GLM 5.4',
    description: '通用推理与工具任务'
  },
  {
    id: 'glm-5.3-prime',
    name: 'GLM 5.3 Prime',
    description: '复杂问题分析'
  },
  {
    id: 'kimi-k2.7-code',
    name: 'Kimi K2.7 Code',
    description: '代码生成与调试'
  },
  {
    id: 'qwen3-coder-flash',
    name: 'Qwen3 Coder Flash',
    description: '快速编程问答'
  },
  {
    id: 'qwen3.7-flash',
    name: 'Qwen 3.7 Flash',
    description: '速度优先，适合日常问答'
  },
  {
    id: 'qwen3.7-plus',
    name: 'Qwen 3.7 Plus',
    description: '能力均衡，适合复杂通用任务'
  },
  {
    id: 'deepseek-v4-pro',
    name: 'DeepSeek V4 Pro',
    description: '擅长复杂推理与专业分析'
  },
  {
    id: 'qwen3.8-max',
    name: 'Qwen 3.8 Max',
    description: '旗舰能力，适合高质量回答'
  },
  {
    id: 'kimi-k3',
    name: 'Kimi K3',
    description: '长上下文与复杂推理'
  }
] as const

export function resolveChatModelId(value: string | null | undefined): ChatModelId {
  return CHAT_MODEL_OPTIONS.some((option) => option.id === value)
    ? value as ChatModelId
    : DEFAULT_CHAT_MODEL_ID
}

export function isChatModelConnectionError(message: string | null | undefined) {
  const normalized = String(message || '').trim().toLowerCase()
  return MODEL_CONNECTION_ERROR_MARKERS.some((marker) => normalized.includes(marker.toLowerCase()))
}
