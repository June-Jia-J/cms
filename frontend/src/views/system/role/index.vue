<script setup lang="ts">
import { ref, onMounted, nextTick, computed } from 'vue'
import { getRoles, createRole, updateRole, deleteRole } from '@/api/role'
import { getMenus } from '@/api/menu'
import { Plus, Edit, Delete } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox, ElTree } from 'element-plus'
import { useAppStore } from '@/stores/app'

const appStore = useAppStore()
const dialogWidth = computed(() => appStore.device === 'mobile' ? '90%' : '600px')

interface Role {
  id: number
  name: string
  description: string
  created_at: string
  menus: any[]
}

const loading = ref(false)
const tableData = ref<Role[]>([])
const dialogVisible = ref(false)
const formRef = ref()
const isEdit = ref(false)
const menuTree = ref<any[]>([])
const menuTreeRef = ref<InstanceType<typeof ElTree>>()

const formData = ref({
  id: 0,
  name: '',
  description: '',
  menu_ids: [] as number[]
})

const rules = {
  name: [{ required: true, message: '请输入角色名称', trigger: 'blur' }]
}

const fetchData = async () => {
  loading.value = true
  try {
    const res: any = await getRoles()
    tableData.value = res
  } finally {
    loading.value = false
  }
}

const fetchMenus = async () => {
   const res: any = await getMenus()
   menuTree.value = buildTree(res)
}

const buildTree = (items: any[], parentId: number | null = null): any[] => {
  return items
    .filter(item => item.parent_id === parentId)
    .map(item => ({
      ...item,
      label: item.name,
      children: buildTree(items, item.id)
    }))
    .map(item => {
        if (item.children.length === 0) delete item.children;
        return item;
    })
    .sort((a, b) => a.sort_order - b.sort_order)
}

const handleCreate = () => {
  isEdit.value = false
  formData.value = {
    id: 0,
    name: '',
    description: '',
    menu_ids: []
  }
  dialogVisible.value = true
  nextTick(() => {
    menuTreeRef.value?.setCheckedKeys([], false)
  })
}

const handleEdit = (row: Role) => {
  isEdit.value = true
  // Extract menu IDs from role.menus relation
  const checkedKeys = row.menus ? row.menus.map(m => m.id) : []
  formData.value = { 
      id: row.id,
      name: row.name,
      description: row.description,
      menu_ids: checkedKeys
  }
  dialogVisible.value = true
  nextTick(() => {
    menuTreeRef.value?.setCheckedKeys(checkedKeys, false)
  })
}

const submitForm = async () => {
  if (!formRef.value) return
  await formRef.value.validate(async (valid: boolean) => {
    if (valid) {
      // Get selected keys from tree
      const selectedKeys = menuTreeRef.value?.getCheckedKeys(false) as number[] || []
      const halfCheckedKeys = menuTreeRef.value?.getHalfCheckedKeys() as number[] || []
      // Should we include half-checked (parent nodes)? Usually backend needs them if using simple logic, 
      // but commonly only leaf nodes or logic verifying parents. 
      // Let's include both to be safe or just checked. 
      // Standard practice: if backend doesn't cascadedly select children, we need all.
      // If `check-strictly` is false (default), parents are auto-checked. 
      // We will pass `[...selectedKeys, ...halfCheckedKeys]` to ensure parents are accessible.
      formData.value.menu_ids = [...selectedKeys, ...halfCheckedKeys]

      if (isEdit.value) {
        await updateRole(formData.value.id, formData.value)
        ElMessage.success('更新成功')
      } else {
        const { id, ...data } = formData.value
        await createRole(data)
        ElMessage.success('创建成功')
      }
      dialogVisible.value = false
      fetchData()
    }
  })
}

const handleDelete = (row: Role) => {
  ElMessageBox.confirm(
    '确认删除该角色吗?',
    '警告',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    }
  ).then(async () => {
    await deleteRole(row.id)
    ElMessage.success('已删除')
    fetchData()
  })
}

onMounted(() => {
  fetchData()
  fetchMenus()
})
</script>

<template>
  <div class="app-container">
    <div class="filter-container">
      <el-button type="primary" :icon="Plus" @click="handleCreate">
        新增角色
      </el-button>
    </div>

    <el-card class="box-card">
      <el-table
        v-loading="loading"
        :data="tableData"
        style="width: 100%"
        stripe
      >
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="name" label="角色名称" />
        <el-table-column prop="description" label="描述" />
        <el-table-column label="操作" width="180">
          <template #default="scope">
            <el-button 
              size="small" 
              type="primary" 
              link 
              :icon="Edit" 
              @click="handleEdit(scope.row)"
            >
              编辑
            </el-button>
            <el-button 
              size="small" 
              type="danger" 
              link 
              :icon="Delete" 
              @click="handleDelete(scope.row)"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑角色' : '新增角色'"
      :width="dialogWidth"
    >
      <el-form
        ref="formRef"
        :model="formData"
        :rules="rules"
        label-width="100px"
      >
        <el-form-item label="角色名称" prop="name">
          <el-input v-model="formData.name" />
        </el-form-item>
        <el-form-item label="描述" prop="description">
          <el-input v-model="formData.description" type="textarea" />
        </el-form-item>
        <el-form-item label="菜单权限">
             <el-tree
                ref="menuTreeRef"
                :data="menuTree"
                show-checkbox
                node-key="id"
                :props="{ label: 'label', children: 'children' }"
             />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submitForm">
            确定
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.app-container {
  padding: 20px;
}
@media (max-width: 768px) {
  .app-container {
    padding: 10px;
  }
}
.filter-container {
  margin-bottom: 20px;
}
</style>
