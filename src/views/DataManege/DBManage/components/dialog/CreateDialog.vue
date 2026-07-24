<template>
  <div class="container">
    <el-dialog title="创建规则" v-model="dialogVisible" width="800">
      <el-form :model="form" ref="formRef" :rules="rules" label-width="100">
        <el-form-item label="规则名称" prop="ruleName">
          <el-input v-model="form.ruleName"></el-input>
        </el-form-item>
        <el-form-item label="规则描述" prop="ruleDescription">
          <el-input v-model="form.ruleDescription"></el-input>
        </el-form-item>
        <el-form-item label="关联条件" prop="joinCondition">
          <el-input
            v-model="form.joinCondition"
            type="textarea"
            :rows="5"
            placeholder="示例： Table A 与 Table B 通过 id 字段关联，则 A.id=B.id"
          ></el-input>
        </el-form-item>
        <el-form-item label="自动抽取" prop="auto">
          <el-switch v-model="form.auto" />
        </el-form-item>
      </el-form>
      <div slot="footer">
        <el-button @click="dialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="submit">确 定</el-button>
      </div>
    </el-dialog>
  </div>
</template>
<script setup lang="ts">
import type { FormInstance, FormRules } from 'element-plus'
import { reactive, ref } from 'vue'
interface Rule {
  joinCondition: string
  ruleName: string
  ruleDescription: string
  auto: boolean
}
const emit = defineEmits<{
  (e: 'saveRule', data: Rule): void
}>()
const dialogVisible = defineModel()
const form: Rule = reactive({
  joinCondition: '',
  ruleName: '',
  ruleDescription: '',
  auto: true,
})
const formRef = ref<FormInstance>()
const rules = ref<FormRules<Rule>>({
  ruleName: [{ required: true, message: '请输入规则名称', trigger: 'blur' }],
  ruleDescription: [{ required: true, message: '请输入规则描述', trigger: 'blur' }],
})
const submit = () => {
  formRef.value?.validate((valid) => {
    if (valid) {
      emit('saveRule', form)
    }
  })
}
</script>
<style lang="scss" scoped></style>
