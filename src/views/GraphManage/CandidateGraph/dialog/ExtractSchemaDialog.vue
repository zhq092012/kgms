<template>
  <div class="container">
    <el-dialog title="Schema定义" v-model="dialogVisible" width="800">
      <el-form ref="formRef" :model="form" label-width="80px" :rules="rules">
        <el-descriptions border :column="1" title="基础信息">
          <template #default>
            <el-descriptions-item label="名称">
              <template #label>
                <span style="color: brown; padding-right: 3px">*</span>
                <span>名称</span>
              </template>
              <el-input v-model="form.name" placeholder="武器-国家关系"></el-input>
            </el-descriptions-item>
            <el-descriptions-item label="描述">
              <template #label>
                <span style="color: brown; padding-right: 3px">*</span>
                <span>描述</span>
              </template>
              <el-input v-model="form.description" placeholder="定义武器和国家之间的关系"></el-input>
            </el-descriptions-item>
          </template>
        </el-descriptions>
        <el-descriptions border :column="1" title="实体规则" style="padding-top: 10px">
          <template #extra>
            <el-button type="primary" icon="CirclePlus" size="small" round plain @click="addEntityRow">新增</el-button>
          </template>
          <template #default>
            <div v-for="(entity, idx) in form.entity_rules" :key="idx">
              <el-descriptions-item label="实体类型">
                <template #label>
                  <span style="color: brown; padding-right: 3px">*</span>
                  <span>实体类型</span>
                </template>
                <div style="display: flex; gap: 5px">
                  <el-input v-model="entity.entity_type" placeholder="武器"></el-input>
                  <el-tree-select
                    :props="treeProps"
                    :data="treeData"
                    filterable
                    @node-click="handleTypeTreeNodeClick($event, idx)"
                    check-strictly
                  />
                </div>
              </el-descriptions-item>
              <el-descriptions-item label="实体模式">
                <template #label>
                  <span style="color: brown; padding-right: 3px">*</span>
                  <span>实体模式</span>
                </template>
                <el-input v-model="entity.extraction_pattern" placeholder="歼-20|东风-41|航母|潜艇|爆炸物"></el-input>
              </el-descriptions-item>
              <el-descriptions-item label="实体示例">
                <template #label>
                  <span style="color: brown; padding-right: 3px">*</span>
                  <span>实体示例</span>
                </template>
                <el-input v-model="entity.example" placeholder="歼-20是一种武器"></el-input>
              </el-descriptions-item>
              <el-descriptions-item label="操作" :span="3">
                <el-button type="danger" icon="Remove" size="small" round plain @click="removeEntityRow(idx)"
                  >删除</el-button
                >
              </el-descriptions-item>
            </div>
          </template>
        </el-descriptions>

        <el-descriptions border :column="1" title="关系规则" style="padding-top: 10px">
          <template #extra>
            <el-button type="primary" icon="CirclePlus" size="small" round plain @click="addRelationRow"
              >新增</el-button
            >
          </template>
          <template #default>
            <div v-for="(relation, idx) in form.relation_rules" :key="idx">
              <el-descriptions-item label="关系类型">
                <template #label>
                  <!-- <span style="color: brown; padding-right: 3px">*</span> -->
                  <span>关系类型</span>
                </template>
                <div style="display: flex; gap: 5px">
                  <el-input v-model="relation.relation_type" placeholder="研制"></el-input>
                  <el-select v-model="relation.relation_type" placeholder="">
                    <el-option
                      v-for="item in relationOptions"
                      :key="item.value"
                      :label="item.label"
                      :value="item.value"
                    >
                    </el-option>
                  </el-select>
                </div>
              </el-descriptions-item>
              <el-descriptions-item label="主题类型">
                <template #label>
                  <!-- <span style="color: brown; padding-right: 3px">*</span> -->
                  <span>主题类型</span>
                </template>
                <el-input v-model="relation.subject_type" placeholder="武器"></el-input>
              </el-descriptions-item>
              <el-descriptions-item label="对象类型">
                <template #label>
                  <!-- <span style="color: brown; padding-right: 3px">*</span> -->
                  <span>对象类型</span>
                </template>
                <el-input v-model="relation.object_type" placeholder="国家"></el-input>
              </el-descriptions-item>
              <el-descriptions-item label="关系模式">
                <template #label>
                  <!-- <span style="color: brown; padding-right: 3px">*</span> -->
                  <span>关系模式</span>
                </template>
                <el-input v-model="relation.extraction_pattern" placeholder="{武器}由{国家}研制"></el-input>
              </el-descriptions-item>
              <el-descriptions-item label="关系示例">
                <template #label>
                  <!-- <span style="color: brown; padding-right: 3px">*</span> -->
                  <span>关系示例</span>
                </template>
                <el-input v-model="relation.example" placeholder="歼-20由中国制造"></el-input>
              </el-descriptions-item>
              <el-descriptions-item label="操作">
                <el-button type="danger" icon="Remove" size="small" round plain @click="removeRelationRow(idx)"
                  >删除</el-button
                >
              </el-descriptions-item>
            </div>
          </template>
        </el-descriptions>
        <el-descriptions border :column="1" title="属性规则" style="padding-top: 10px">
          <template #extra>
            <el-button type="primary" icon="CirclePlus" size="small" round plain @click="addPropertyRow"
              >新增</el-button
            >
          </template>
          <template #default>
            <div v-for="(property, idx) in form.property_rules" :key="idx">
              <el-descriptions-item label="属性名称">
                <template #label>
                  <!-- <span style="color: brown; padding-right: 3px">*</span> -->
                  <span>属性名称</span>
                </template>
                <div style="display: flex; gap: 5px">
                  <el-input v-model="property.property_name" placeholder="姓名"></el-input>
                  <el-select v-model="selectedAttribute" placeholder="" @change="handleChangeAttribute(idx)">
                    <el-option
                      v-for="item in attibuteOptions"
                      :key="item.value"
                      :label="item.label"
                      :value="item.value"
                    >
                    </el-option>
                  </el-select>
                </div>
              </el-descriptions-item>
              <el-descriptions-item label="属性类型">
                <template #label>
                  <!-- <span style="color: brown; padding-right: 3px">*</span> -->
                  <span>属性类型</span>
                </template>
                <el-input v-model="property.property_type" placeholder="属性"></el-input>
              </el-descriptions-item>

              <el-descriptions-item label="属性描述">
                <template #label>
                  <!-- <span style="color: brown; padding-right: 3px">*</span> -->
                  <span>属性描述</span>
                </template>
                <el-input v-model="property.description" placeholder="姓名是人的属性"></el-input>
              </el-descriptions-item>

              <el-descriptions-item label="属性示例">
                <template #label>
                  <!-- <span style="color: brown; padding-right: 3px">*</span> -->
                  <span>属性示例</span>
                </template>
                <el-input v-model="property.example" placeholder="特朗普的姓名是唐纳德·特朗普"></el-input>
              </el-descriptions-item>
              <el-descriptions-item label="操作">
                <el-button type="danger" icon="Remove" size="small" round plain @click="removePropertyRow(idx)"
                  >删除</el-button
                >
              </el-descriptions-item>
            </div>
          </template>
        </el-descriptions>
      </el-form>
      <div slot="footer" style="padding-top: 10px">
        <el-button type="info" @click="dialogVisible = false" plain round>取 消</el-button>
        <el-button type="success" @click="submit" plain round>确 定</el-button>
      </div>
    </el-dialog>
  </div>
</template>
<script setup lang="ts">
import { createNewSchema, getAllSchemaPageList, updateSchema } from '@/api/graph-manage/graphmanage'
import { getCoreAttributeById, getCoreOntologyTreeData, getCoreRelationsById } from '@/api/ontology-manage/ontology'
import type { Schemas } from '@/types/graph-manage'
import type { TreeNode } from '@/types/ontology-manage'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import { onMounted, ref, watch } from 'vue'
// 树配置
const treeProps = {
  children: 'children',
  label: 'name',
}
const treeData = ref<TreeNode[]>([])
async function loadTreeData() {
  const res = await getCoreOntologyTreeData()
  if (res) {
    const { data, result } = res
    if (result) {
      treeData.value = [data]
    }
  }
}

const handleTypeTreeNodeClick = (node: TreeNode, idx: number) => {
  console.log('点击树节点:', node)
  form.value.entity_rules[idx].entity_type = node.name ?? ''
  loadAttribute(node.id)
  loadRelations(node.id)
}

const relationOptions = ref<{ label: string; value: string }[]>([])
const loadRelations = async (id: number) => {
  const { data } = await getCoreRelationsById(id)
  relationOptions.value = data.map((s) => ({ label: s, value: s }))
}
const selectedAttribute = ref()
const attibuteOptions = ref<{ label: string; value: number }[]>([])
const allAttibutes = ref<
  {
    id: number
    classId: number
    className: string
    attributeName: string
    comment: string
    belongCandidateId: number
  }[]
>([])
const loadAttribute = async (id: number) => {
  const { data } = await getCoreAttributeById(id)
  allAttibutes.value = data
  attibuteOptions.value = data.map((s) => ({ label: s.attributeName, value: s.id }))
}
const handleChangeAttribute = (idx: number) => {
  const attibute = allAttibutes.value.find((s) => s.id === selectedAttribute.value)
  form.value.property_rules[idx].property_name = attibute?.attributeName ?? ''
  form.value.property_rules[idx].property_type = attibute?.className ?? ''
  form.value.property_rules[idx].description = attibute?.comment ?? ''
}

interface Props {
  schema: Schemas | undefined
}
const props = defineProps<Props>()
interface Emits {
  (e: 'loadPageData', page: number, page_size: number): void
}
const emit = defineEmits<Emits>()

const dialogVisible = defineModel()
watch(
  () => dialogVisible.value,
  (newVal) => {
    if (newVal && !props.schema) {
      form.value = {
        schema_id: '',
        name: '',
        description: '',
        entity_rules: [
          {
            entity_type: '',
            extraction_pattern: '',
            example: '',
          },
        ],
        relation_rules: [
          {
            relation_type: '',
            subject_type: '',
            object_type: '',
            extraction_pattern: '',
            example: '',
          },
        ],
        property_rules: [
          {
            property_name: '',
            property_type: '',
            description: '',
            example: '',
          },
        ],
      }
    }
  }
)
const rules = ref<FormRules<Schemas>>({
  name: [
    {
      required: true,
      message: '请输入Schema名称',
      trigger: 'blur',
    },
  ],
})

const formRef = ref<FormInstance>()
const form = ref<Schemas>({
  schema_id: '',
  name: '',
  description: '',
  entity_rules: [
    {
      entity_type: '',
      extraction_pattern: '',
      example: '',
    },
  ],
  relation_rules: [
    {
      relation_type: '',
      subject_type: '',
      object_type: '',
      extraction_pattern: '',
      example: '',
    },
  ],
  property_rules: [
    {
      property_name: '',
      property_type: '',
      description: '',
      example: '',
    },
  ],
})

const addEntityRow = () => {
  const new_entity = {
    entity_type: '',
    extraction_pattern: '',
    example: '',
  }
  form.value.entity_rules.push(new_entity)
}
const addRelationRow = () => {
  const new_relation = {
    relation_type: '',
    subject_type: '',
    object_type: '',
    extraction_pattern: '',
    example: '',
  }
  form.value.relation_rules.push(new_relation)
}
const addPropertyRow = () => {
  const new_property = {
    property_name: '',
    property_type: '',
    description: '',
    example: '',
  }
  form.value.property_rules.push(new_property)
}
const removeEntityRow = (index: number) => {
  if (index > 0) {
    form.value.entity_rules.splice(index, 1)
  }
}
const removeRelationRow = (index: number) => {
  if (index > 0) {
    form.value.relation_rules.splice(index, 1)
  }
}
const removePropertyRow = (index: number) => {
  if (index > 0) {
    form.value.property_rules.splice(index, 1)
  }
}

const submit = async () => {
  // 校验表单
  if (!form.value.name || form.value.name.trim() === '') {
    ElMessage.warning('Schema名称不能为空')
    return
  }
  if (!form.value.description || form.value.description.trim() === '') {
    ElMessage.warning('Schema描述不能为空')
    return
  }
  if (!form.value.entity_rules.length) {
    ElMessage.warning('实体规则不能为空')
    return
  } else {
    let entityError = false
    form.value.entity_rules.forEach((element) => {
      if (!element.entity_type || element.entity_type.trim() === '') {
        ElMessage.warning('实体类型不能为空')
        entityError = true
        return
      }
      if (!element.extraction_pattern || element.extraction_pattern.trim() === '') {
        ElMessage.warning('实体提取模式不能为空')
        entityError = true
        return
      }
      if (!element.example || element.example.trim() === '') {
        ElMessage.warning('实体示例不能为空')
        entityError = true
        return
      }
    })
    if (entityError) return
  }
  // if (!form.value.relation_rules.length) {
  //   ElMessage.warning('关系规则不能为空')
  //   return
  // } else {
  //   let relationError = false
  //   form.value.relation_rules.forEach((element) => {
  //     if (!element.relation_type || element.relation_type.trim() === '') {
  //       ElMessage.warning('关系类型不能为空')
  //       relationError = true
  //       return
  //     }
  //     if (!element.subject_type || element.subject_type.trim() === '') {
  //       ElMessage.warning('主题类型不能为空')
  //       relationError = true
  //       return
  //     }
  //     if (!element.object_type || element.object_type.trim() === '') {
  //       ElMessage.warning('对象类型不能为空')
  //       relationError = true
  //       return
  //     }
  //     if (!element.extraction_pattern || element.extraction_pattern.trim() === '') {
  //       ElMessage.warning('关系提取模式不能为空')
  //       relationError = true
  //       return
  //     }
  //     if (!element.example || element.example.trim() === '') {
  //       ElMessage.warning('关系示例不能为空')
  //       relationError = true
  //       return
  //     }
  //   })
  //   if (relationError) return
  // }
  // if (!form.value.property_rules.length) {
  //   ElMessage.warning('属性规则不能为空')
  //   return
  // } else {
  //   let propertyError = false
  //   form.value.property_rules.forEach((element) => {
  //     if (!element.property_name || element.property_name.trim() === '') {
  //       ElMessage.warning('属性名称不能为空')
  //       propertyError = true
  //       return
  //     }
  //     if (!element.property_type || element.property_type.trim() === '') {
  //       ElMessage.warning('属性类型不能为空')
  //       propertyError = true
  //       return
  //     }
  //     if (!element.description || element.description.trim() === '') {
  //       ElMessage.warning('属性描述不能为空')
  //       propertyError = true
  //       return
  //     }
  //     if (!element.example || element.example.trim() === '') {
  //       ElMessage.warning('属性示例不能为空')
  //       propertyError = true
  //       return
  //     }
  //   })
  //   if (propertyError) return
  // }
  // 新增时校验schema是否已经存在(按照名称)
  if (!props.schema) {
    const isExist = schemaTable.value.some(
      (item) => item.name === form.value.name && item.schema_id !== form.value.schema_id
    )
    if (isExist) {
      ElMessage.warning('Schema名称已存在')
      return
    }
  }
  await formRef.value?.validate(async (valid) => {
    if (valid) {
      let res
      if (form.value.schema_id) {
        const { schema_id, ...rest } = form.value
        res = await updateSchema(schema_id, rest)
      } else {
        res = await createNewSchema(form.value)
      }

      if (res) {
        ElMessage.success(`${form.value.schema_id ? '修改' : '添加'}Schema成功`)
        dialogVisible.value = false
        emit('loadPageData', 1, 10)
      }
      try {
      } catch (error) {
        ElMessage.error(error instanceof Error ? error.message : '保存模板失败')
      }
    }
  })
}
const schemaTable = ref<Schemas[]>([])
onMounted(() => {
  initFormData(props.schema)
  loadSchemaTableData(1, 100)
  loadTreeData()
})
async function loadSchemaTableData(page: number, limit: number) {
  const res = await getAllSchemaPageList(page, limit)
  if (res.items) {
    schemaTable.value = res.items
  }
}
watch(
  () => props.schema,
  (new_schema) => {
    initFormData(new_schema)
  },
  { deep: true }
)
function initFormData(schema: Schemas | undefined) {
  if (schema) {
    form.value.schema_id = schema.schema_id
    form.value.name = schema.name
    form.value.description = schema.description
    form.value.entity_rules = schema.entity_rules
    form.value.relation_rules = schema.relation_rules
    form.value.property_rules = schema.property_rules
  } else {
    form.value = {
      schema_id: '',
      name: '',
      description: '',
      entity_rules: [
        {
          entity_type: '',
          extraction_pattern: '',
          example: '',
        },
      ],
      relation_rules: [
        {
          relation_type: '',
          subject_type: '',
          object_type: '',
          extraction_pattern: '',
          example: '',
        },
      ],
      property_rules: [
        {
          property_name: '',
          property_type: '',
          description: '',
          example: '',
        },
      ],
    }
  }
}
</script>
<style lang="scss" scoped>
.container {
  :deep(.atlas-app-descriptions__label) {
    width: 200px;
  }
}
</style>
