<template>
  <div class="container">
    <el-card>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item prop="aircraft_name" label="飞机名称">
          <el-input v-model="form.aircraft_name" placeholder=""></el-input>
        </el-form-item>
        <el-form-item prop="description" label="简介">
          <el-input v-model="form.description" placeholder=""></el-input>
        </el-form-item>
        <el-form-item prop="fist_flight" label="首飞时间">
          <el-input v-model="form.fist_flight" placeholder=""></el-input>
        </el-form-item>
        <el-form-item prop="rd_company" label="研发公司">
          <el-input v-model="form.rd_company" placeholder=""></el-input>
        </el-form-item>
        <el-form-item prop="engines_num" label="引擎数量">
          <el-input v-model="form.engines_num" placeholder=""></el-input>
        </el-form-item>
        <el-form-item prop="crew_num" label="载员">
          <el-input v-model="form.crew_num" placeholder=""></el-input>
        </el-form-item>
        <el-form-item prop="length" label="长度">
          <el-input v-model="form.length" placeholder=""></el-input>
        </el-form-item>
        <el-form-item prop="winspan" label="翼展">
          <el-input v-model="form.winspan" placeholder=""></el-input>
        </el-form-item>
        <el-form-item prop="height" label="高度">
          <el-input v-model="form.height" placeholder=""></el-input>
        </el-form-item>
        <el-form-item prop="engine" label="引擎">
          <el-input v-model="form.engine" placeholder=""></el-input>
        </el-form-item>
        <el-form-item prop="max_speed" label="最快速度">
          <el-input v-model="form.max_speed" placeholder=""></el-input>
        </el-form-item>
        <el-form-item prop="empty_wgt" label="空重">
          <el-input v-model="form.empty_wgt" placeholder=""></el-input>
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
import { createAirPlane, editAirPlane } from '@/api/data-manage/datamanage'
import { useStructDataStore } from '@/store/modules/structdata-manage'
import type { AriPlane } from '@/types/data-manage/datamanage'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
const router = useRouter()
const store = useStructDataStore()
const form = ref<AriPlane>({
  aircraft_name: '',
  crew_num: '',
  description: '',
  empty_wgt: '',
  engine: '',
  engines_num: '',
  fist_flight: '',
  height: '',
  length: '',
  max_speed: '',
  picture: '',
  rd_company: '',
  type: '',
  winspan: '',
})

const formRef = ref<FormInstance>()
const rules = ref<FormRules<AriPlane>>({
  aircraft_name: [
    {
      required: true,
      message: '飞机名称不能为空',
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
          await editAirPlane(form.value)
          router.push({
            name: 'Aircraft',
          })
        } else {
          // 添加
          await createAirPlane(form.value)
          router.push({
            name: 'Aircraft',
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
  if (store.airPlane) {
    form.value = store.airPlane
  }
})
</script>
<style lang="scss" scoped></style>
