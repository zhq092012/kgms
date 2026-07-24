<template>
  <div class="container">
    <el-card>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-form-item prop="name" label="爆炸物名称">
          <el-input v-model="form.name" placeholder=""></el-input>
        </el-form-item>
        <el-form-item prop="description" label="简介">
          <el-input v-model="form.description" placeholder=""></el-input>
        </el-form-item>

        <el-form-item prop="rd_company" label="研发公司">
          <el-input v-model="form.rd_company" placeholder=""></el-input>
        </el-form-item>
        <el-form-item prop="charge_type" label="装药类型">
          <el-input v-model="form.charge_type" placeholder=""></el-input>
        </el-form-item>
        <el-form-item prop="bomb_length" label="长度">
          <el-input v-model="form.bomb_length" placeholder=""></el-input>
        </el-form-item>
        <el-form-item prop="weight" label="重量">
          <el-input v-model="form.weight" placeholder=""></el-input>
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
import { createBomb, editBomb } from '@/api/data-manage/datamanage'
import { useStructDataStore } from '@/store/modules/structdata-manage'
import type { Bomb } from '@/types/data-manage/datamanage'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
const router = useRouter()
const store = useStructDataStore()
const form = ref<Bomb>({
  name: '',
  description: '',
  rd_company: '',
  charge_type: '',
  bomb_length: '',
  weight: '',
  type: '',
  picture: '',
})

const formRef = ref<FormInstance>()
const rules = ref<FormRules<Bomb>>({
  name: [
    {
      required: true,
      message: '爆炸物名称不能为空',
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
          await editBomb(form.value)
          router.push({
            name: 'Bomb',
          })
        } else {
          // 添加
          await createBomb(form.value)
          router.push({
            name: 'Bomb',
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
  if (store.bomb) {
    form.value = store.bomb
  }
})
</script>
<style lang="scss" scoped></style>
