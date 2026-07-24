<template>
  <div class="container">
    <el-card>
      <el-text class="title" size="large" tag="b">基本信息</el-text>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px" :disabled="type === 'detail'">
        <el-form-item prop="name_cn" label="中文名">
          <el-input v-model="form.name_cn" placeholder=""></el-input>
        </el-form-item>
        <el-form-item prop="name_en" label="英文名">
          <el-input v-model="form.name_en" placeholder=""></el-input>
        </el-form-item>

        <el-form-item prop="gender" label="性别">
          <el-input v-model="form.gender" placeholder=""></el-input>
        </el-form-item>
        <el-form-item prop="address" label="地址">
          <el-input v-model="form.address" placeholder=""></el-input>
        </el-form-item>
      </el-form>
      <el-text class="title" size="large" tag="b">教育信息</el-text>

      <div v-for="edu in form.educations">
        <el-form ref="eduformRef" :model="edu" :rules="rules" label-width="100px" :disabled="type === 'detail'">
          <el-form-item prop="start_time" label="开始时间">
            <el-date-picker
              v-model="edu.start_time"
              type="date"
              placeholder="请选择日期时间"
              value-format="YYYY-MM-DD"
            />
          </el-form-item>
          <el-form-item prop="finish_time" label="结束时间">
            <el-date-picker
              v-model="edu.finish_time"
              type="date"
              placeholder="请选择日期时间"
              value-format="YYYY-MM-DD"
            />
          </el-form-item>
          <el-form-item prop="major" label="专业">
            <el-input v-model="edu.major" placeholder=""></el-input>
          </el-form-item>
          <el-form-item prop="degree" label="学位">
            <el-input v-model="edu.degree" placeholder=""></el-input>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="addedu" v-if="type !== 'detail'" plain round>添加</el-button>
            <el-button type="danger" @click="removeedu(edu.id)" v-if="type !== 'detail'" plain round>删除</el-button>
          </el-form-item>
        </el-form>
      </div>
      <el-text class="title" size="large" tag="b">履历信息</el-text>
      <div v-for="curr in form.curriculum">
        <el-form ref="currformRef" :model="curr" :rules="rules" label-width="100px" :disabled="type === 'detail'">
          <el-form-item prop="start_time" label="开始时间">
            <el-date-picker
              v-model="curr.start_time"
              type="date"
              placeholder="请选择日期时间"
              value-format="YYYY-MM-DD"
            />
          </el-form-item>
          <el-form-item prop="finish_time" label="结束时间">
            <el-date-picker
              v-model="curr.end_time"
              type="date"
              placeholder="请选择日期时间"
              value-format="YYYY-MM-DD"
            />
          </el-form-item>
          <el-form-item prop="major" label="部门">
            <el-input v-model="curr.department" placeholder=""></el-input>
          </el-form-item>
          <el-form-item prop="degree" label="职位">
            <el-input v-model="curr.title" placeholder=""></el-input>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="addcur" v-if="type !== 'detail'" plain round>添加</el-button>
            <el-button type="danger" @click="removecur(curr.id)" v-if="type !== 'detail'" plain round>删除</el-button>
          </el-form-item>
        </el-form>
      </div>
      <el-text class="title" size="large" tag="b">计划信息</el-text>
      <div v-if="planData">
        <el-form ref="planformRef" :model="planData" :rules="rules" label-width="100px" :disabled="true" inline>
          <el-form-item prop="id" label="编号">
            <el-input v-model="planData.id" placeholder=""></el-input>
          </el-form-item>
          <el-form-item prop="plan_name" label="计划名称">
            <el-input v-model="planData.plan_name" placeholder=""></el-input>
          </el-form-item>
          <el-form-item prop="start_time" label="开始时间">
            <el-input v-model="planData.start_time" placeholder=""></el-input>
          </el-form-item>
          <el-form-item prop="end_time" label="结束时间">
            <el-input v-model="planData.end_time" placeholder=""></el-input>
          </el-form-item>
          <el-form-item prop="plan_status" label="计划状态">
            <el-input v-model="planData.plan_status" placeholder=""></el-input>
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
  createPerson,
  updatePerson,
  getPersonById,
  getPersonCurriculum,
  getPersonEducation,
  getPersonPlan,
} from '@/api/data-manage/datamanage'
import { useStructDataStore } from '@/store/modules/structdata-manage'
import type { Curriculum, Education, PersonMan, PlanData } from '@/types/data-manage/datamanage'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
const router = useRouter()
const route = useRoute()
const store = useStructDataStore()
const form = ref<PersonMan>({
  name_cn: '',
  name_en: '',
  gender: '',
  address: '',
  educations: [
    {
      start_time: '',
      finish_time: '',
      major: '',
      degree: '',
    },
  ],
  curriculum: [
    {
      start_time: '',
      end_time: '',
      department: '',
      title: '',
    },
  ],
})

const formRef = ref<FormInstance>()
const rules = ref<FormRules<PersonMan>>({
  name_cn: [
    {
      required: true,
      message: '中文名不能为空',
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
          const { educations, curriculum, ...rest } = form.value
          const data = {
            person: rest,
            education: educations as Education[],
            resume: curriculum as Curriculum[],
          }
          await updatePerson(data)
          router.push({
            name: 'Person',
          })
        } else {
          // 添加
          const { educations, curriculum, ...rest } = form.value
          const data = {
            person: rest,
            education: educations as Education[],
            resume: curriculum as Curriculum[],
          }
          await createPerson(data)
          router.push({
            name: 'Person',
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
const maxEduIndex = ref(100)
const maxCurIndex = ref(100)
const addedu = () => {
  form.value.educations?.push({
    id: maxEduIndex.value++,
    start_time: '',
    finish_time: '',
    major: '',
    degree: '',
    person_id: store.person?.id,
  })
}
const removeedu = (id: number | undefined) => {
  form.value.educations = form.value.educations?.filter((s) => s.id !== id)
}
const addcur = () => {
  form.value.curriculum?.push({
    id: maxCurIndex.value++,
    start_time: '',
    end_time: '',
    department: '',
    title: '',
    person_id: store.person?.id,
  })
}
const removecur = (id: number | undefined) => {
  form.value.curriculum = form.value.curriculum?.filter((s) => s.id !== id)
}
const planData = ref<PlanData | null>(null)
const loadData = async () => {
  const person = await getPersonById(Number(form.value.id))
  const edus = await getPersonEducation(Number(form.value.id))
  const curs = await getPersonCurriculum(Number(form.value.id))
  if (person) {
    form.value = person
    if (edus) {
      form.value.educations = edus
    }
    if (curs) {
      form.value.curriculum = curs
    }
  }
  if (person.plan_id) {
    const plan = await getPersonPlan(person.plan_id)
    if (plan) {
      planData.value = plan
    }
  }
}

const type = ref('detail')
onMounted(() => {
  if (store.person) {
    form.value.id = store.person.id
  }
  type.value = String(route.params.type)
  if (type.value !== 'create') {
    loadData()
  }
})
</script>
<style lang="scss" scoped>
.container {
  .title {
    display: block;
    text-align: left;
    padding-left: 20px;
    padding: 20px;
  }
  .button-box {
    padding: 30px;
    display: flex;
    justify-content: flex-end;
  }
}
</style>
