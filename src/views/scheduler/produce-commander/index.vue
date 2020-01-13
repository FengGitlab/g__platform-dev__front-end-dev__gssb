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
          type="primary"
          icon="el-icon-circle-plus-outline"
          @click="handleCreate"
          size="medium"
        >新增</el-button>
        <el-button
          class="filter-item"
          type="danger"
          icon="el-icon-remove-outline"
          @click="handleMultiDelete"
          size="medium"
        >删除</el-button>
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
        <el-table-column type="selection" align="center" width="60"></el-table-column>
        <el-table-column label="ID" align="center" sortable="custom" prop="id" width="120">
          <template slot-scope="scope">{{ scope.row.id }}</template>
        </el-table-column>
        <el-table-column label="程序名" align="center" sortable="custom" prop="name" width="200">
          <template slot-scope="scope">{{ scope.row.name }}</template>
        </el-table-column>
        <el-table-column label="路径" align="center" sortable="custom" prop="path">
          <template slot-scope="scope">{{ scope.row.path }}</template>
        </el-table-column>
        <el-table-column
          label="超时时间/ms"
          align="center"
          sortable="custom"
          prop="overtime"
          width="200"
        >
          <template slot-scope="scope">{{ scope.row.overtime }}</template>
        </el-table-column>
        <el-table-column label="操作" align="center" width="240">
          <template slot-scope="{row}">
            <el-button type="primary" size="mini" @click="handleUpdate(row)">编辑</el-button>
            <el-button type="danger" size="mini" @click="handleDelete(row.id)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <el-dialog :visible.sync="dialogFormVisible" width="940px">
      <el-form inline ref="dataForm" :rules="rules" :model="temp" label-width="120px">
        <el-form-item label="程序名" prop="name">
          <el-input v-model="temp.name" class="form-input" />
        </el-form-item>
        <br />
        <el-form-item label="路径" prop="path">
          <el-input v-model="temp.path" class="form-input">
            <el-button slot="append" @click="handlePathSelect">
              <svg-icon icon-class="folder" />
            </el-button>
          </el-input>
        </el-form-item>
        <el-form-item label="超时时间/ms" prop="overtime">
          <el-input v-model="temp.overtime" class="form-input" />
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="dialogFormVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSave">保存</el-button>
      </div>
    </el-dialog>

    <FileSelector ref="fileSelector" />
  </div>
</template>

<script>
import { getPage, save, deleteSome } from '@/api/scheduler/produce-commander'
import { arrToStr, strToArr, copyByTemp } from '@/utils/response'
import Pagination from '@/components/Pagination'
import FileSelector from '@/components/FileSelector'

export default {
  components: {
    Pagination,
    FileSelector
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
        searchField: 'name',
        searchValue: '',
        sortField: '',
        sortType: ''
      },
      searchFields: [
        { label: '程序名', value: 'name' },
        { label: '路径', value: 'path' }
      ],
      temp: {
        id: '',
        name: '',
        overtime: 999999999,
        path: ''
      },
      dialogFormVisible: false,
      rules: {
        name: [{ required: true, message: '必须要填写', trigger: 'change' }],
        overtime: [
          { required: true, message: '必须要填写', trigger: 'change' }
        ],
        path: [{ required: true, message: '必须要填写', trigger: 'change' }]
      },
      dialogFileSelectorVisible: false,
      checkedIds: []
    }
  },
  created() {
    this.fetchData()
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
    handleFilter() {},
    handleSort(data) {
      const sortMap = {
        ascending: 'asc',
        descending: 'desc'
      }
      this.listQuery.sortField = data.prop
      this.listQuery.sortType = sortMap[data.order]
      this.fetchData()
    },
    handleSelectionChange(param) {
      this.checkedIds = param.map(item => item.id)
    },
    handlePathSelect() {
      let parentDir = '/'
      if (this.temp.path) {
        parentDir = this.temp.path.substring(
          0,
          this.temp.path.lastIndexOf('/') + 1
        )
      }
      this.$refs.fileSelector.display(parentDir, 'file').then(path => {
        this.temp.path = path
      })
    },
    resetTemp() {
      this.temp = {
        id: '',
        name: '',
        overtime: 999999999,
        path: ''
      }
    },
    handleCreate() {
      this.resetTemp()
      this.dialogFormVisible = true
      this.$nextTick(() => {
        this.$refs['dataForm'].clearValidate()
      })
    },
    handleUpdate(row) {
      this.resetTemp()
      this.temp = copyByTemp(row, this.temp)
      this.dialogFormVisible = true
      this.$nextTick(() => {
        this.$refs['dataForm'].clearValidate()
      })
    },
    handleSave() {
      this.$refs.dataForm.validate(valid => {
        if (valid) {
          save(Object.assign({}, this.temp)).then(response => {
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
    handleMultiDelete() {
      if (this.checkedIds.length > 0) {
        this.$confirm('确定删除这些指令生成器吗？', '', {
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
        this.$alert('请先选择指令生成器')
      }
    },
    handleDelete(id) {
      this.$confirm('确定删除该指令生成器吗？', '', {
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

.pagination {
  padding: 0;
  margin: 16px;
}

.form-input {
  width: 300px;
}
</style>