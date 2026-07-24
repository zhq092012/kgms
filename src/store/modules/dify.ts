// stores/dify.ts
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { chatStream } from '@/utils/dify/dify'

export const useDify = defineStore('dify', () => {
  /* ===== 当前会话状态 ===== */
  const thinking = ref('') // 思考片段
  const answering = ref('') // 答案片段
  const loading = ref(false) // 是否正在流式输出
  const controller = ref<AbortController | null>(null) // 用于中断

  /* 计算属性：组件可直接绑定 */
  const thinkText = computed(() => thinking.value)
  const answerText = computed(() => answering.value)
  const isLoading = computed(() => loading.value)

  /* 发送问题 */
  async function send(question: string, conversationId = '', qaType = '知识图谱问答') {
    // 1. 重置
    thinking.value = ''
    answering.value = ''
    loading.value = true
    controller.value = new AbortController()

    // 2. 流式消费
    try {
      for await (const { done, think, answer } of chatStream(
        { question, qa_type: qaType },
        conversationId,
        'demo-user',
        controller.value.signal
      )) {
        thinking.value = think
        answering.value = answer
        if (done) break
      }
    } finally {
      loading.value = false
      controller.value = null
    }
  }

  /* 手动停止 */
  function stop() {
    controller.value?.abort()
    loading.value = false
  }

  return {
    send,
    stop,
    thinkText,
    answerText,
    isLoading,
  }
})
