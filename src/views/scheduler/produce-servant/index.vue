<template>
  <div class="app-container">
    <div class="fixed-header">
      <div class="filter-container">
        <el-input
          placeholder="搜索值"
          clearable
          v-model="listQuery.searchValue"
          class="input-with-select search-input"
          size="medium"
        >
          <el-select
            v-model="listQuery.searchField"
            slot="prepend"
            placeholder="搜索字段"
            class="search-select"
          >
            <el-option
              v-for="field in searchFields"
              :key="field.value"
              :label="field.label"
              :value="field.value"
            />
          </el-select>
          <el-button slot="append" icon="el-icon-search" @click="fetchData"></el-button>
        </el-input>
        <el-button
          class="filter-item"
          type="danger"
          icon="el-icon-remove-outline"
          @click="handleMultiDelete"
          size="medium"
        >删除</el-button>
        <label class="filter-label">当前生产状态：</label>
        <el-button
          title="点击以切换"
          :type="isSingleton ? 'success' : 'primary'"
          size="medium"
          @click="handleSingleton"
        >{{ isSingleton ? '单机执行' : '多机并行' }}</el-button>
      </div>

      <pagination
        class="pagination"
        v-show="listQuery.totalElements > 0"
        :total="listQuery.totalElements"
        :page.sync="listQuery.number"
        :limit.sync="listQuery.size"
        @pagination="fetchData"
      />
    </div>

    <div class="fixed-body">
      <el-table
        class="model-table"
        v-loading="listLoading"
        :data="list"
        element-loading-text="加载中"
        stripe
        highlight-current-row
        height="100%"
        @sort-change="handleSort"
        size="mini"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" align="center" sortable="custom" prop="id" width="60"></el-table-column>
        <el-table-column align="center" label="ID" width="120">
          <template slot-scope="scope">{{ scope.row.id }}</template>
        </el-table-column>
        <el-table-column label="IP" align="center" sortable="custom" prop="ip">
          <template slot-scope="scope">{{ scope.row.ip }}</template>
        </el-table-column>
        <el-table-column label="备注" align="center" sortable="custom" prop="comment">
          <template slot-scope="scope">{{ scope.row.comment }}</template>
        </el-table-column>
        <el-table-column label="启用状态" align="center" width="120">
          <template slot-scope="scope">
            <el-button
              title="点击以切换"
              :type="!scope.row.disabled ? 'success' : 'danger'"
              size="mini"
              @click="handleDisable(scope.row.id, !scope.row.disabled)"
            >{{ !scope.row.disabled ? '已启用' : '已禁用' }}</el-button>
          </template>
        </el-table-column>
        <el-table-column
          label="操作"
          align="center"
          width="240"
          class-name="small-padding fixed-width"
        >
          <template slot-scope="{row}">
            <el-button type="primary" size="mini" @click="handleUpdate(row)">编辑</el-button>
            <el-button type="danger" size="mini" @click="handleDelete(row.id)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <el-dialog :visible.sync="dialogFormVisible" width="500px">
      <el-form inline ref="dataForm" :rules="rules" :model="temp" label-width="120px">
        <el-form-item label="备注" prop="comment">
          <el-input v-model="temp.comment" class="form-input" />
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="dialogFormVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSave">保存</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import {
  getPage,
  changeComment,
  disableOne,
  deleteSome
} from '@/api/scheduler/produce-servant'
import { getIsSingleton, setIsSingleton } from '@/api/scheduler/produce-config'
import { arrToStr, strToArr, copyByTemp } from '@/utils/response'
import Pagination from '@/components/Pagination'

export default {
  components: {
    Pagination
  },
  data() {
    return {
      list: null,
      listLoading: true,
      tableKey: 0,
      listQuery: {
        number: 1,
        size: 20,
        totalElements: 0,
        searchField: 'ip',
        searchValue: '',
        sortField: '',
        sortType: ''
      },
      searchFields: [
        { label: 'IP', value: 'ip' },
        { label: '备注', value: 'comment' }
      ],
      temp: { id: '', comment: '' },
      dialogFormVisible: false,
      rules: {
        comment: [{ required: true, message: '必须要填写', trigger: 'change' }]
      },
      checkedIds: [],
      isSingleton: ''
    }
  },
  created() {
    this.fetchData()
    this.fetchIsSingleton()
  },
  methods: {
    fetchData() {
      this.listLoading = true
      getPage(
        Object.assign({}, this.listQuery, {
          number: this.listQuery.number - 1
        })
      ).then(response => {
        this.list = response.data.content
        this.listQuery.totalElements = response.data.totalElements
        this.listLoading = false
      })
    },
    fetchIsSingleton() {
      getIsSingleton().then(response => {
        this.isSingleton = response.data
      })
    },
    handleSingleton() {
      let isSingleton = this.isSingleton
      this.$confirm(
        isSingleton
          ? '确定切换至多机并行模式吗？将会暂停所有任务！'
          : '确定切换至单机执行模式吗？将会暂停所有任务！',
        '',
        {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }
      ).then(() => {
        setIsSingleton(!isSingleton).then(response => {
          this.fetchData()
          this.$message({
            type: 'success',
            message: isSingleton
              ? '已切换至多机并行模式'
              : '已切换至单机执行模式'
          })
          this.fetchIsSingleton()
        })
      })
    },
    handleCreate() {},
    handleFilter() {},
    handleSort(param) {
      const sortMap = {
        ascending: 'asc',
        descending: 'desc'
      }
      this.listQuery.sortField = param.prop
      this.listQuery.sortType = sortMap[param.order]
      this.fetchData()
    },
    resetTemp() {
      this.temp = { id: '', comment: '' }
    },
    handleUpdate(row) {
      this.resetTemp()
      this.temp = Object.assign({}, row)
      this.dialogFormVisible = true
      this.$nextTick(() => {
        this.$refs['dataForm'].clearValidate()
      })
    },
    handleSave() {
      this.$refs.dataForm.validate(valid => {
        if (valid) {
          let id = this.temp.id
          let comment = this.temp.comment
          changeComment(id, comment).then(response => {
            this.dialogFormVisible = false
            this.fetchData()
            this.$message({
              type: 'success',
              message: '已保存'
            })
          })
        }
      })
    },
    handleDisable(id, disabled) {
      this.$confirm(
        disabled ? '确定禁用该机器吗？' : '确定启用该机器吗？',
        '',
        {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }
      ).then(() => {
        disableOne(id, disabled).then(response => {
          this.fetchData()
          this.$message({
            type: 'success',
            message: disabled ? '已禁用' : '已启用'
          })
        })
      })
    },
    handleSelectionChange(param) {
      this.checkedIds = param.map(item => item.id)
    },
    handleMultiDelete() {
      if (this.checkedIds.length > 0) {
        this.$confirm('确定删除这些机器吗？', '', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          deleteSome(arrToStr(this.checkedIds)).then(response => {
            this.fetchData()
            this.$message({
              type: 'success',
              message: '已删除'
            })
          })
        })
      } else {
        this.$alert('请先选择机器')
      }
    },
    handleDelete(id) {
      this.$confirm('确定删除该机器吗？', '', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        deleteSome(id).then(response => {
          this.fetchData()
          this.$message({
            type: 'success',
            message: '已删除'
          })
        })
      })
    }
  }
}
</script>

<style scoped>
.fixed-header {
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  white-space: nowrap;
  overflow: auto;
  margin: 16px 16px 0 16px;
}

.fixed-body {
  position: absolute;
  left: 0;
  right: 0;
  top: 116px;
  bottom: 0;
  margin: 0 16px 16px 16px;
  border-top: 1px solid #ebeef5;
  border-left: 1px solid #ebeef5;
  border-right: 1px solid #ebeef5;
}

.filter-container {
  margin-bottom: 16px;
}

.search-input {
  width: 600px;
  margin-right: 20px;
}

.search-select {
  width: 200px;
}

.filter-label {
  margin-left: 40px;
  font-weight: normal;
}

.pagination {
  padding: 0;
  margin: 16px;
}

.form-input {
  width: 300px;
}
</style>