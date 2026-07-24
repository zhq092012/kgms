<!-- DifyChat.vue -->
<template>
  <div class="chat-container">
    <div class="qa-type">
      <el-select v-model="qaType" placeholder="请选择问答模式">
        <el-option label="知识图谱问答" value="知识图谱问答"> </el-option>
        <el-option label="大模型问答" value="大模型问答"> </el-option>
      </el-select>
    </div>
    <!-- 消息列表 -->
    <div ref="listEl" class="message-list">
      <div v-for="(msg, idx) in messages" :key="idx" class="message" :class="msg.role">
        <!-- 用户问题 -->
        <template v-if="msg.role === 'user'">
          <div class="user-label">问</div>
          <div class="user-bubble">{{ msg.text }}</div>
        </template>

        <!-- 思考过程 -->
        <template v-else-if="msg.role === 'think'">
          <div class="think-label">{{ thinkLabel }}</div>
          <pre class="think-box">{{ msg.text }}</pre>
        </template>

        <!-- 最终答案 -->
        <template v-else-if="msg.role === 'answer'">
          <div class="answer-label">答</div>
          <div class="answer-box" v-html="renderMarkdown(msg.text)" />
        </template>
      </div>
    </div>

    <!-- 底部输入 -->
    <div class="input-bar">
      <input v-model="input" class="input" placeholder="输入问题后回车" @keyup.enter="send" />
      <el-button class="send-btn" @click="send">发送</el-button>
      <el-button class="stop-btn" @click="stop">停止</el-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, nextTick, computed } from 'vue'
import { marked } from 'marked'
import { useDify } from '@/store/modules/dify'
import { ElMessage } from 'element-plus'

/* ---------- 状态 ---------- */
const dify = useDify()
const messages = ref<{ role: 'user' | 'think' | 'answer'; text: string }[]>([])
const input = ref('')
const listEl = ref<HTMLDivElement>()
// 思考标签
const thinkLabel = ref('')
// 问答模式
const qaType = ref('')
/* 当前流缓冲（用于打字机） */
const tmpThink = ref('') // 实时累积
const tmpAnswer = ref('') // 实时累积
const showCursor = ref(false)

/* ---------- 监听 Pinia 实时流 ---------- */
watch(
  () => dify.thinkText,
  (v) => {
    tmpThink.value = v
  },
  { immediate: true }
)
watch(
  () => dify.answerText,
  (v) => {
    tmpAnswer.value = v
  },
  { immediate: true }
)
watch(
  () => dify.isLoading,
  (v) => {
    if (v) {
      thinkLabel.value = '思考中...'
    } else {
      thinkLabel.value = '已完成思考'
    }
  },
  { immediate: true }
)
/* 逐字符打字机：可调整 speed */
const TYPE_SPEED = 30 // ms
let typeTimer: number | null = null
function typeIt(target: string, store: (char: string) => void) {
  if (typeTimer) clearInterval(typeTimer)
  let i = 0
  showCursor.value = true
  typeTimer = window.setInterval(() => {
    if (i >= target.length) {
      clearInterval(typeTimer!)
      showCursor.value = false
      return
    }
    store(target[i])
    i++
  }, TYPE_SPEED)
}

/* 发送 / 停止 */
async function send() {
  if (qaType.value.trim() === '') {
    ElMessage.warning('请选择问答模式')
    return
  }
  const q = input.value.trim()
  if (!q) return
  input.value = ''
  thinkLabel.value = '思考中...'
  // 1. 用户问题
  messages.value.push({ role: 'user', text: q })
  scroll()

  // 2. 清空上一轮
  tmpThink.value = ''
  tmpAnswer.value = ''
  messages.value.push({ role: 'think', text: '' })
  messages.value.push({ role: 'answer', text: '' })

  // 3. 启动流（Pinia 负责拉取）
  await dify.send(q, '', qaType.value)

  // 4. 打字机：先 think，再 answer
  const thinkFinal = computed(() => dify.thinkText)
  const answerFinal = computed(() => dify.answerText)

  typeIt(thinkFinal.value, (ch) => {
    const last = messages.value[messages.value.length - 2]
    if (last.role === 'think') last.text += ch
  })

  // think 完成后打字 answer
  setTimeout(
    () => {
      typeIt(answerFinal.value, (ch) => {
        const last = messages.value[messages.value.length - 1]
        if (last.role === 'answer') last.text += ch
      })
    },
    thinkFinal.value.length * TYPE_SPEED + 100
  )
}

function stop() {
  dify.stop()
  if (typeTimer) clearInterval(typeTimer)
  thinkLabel.value = '已停止思考'
  showCursor.value = false
}

/* 渲染 Markdown */
function renderMarkdown(md: string) {
  return marked(md, { breaks: true })
}

/* 滚动到底 */
async function scroll() {
  await nextTick()
  listEl.value!.scrollTop = listEl.value!.scrollHeight
}
</script>

<style scoped lang="scss">
/* 仅需新增：闪烁光标 */
.cursor::after {
  content: '▋';
  color: #0969da;
  animation: blink 1s infinite;
}
@keyframes blink {
  50% {
    opacity: 0;
  }
}
/* ======  原生样式，无 Tailwind  ====== */
.chat-container {
  display: flex;
  flex-direction: column;
  height: calc(100vh - 85px);
  max-width: 800px;
  margin: 0 auto;
  border: 2px solid var(--menu-bg-color);
  border-radius: 5px;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, 'Noto Sans', sans-serif;
  .qa-type {
    display: flex;
    justify-content: space-between;
    padding: 10px 16px;
    background: var(--menu-bg-color);
  }
}
.qa-type > div {
  cursor: pointer;
  font-size: 14px;
  color: #666;
  border: 1px solid transparent;
  padding: 4px 8px;
  border-radius: 3px;
}

/* 消息区 */
.message-list {
  flex: 1 1 auto;
  overflow-y: auto;
  padding: 16px;
  background: var(--status-bar-height);
}
.message {
  margin-bottom: 14px;
}

/* 用户问题 */
.user-label {
  text-align: right;
  color: #0969da;
  font-weight: 600;
  font-size: 13px;
}
.user-bubble {
  display: inline-block;
  margin-top: 4px;
  background: var(--app-bg-color);
  padding: 8px 12px;
  border-radius: 6px;
  max-width: 70%;
  word-break: break-all;
}

/* 思考 */
.think-label {
  color: #666;
  font-size: 12px;
}
.think-box {
  margin-top: 4px;
  background: var(--app-bg-color);
  /* border-left: 3px solid #999; */
  padding: 10px;
  font-size: 13px;
  color: #aaa;
  white-space: pre-wrap;
  max-height: 200px;
  overflow: auto;
}

/* 答案 */
.answer-label {
  color: #2da44e;
  font-weight: 600;
  font-size: 13px;
  display: flex;
  justify-content: flex-end;
}
.answer-box {
  margin-top: 4px;
  background: var(--app-bg-color);
  padding: 10px 12px;
  border-radius: 6px;
  line-height: 1.6;
}

/* 底部输入栏 */
.input-bar {
  display: flex;
  border-top: 1px solid var(--app-bg-color);
  padding: 10px;
  background: var(--app-bg-color);
}
.input {
  flex: 1;
  border: 1px solid var(--app-bg-color);
  border-radius: 4px;
  padding: 0 10px;
  font-size: 14px;
  outline: none;
}
.input:focus {
  border-color: #0969da;
}
.send-btn {
  margin-left: 10px;
  background: #0969da;
  color: #fff;
  border: none;
  border-radius: 4px;
  padding: 0 18px;
  font-size: 14px;
  cursor: pointer;
}
.send-btn:hover {
  background: #0550ae;
}

.stop-btn {
  margin-left: 10px;
  background: #f56c6c;
  color: #fff;
  border: none;
  border-radius: 4px;
  padding: 5px 18px;
  font-size: 14px;
  cursor: pointer;
}
.stop-btn:hover {
  background: #c94545;
}
/* --------  追加到原有 <style scoped> 末尾  -------- */

/* 1. 左对齐 li */
.answer-box :deep(li) {
  text-align: left;
  margin-left: 1.2em;
  list-style: disc;
}

/* 2. 行内代码高亮 */
.answer-box :deep(code):not(pre code) {
  background: #fff3cd;
  color: #856404;
  padding: 2px 4px;
  border-radius: 3px;
  font-size: 0.92em;
}

/* 3. 代码块高亮 */
.answer-box :deep(pre) {
  background: #282c34;
  color: #abb2bf;
  padding: 12px;
  border-radius: 6px;
  overflow-x: auto;
  line-height: 1.45;
}
.answer-box :deep(pre code) {
  background: transparent;
  color: inherit;
  padding: 0;
}
/* 让 <p> 内每一行（含 <br>）都左对齐 */
.answer-box ::v-deep(p) {
  text-align: left;
  line-height: 1.8; /* 行高 */
  margin-block: 0 0.6em;
}
/* 如果主题里给 p 加了居中，可强制覆盖 */
.answer-box ::v-deep(p br) {
  display: block;
  content: '';
}
</style>
