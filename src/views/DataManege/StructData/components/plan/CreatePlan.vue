<template>
  <div class="container">
    <el-card>
      <el-text class="title" size="large" tag="b">作战计划</el-text>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px" :disabled="type === 'detail'">
        <el-form-item prop="plan_name" label="计划名称">
          <el-input v-model="form.plan_name" placeholder=""></el-input>
        </el-form-item>
        <el-form-item prop="start_time" label="开始时间">
          <el-date-picker
            v-model="form.start_time"
            type="date"
            placeholder="请选择日期时间"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>
        <el-form-item prop="end_time" label="结束时间">
          <el-date-picker v-model="form.end_time" type="date" placeholder="请选择日期时间" value-format="YYYY-MM-DD" />
        </el-form-item>
        <el-form-item prop="plan_status" label="状态">
          <el-input v-model="form.plan_status" placeholder=""></el-input>
        </el-form-item>
        <el-form-item prop="person_id" label="指挥官">
          <el-select v-model="person_id" placeholder="">
            <el-option v-for="item in persons" :key="item.id" :label="item.name_cn" :value="item.id"> </el-option>
          </el-select>
        </el-form-item>
      </el-form>
      <el-text class="title" size="large" tag="b">作战任务</el-text>
      <div v-for="task in tasks">
        <el-form ref="taskformRef" :model="task" :rules="rules" label-width="100px" :disabled="type === 'detail'">
          <el-form-item prop="task_name" label="任务名称：">
            <el-input v-model="task.task_name" placeholder=""></el-input>
          </el-form-item>
          <el-form-item prop="task_status" label="任务状态：">
            <el-input v-model="task.task_status" placeholder=""></el-input>
          </el-form-item>
          <el-form-item prop="start_time" label="开始时间：">
            <el-date-picker
              v-model="task.start_time"
              type="date"
              placeholder="请选择日期时间"
              value-format="YYYY-MM-DD"
            />
          </el-form-item>
          <el-form-item prop="end_time" label="结束时间：">
            <el-date-picker
              v-model="task.end_time"
              type="date"
              placeholder="请选择日期时间"
              value-format="YYYY-MM-DD"
            />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="addTask" v-if="type !== 'detail'" plain round>添加</el-button>
            <el-button type="danger" @click="removeTask(task.id)" v-if="type !== 'detail'" plain round>删除</el-button>
          </el-form-item>
        </el-form>
      </div>

      <div class="button-box">
        <el-button type="primary" @click="submit" plain round>提交</el-button>
        <el-button type="primary" @click="reset" plain round>重置</el-button>
      </div>
    </el-card>
  </div>
</template>
<script setup lang="ts">
import {
  updatePlan,
  createPlan,
  getAllPersonNoPage,
  getTaskListByPlanId,
  getPersonByPlanId,
} from '@/api/data-manage/datamanage'
import { useStructDataStore } from '@/store/modules/structdata-manage'
import type { PersonMan, PlanData, TaskData } from 'datamanage'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
const router = useRouter()
const route = useRoute()
const store = useStructDataStore()
const form = ref<PlanData>({
  end_time: '',
  plan_name: '',
  plan_status: '',
  start_time: '',
})
const tasks = ref<TaskData[]>([
  {
    task_name: '',
    task_status: '',
    start_time: '',
    end_time: '',
  },
])
const person_id = ref<number>()
const persons = ref<PersonMan[]>([])

const formRef = ref<FormInstance>()
const rules = ref<FormRules<PlanData>>({
  plan_name: [
    {
      required: true,
      message: '计划名称不能为空',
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

          const data = {
            person_id: person_id.value,
            plan: form.value,
            task: tasks.value,
          }
          await updatePlan(data)
          router.push({
            name: 'PlanAndTask',
          })
        } else {
          // 添加
          const data = {
            person_id: person_id.value,
            plan: form.value,
            task: tasks.value,
          }
          await createPlan(data)
          router.push({
            name: 'PlanAndTask',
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
const maxTaskIndex = ref(100)
const addTask = () => {
  tasks.value.push({
    id: maxTaskIndex.value++,
    task_name: '',
    task_status: '',
    start_time: '',
    end_time: '',
  })
}
const removeTask = (id: number | undefined) => {
  tasks.value = tasks.value?.filter((s) => s.id !== id)
}

const loadData = async () => {
  const res = await getAllPersonNoPage()
  persons.value = res
  if (type.value !== 'create') {
    const restasks = await getTaskListByPlanId(Number(store.plan?.id))
    if (restasks) {
      tasks.value = restasks
    }

    const resperson = await getPersonByPlanId(Number(store.plan?.id))
    person_id.value = resperson[0].id
  }
}

const type = ref('detail')
onMounted(() => {
  if (store.plan) {
    form.value = store.plan
  }
  type.value = String(route.params.type)
  loadData()
})
</script>
