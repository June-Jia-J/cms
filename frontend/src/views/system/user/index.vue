<script setup lang="ts">
import { ref, onMounted, computed } from 'vue' // Add computed
import { getUsers, createUser, updateUser, deleteUser } from '@/api/user'
import { getRoles } from '@/api/role'
import { Plus, Edit, Delete } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useAppStore } from '@/stores/app'

const appStore = useAppStore()
const dialogWidth = computed(() => appStore.device === 'mobile' ? '90%' : '500px')

const loading = ref(false)
const tableData = ref<any[]>([])
const roles = ref<any[]>([])
const dialogVisible = ref(false)
const formRef = ref()
const isEdit = ref(false)

const formData = ref({
  id: 0,
  username: '',
  password: '',
  role_id: null,
  is_active: true
})

const rules = {
  username: [{ required: true, message: '请输入', trigger: 'blur' }],
  password: [{ required: true, message: '请输入', trigger: 'blur' }],
  role_id: [{ required: true, message: '请选择角色', trigger: 'change' }]
}

const fetchData = async () => {
  loading.value = true
  try {
    const res: any = await getUsers()
    tableData.value = res
  } finally {
    loading.value = false
  }
}

const fetchRoles = async () => {
  const res: any = await getRoles()
  roles.value = res
}

const handleCreate = () => {
  isEdit.value = false
  formData.value = {
    id: 0,
    username: '',
    password: '',
    role_id: null,
    is_active: true
  }
  dialogVisible.value = true
}

const handleEdit = (row: any) => {
  isEdit.value = true
  formData.value = {
    id: row.id,
    username: row.username,
    password: '', // Leave empty to keep unchanged if handled by backend
    role_id: row.role_id,
    is_active: row.is_active
  }
  dialogVisible.value = true
}

const submitForm = async () => {
  if (!formRef.value) return
  await formRef.value.validate(async (valid: boolean) => {
    if (valid) {
      if (isEdit.value) {
         await updateUser(formData.value.id, formData.value)
         ElMessage.success('更新成功')
      } else {
         await createUser(formData.value)
         ElMessage.success('创建成功')
      }
      dialogVisible.value = false
      fetchData()
    }
  })
}

const handleDelete = (row: any) => {
  ElMessageBox.confirm(
    '确认删除该用户吗?',
    '警告',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    }
  ).then(async () => {
    await deleteUser(row.id)
    ElMessage.success('已删除')
    fetchData()
  })
}

onMounted(() => {
  fetchData()
  fetchRoles()
})
</script>

<template>
  <div class="app-container">
    <div class="filter-container">
      <el-button type="primary" :icon="Plus" @click="handleCreate">
        新增用户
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
        <el-table-column prop="username" label="用户名" />
        <el-table-column label="角色">
           <template #default="scope">
              {{ scope.row.role?.name }}
           </template>
        </el-table-column>
        <el-table-column prop="is_active" label="状态">
          <template #default="scope">
            <el-tag :type="scope.row.is_active ? 'success' : 'danger'">
              {{ scope.row.is_active ? '启用' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="created_at" label="创建时间" />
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

    <!-- Create Dialog -->
    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑用户' : '新增用户'"
      :width="dialogWidth"
    >
      <el-form
        ref="formRef"
        :model="formData"
        :rules="rules"
        label-width="100px"
      >
        <el-form-item label="用户名" prop="username">
          <el-input v-model="formData.username" :disabled="isEdit" />
        </el-form-item>
        <el-form-item label="密码" prop="password">
          <el-input v-model="formData.password" show-password placeholder="请输入密码" />
        </el-form-item>
        <el-form-item label="角色" prop="role_id">
           <el-select v-model="formData.role_id" placeholder="请选择角色" style="width: 100%">
              <el-option
                 v-for="item in roles"
                 :key="item.id"
                 :label="item.name"
                 :value="item.id"
              />
           </el-select>
        </el-form-item>
        <el-form-item label="启用状态">
          <el-switch v-model="formData.is_active" />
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
