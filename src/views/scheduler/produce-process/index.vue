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
        <el-table-column label="流程名" align="center" sortable="custom" prop="name">
          <template slot-scope="scope">{{ scope.row.name }}</template>
        </el-table-column>
        <el-table-column label="指令生成器数" align="center" width="120">
          <template slot-scope="scope">{{ scope.row.produceCommanders ? scope.row.produceCommanders.length : 0 }}</template>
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
        <el-form-item label="流程名" prop="name">
          <el-input v-model="temp.name" class="form-input" />
        </el-form-item>
        <br />
        <el-form-item label="指令生成器" prop="commanderIds">
          <SortableSelector :source="options.produceCommanderOptions" v-model="temp.commanders" />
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
  getOptions,
  save,
  deleteSome
} from '@/api/scheduler/produce-process'
import { arrToStr, strToArr, copyByTemp } from '@/utils/response'
import Pagination from '@/components/Pagination'
import SortableSelector from '@/components/SortableSelector'

export default {
  components: {
    Pagination,
    SortableSelector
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
      searchFields: [{ label: '流程名', value: 'name' }],
      temp: {
        id: '',
        name: '',
        commanderIds: [],
        commanders: []
      },
      dialogFormVisible: false,
      rules: {
        name: [{ required: true, message: '必须要填写', trigger: 'change' }]
      },
      options: '',
      checkedIds: []
    }
  },
  created() {
    this.fetchData()
    this.fetchOptions()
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
    fetchOptions() {
      getOptions().then(response => {
        this.options = response.data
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
    resetTemp() {
      this.temp = {
        id: '',
        name: '',
        commanders: []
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
      this.temp = copyByTemp(row, this.temp, {
        commanders: row.produceCommanders.map(item => ({
          label: item.name,
          value: item.id
        }))
      })
      this.dialogFormVisible = true
      this.$nextTick(() => {
        this.$refs['dataForm'].clearValidate()
      })
    },
    handleSave() {
      this.$refs.dataForm.validate(valid => {
        if (valid) {
          save(
            Object.assign({}, this.temp, {
              commanders: undefined,
              commanderIds: arrToStr(
                this.temp.commanders.map(item => item.value)
              )
            })
          ).then(response => {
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
        this.$confirm('确定删除这些生产流程吗？', '', {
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
        this.$alert('请先选择生产流程')
      }
    },
    handleDelete(id) {
      this.$confirm('确定删除该生产流程吗？', '', {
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