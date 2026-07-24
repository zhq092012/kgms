<template>
  <div class="container">
    <el-card>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-form-item prop="name" label="舰船名称">
          <el-input v-model="form.name" placeholder=""></el-input>
        </el-form-item>
        <el-form-item prop="description" label="简介">
          <el-input v-model="form.description" placeholder=""></el-input>
        </el-form-item>
        <el-form-item prop="manufacturer" label="制造商">
          <el-input v-model="form.manufacturer" placeholder=""></el-input>
        </el-form-item>
        <el-form-item prop="product_date" label="生产时间">
          <el-input v-model="form.product_date" placeholder=""></el-input>
        </el-form-item>
        <el-form-item prop="launch_time" label="下水时间">
          <el-input v-model="form.launch_time" placeholder=""></el-input>
        </el-form-item>
        <el-form-item prop="service_time" label="服役时间">
          <el-input v-model="form.service_time" placeholder=""></el-input>
        </el-form-item>
        <el-form-item prop="status" label="状态">
          <el-input v-model="form.status" placeholder=""></el-input>
        </el-form-item>
        <el-form-item prop="subtype" label="次型">
          <el-input v-model="form.subtype" placeholder=""></el-input>
        </el-form-item>
        <el-form-item prop="length" label="长度">
          <el-input v-model="form.length" placeholder=""></el-input>
        </el-form-item>
        <el-form-item prop="width" label="宽度">
          <el-input v-model="form.width" placeholder=""></el-input>
        </el-form-item>
        <el-form-item prop="crew_num" label="载员">
          <el-input v-model="form.crew_num" placeholder=""></el-input>
        </el-form-item>
        <el-form-item prop="full_load_displacement" label="满载排水量">
          <el-input v-model="form.full_load_displacement" placeholder=""></el-input>
        </el-form-item>
        <el-form-item prop="speed" label="速度">
          <el-input v-model="form.speed" placeholder=""></el-input>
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
import { createVessel, editVessel } from '@/api/data-manage/datamanage'
import { useStructDataStore } from '@/store/modules/structdata-manage'
import type { Vessel } from '@/types/data-manage/datamanage'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
const router = useRouter()
const store = useStructDataStore()
const form = ref<Vessel>({
  name: '',
  description: '',
  manufacturer: '',
  launch_time: '',
  service_time: '',
  status: '',
  subtype: '',
  length: '',
  width: '',
  crew_num: '',
  full_load_displacement: '',
  speed: '',
  type: '',
  picture: '',
  product_date: '',
})

const formRef = ref<FormInstance>()
const rules = ref<FormRules<Vessel>>({
  name: [
    {
      required: true,
      message: '舰船名称不能为空',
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
          await editVessel(form.value)
          router.push({
            name: 'Vessel',
          })
        } else {
          // 添加
          await createVessel(form.value)
          router.push({
            name: 'Vessel',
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
  if (store.vessel) {
    form.value = store.vessel
  }
})
</script>
<style lang="scss" scoped></style>
