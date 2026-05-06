<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { getMenus, createMenu, updateMenu, deleteMenu } from '@/api/menu'
import { Plus, Edit, Delete } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useAppStore } from '@/stores/app'

const appStore = useAppStore()
const dialogWidth = computed(() => appStore.device === 'mobile' ? '90%' : '500px')

interface Menu {
  id: number
  name: string
  path: string
  component: string
  icon: string
  sort_order: number
  parent_id: number | null
  children?: Menu[]
}

const loading = ref(false)
const tableData = ref<Menu[]>([])
const dialogVisible = ref(false)
const formRef = ref()
const isEdit = ref(false)

const formData = ref({
  id: 0,
  name: '',
  path: '',
  component: '',
  icon: '',
  sort_order: 0,
  parent_id: null as number | null
})

const rules = {
  name: [{ required: true, message: '请输入菜单名称', trigger: 'blur' }],
  path: [{ required: true, message: '请输入路由路径', trigger: 'blur' }]
}

const fetchData = async () => {
  loading.value = true
  try {
    const res: any = await getMenus()
    // Backend returns flat list, we need to build tree
    tableData.value = buildTree(res)
  } finally {
    loading.value = false
  }
}

const buildTree = (items: any[], parentId: number | null = null): Menu[] => {
  return items
    .filter(item => item.parent_id === parentId)
    .map(item => ({
      ...item,
      children: buildTree(items, item.id)
    }))
    .map(item => {
        if (item.children.length === 0) delete item.children;
        return item;
    })
    .sort((a, b) => a.sort_order - b.sort_order)
}

const menuOptions = computed(() => {
  // Flat list for TreeSelect, but we need to fetch it or re-flatten tableData?
  // Simplest is to just use tableData as it is already tree structure which TreeSelect supports
  return [{ id: null, name: '顶级菜单', children: tableData.value }]
})

const handleCreate = () => {
  isEdit.value = false
  formData.value = {
    id: 0,
    name: '',
    path: '',
    component: '',
    icon: '',
    sort_order: 0,
    parent_id: null
  }
  dialogVisible.value = true
}

const handleEdit = (row: Menu) => {
  isEdit.value = true
  formData.value = { ...row }
  dialogVisible.value = true
}

const submitForm = async () => {
  if (!formRef.value) return
  await formRef.value.validate(async (valid: boolean) => {
    if (valid) {
      if (isEdit.value) {
        await updateMenu(formData.value.id, formData.value)
        ElMessage.success('更新成功')
      } else {
        const { id, ...data } = formData.value
        await createMenu(data)
        ElMessage.success('创建成功')
      }
      dialogVisible.value = false
      fetchData()
    }
  })
}

const handleDelete = (row: Menu) => {
  ElMessageBox.confirm(
    '确认删除该菜单吗?',
    '警告',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    }
  ).then(async () => {
    await deleteMenu(row.id)
    ElMessage.success('已删除')
    fetchData()
  })
}

onMounted(() => {
  fetchData()
})
</script>

<template>
  <div class="app-container">
    <div class="filter-container">
      <el-button type="primary" :icon="Plus" @click="handleCreate">
        新增菜单
      </el-button>
    </div>

    <el-card class="box-card">
      <el-table
        v-loading="loading"
        :data="tableData"
        style="width: 100%"
        row-key="id"
        border
        default-expand-all
      >
        <el-table-column prop="name" label="菜单名称" />
        <el-table-column prop="icon" label="图标" width="100" />
        <el-table-column prop="sort_order" label="排序" width="80" />
        <el-table-column prop="path" label="路由路径" />
        <el-table-column prop="component" label="组件路径" />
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
      :title="isEdit ? '编辑菜单' : '新增菜单'"
      :width="dialogWidth"
    >
      <el-form
        ref="formRef"
        :model="formData"
        :rules="rules"
        label-width="100px"
      >
        <el-form-item label="上级菜单">
          <el-tree-select
            v-model="formData.parent_id"
            :data="menuOptions"
            :props="{ label: 'name', value: 'id', children: 'children' }"
            check-strictly
            placeholder="请选择上级菜单"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="菜单名称" prop="name">
          <el-input v-model="formData.name" />
        </el-form-item>
        <el-form-item label="图标" prop="icon">
          <el-input v-model="formData.icon" />
        </el-form-item>
        <el-form-item label="路由路径" prop="path">
          <el-input v-model="formData.path" />
        </el-form-item>
        <el-form-item label="组件路径" prop="component">
          <el-input v-model="formData.component" />
        </el-form-item>
        <el-form-item label="排序" prop="sort_order">
          <el-input-number v-model="formData.sort_order" :min="0" />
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
