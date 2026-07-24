<template>
  <div class="container">
    <el-card>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item prop="name" label="火炮名称">
          <el-input v-model="form.name" placeholder=""></el-input>
        </el-form-item>
        <el-form-item prop="description" label="简介">
          <el-input v-model="form.description" placeholder=""></el-input>
        </el-form-item>
        <el-form-item prop="country" label="国家">
          <el-input v-model="form.country" placeholder=""></el-input>
        </el-form-item>
        <el-form-item prop="rd_company" label="研发公司">
          <el-input v-model="form.rd_company" placeholder=""></el-input>
        </el-form-item>
        <el-form-item prop="product_date" label="研发时间">
          <el-input v-model="form.product_date" placeholder=""></el-input>
        </el-form-item>
        <el-form-item prop="length" label="长度">
          <el-input v-model="form.length" placeholder=""></el-input>
        </el-form-item>
        <el-form-item prop="weight" label="重量">
          <el-input v-model="form.weight" placeholder=""></el-input>
        </el-form-item>
        <el-form-item prop="diameter" label="口径">
          <el-input v-model="form.diameter" placeholder=""></el-input>
        </el-form-item>
        <el-form-item prop="barrel_length" label="炮管长度">
          <el-input v-model="form.barrel_length" placeholder=""></el-input>
        </el-form-item>
        <el-form-item prop="muzzle_velocity" label="炮口初速">
          <el-input v-model="form.muzzle_velocity" placeholder=""></el-input>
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
import { createArtillery, editArtillery } from '@/api/data-manage/datamanage'
import { useStructDataStore } from '@/store/modules/structdata-manage'
import type { Artillery } from '@/types/data-manage/datamanage'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
const router = useRouter()
const store = useStructDataStore()
const form = ref<Artillery>({
  name: '',
  country: '',
  description: '',
  product_date: '',
  rd_company: '',
  length: '',
  weight: '',
  diameter: '',
  barrel_length: '',
  muzzle_velocity: '',
  scope: '',
  type: '',
  picture: '',
})

const formRef = ref<FormInstance>()
const rules = ref<FormRules<Artillery>>({
  name: [
    {
      required: true,
      message: '火炮名称不能为空',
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
          await editArtillery(form.value)
          router.push({
            name: 'Artillery',
          })
        } else {
          // 添加
          await createArtillery(form.value)
          router.push({
            name: 'Artillery',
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
  if (store.artillery) {
    form.value = store.artillery
  }
})
</script>
<style lang="scss" scoped></style>
