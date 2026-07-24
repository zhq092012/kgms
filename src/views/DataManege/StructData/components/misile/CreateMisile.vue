<template>
  <div class="container">
    <el-card>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-form-item prop="name" label="导弹名称">
          <el-input v-model="form.name" placeholder=""></el-input>
        </el-form-item>
        <el-form-item prop="description" label="简介">
          <el-input v-model="form.description" placeholder=""></el-input>
        </el-form-item>

        <el-form-item prop="rd_company" label="研发公司">
          <el-input v-model="form.rd_company" placeholder=""></el-input>
        </el-form-item>

        <el-form-item prop="bomb_length" label="长度">
          <el-input v-model="form.bomb_length" placeholder=""></el-input>
        </el-form-item>
        <el-form-item prop="bomb_weight" label="重量">
          <el-input v-model="form.bomb_weight" placeholder=""></el-input>
        </el-form-item>
        <el-form-item prop="winspan" label="翼展">
          <el-input v-model="form.winspan" placeholder=""></el-input>
        </el-form-item>
        <el-form-item prop="guidance_system" label="制导系统">
          <el-input v-model="form.guidance_system" placeholder=""></el-input>
        </el-form-item>
        <el-form-item prop="max_speed" label="最快速度">
          <el-input v-model="form.max_speed" placeholder=""></el-input>
        </el-form-item>
        <el-form-item prop="scope" label="射程">
          <el-input v-model="form.scope" placeholder=""></el-input>
        </el-form-item>
        <el-form-item prop="type" label="类型">
          <el-input v-model="form.type" placeholder=""></el-input>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="submit" plain round>提交</el-button>
          <el-button type="primary" @click="reset" plain round>重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>
<script setup lang="ts">
import { createMisile, editMisile } from '@/api/data-manage/datamanage'
import { useStructDataStore } from '@/store/modules/structdata-manage'
import type { Misile } from '@/types/data-manage/datamanage'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
const router = useRouter()
const store = useStructDataStore()
const form = ref<Misile>({
  name: '',
  description: '',
  rd_company: '',
  bomb_length: '',
  bomb_weight: '',
  winspan: '',
  guidance_system: '',
  max_speed: '',
  scope: '',
  type: '',
  picture: '',
})

const formRef = ref<FormInstance>()
const rules = ref<FormRules<Misile>>({
  name: [
    {
      required: true,
      message: '导弹名称不能为空',
      trigger: 'blur',
    },
  ],
})

const submit = async () => {
  formRef.value?.validate(async (res) => {
    if (res) {
      try {
        if (form.value.id) {
          // 编辑
          await editMisile(form.value)
          router.push({
            name: 'Misile',
          })
        } else {
          // 添加
          await createMisile(form.value)
          router.push({
            name: 'Misile',
          })
        }
        ElMessage({
          type: 'success',
          message: '成功',
        })
      } catch (error) {
        ElMessage({
          type: 'error',
          message: error instanceof Error ? error.message : '失败',
        })
      }
    }
  })
}
const reset = () => {
  formRef.value?.resetFields()
}
onMounted(() => {
  if (store.misile) {
    form.value = store.misile
  }
})
</script>
<style lang="scss" scoped></style>
