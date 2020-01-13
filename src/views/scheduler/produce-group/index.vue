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
        <el-table-column label="分组名" align="center" sortable="custom" prop="name">
          <template slot-scope="scope">{{ scope.row.name }}</template>
        </el-table-column>
        <el-table-column label="文件目录" align="center" sortable="custom" prop="dataDirPath">
          <template slot-scope="scope">{{ scope.row.dataDirPath }}</template>
        </el-table-column>
        <el-table-column label="输出目录" align="center" sortable="custom" prop="outputDirPath">
          <template slot-scope="scope">{{ scope.row.outputDirPath }}</template>
        </el-table-column>
        <el-table-column label="流程" align="center">
          <template
            slot-scope="scope"
          >{{ scope.row.produceProcess ? scope.row.produceProcess.name : '-' }}</template>
        </el-table-column>
        <el-table-column label="下属机器数" align="center" width="120">
          <template
            slot-scope="scope"
          >{{ scope.row.produceServants? scope.row.produceServants.length : 0 }}</template>
        </el-table-column>
        <el-table-column label="排序号" align="center" width="120" sortable="custom" prop="sort">
          <template slot-scope="scope">{{ scope.row.sort }}</template>
        </el-table-column>
        <el-table-column label="自动生产" align="center" width="120">
          <template slot-scope="scope">
            <el-button
              title="点击以切换"
              :type="scope.row.isAutoProduce ? 'success' : 'danger'"
              size="mini"
              @click="handleAutoProduce(scope.row.id, !scope.row.isAutoProduce)"
            >{{ scope.row.isAutoProduce ? '已开启' : '已关闭' }}</el-button>
          </template>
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
        <el-form-item label="分组名" prop="name">
          <el-input v-model="temp.name" class="form-input" />
        </el-form-item>
        <el-form-item label="流程" prop="processId">
          <el-select v-model="temp.processId" filterable placeholder="键入以搜索" class="form-input">
            <el-option
              v-for="item in options.produceProcessOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            ></el-option>
          </el-select>
        </el-form-item>
        <br />
        <el-form-item label="文件目录" prop="dataDirPath">
          <el-input v-model="temp.dataDirPath" class="form-input">
            <el-button slot="append" @click="handleDataDirPathFileSelect">
              <svg-icon icon-class="folder" />
            </el-button>
          </el-input>
        </el-form-item>
        <el-form-item label="扫描正则" prop="scanDirRegex">
          <el-input v-model="temp.scanDirRegex" class="form-input" />
        </el-form-item>
        <br />
        <el-form-item label="输出目录" prop="outputDirPath">
          <el-input v-model="temp.outputDirPath" class="form-input">
            <el-button slot="append" @click="handleOutputDirPathFileSelect">
              <svg-icon icon-class="folder" />
            </el-button>
          </el-input>
        </el-form-item>
        <el-form-item label="包含文件正则" prop="containsRegex">
          <el-input v-model="temp.containsRegex" class="form-input" />
        </el-form-item>
        <br />
        <el-form-item label="排序号" prop="sort">
          <el-input v-model="temp.sort" class="form-input" />
        </el-form-item>
        <el-form-item label="不包含文件正则" prop="notContainsRegex">
          <el-input v-model="temp.notContainsRegex" class="form-input" />
        </el-form-item>
        <br />
        <br />
        <el-form-item label="机器" prop="servantIds">
          <el-transfer
            :titles="['未选', '已选']"
            v-model="temp.servantIds"
            :data="options.produceServantOptions"
            :props="{key: 'value', label: 'label'}"
          ></el-transfer>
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
import {
  getPage,
  getOptions,
  save,
  deleteSome,
  autoProduceOne,
  disableOne
} from '@/api/scheduler/produce-group'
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
        { label: '分组名', value: 'name' },
        { label: '文件目录', value: 'dataDirPath' },
        { label: '输出目录', value: 'outputDirPath' }
      ],
      temp: {
        id: '',
        name: '',
        dataDirPath: '',
        outputDirPath: '',
        scanDirRegex: '',
        containsRegex: '',
        notContainsRegex: '',
        processId: '',
        servantIds: [],
        sort: 100
      },
      dialogFormVisible: false,
      rules: {
        name: [{ required: true, message: '必须要填写', trigger: 'change' }],
        dataDirPath: [
          { required: true, message: '必须要填写', trigger: 'change' }
        ],
        outputDirPath: [
          { required: true, message: '必须要填写', trigger: 'change' }
        ],
        scanDirRegex: [
          { required: true, message: '必须要填写', trigger: 'change' }
        ],
        processId: [
          { required: true, message: '必须要填写', trigger: 'change' }
        ]
      },
      options: '',
      dialogFileSelectorVisible: false,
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
    handleDataDirPathFileSelect() {
      let parentDir = '/'
      if (this.temp.dataDirPath) {
        parentDir = this.temp.dataDirPath.substring(
          0,
          this.temp.dataDirPath.lastIndexOf('/') + 1
        )
      }
      this.$refs.fileSelector.display(parentDir, 'dir').then(path => {
        this.temp.dataDirPath = path
      })
    },
    handleOutputDirPathFileSelect() {
      let parentDir = '/'
      if (this.temp.outputDirPath) {
        parentDir = this.temp.outputDirPath.substring(
          0,
          this.temp.outputDirPath.lastIndexOf('/') + 1
        )
      }
      this.$refs.fileSelector.display(parentDir, 'dir').then(path => {
        this.temp.outputDirPath = path
      })
    },
    resetTemp() {
      this.temp = {
        id: '',
        name: '',
        dataDirPath: '',
        outputDirPath: '',
        scanDirRegex: '',
        containsRegex: '',
        notContainsRegex: '',
        processId: '',
        servantIds: [],
        sort: 100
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
        processId: row.produceProcess ? row.produceProcess.id + '' : '',
        servantIds: row.produceServants
          ? row.produceServants.map(item => item.id + '')
          : []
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
              servantIds: arrToStr(this.temp.servantIds)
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
    handleAutoProduce(id, isAutoProduce) {
      this.$confirm(
        isAutoProduce ? '确定开始生产吗？' : '确定暂停生产吗？',
        '',
        {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }
      ).then(() => {
        autoProduceOne(id, isAutoProduce).then(response => {
          this.fetchData()
          this.$message({
            type: 'success',
            message: isAutoProduce ? '已开始生产' : '已暂停生产'
          })
        })
      })
    },
    handleDisable(id, disabled) {
      this.$confirm(
        disabled ? '确定禁用该机器组吗？' : '确定启用该机器组吗？',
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
    handleMultiDelete() {
      if (this.checkedIds.length > 0) {
        this.$confirm('确定删除这些机器组吗？', '', {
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
        this.$alert('请先选择机器组')
      }
    },
    handleDelete(id) {
      this.$confirm('确定删除该机器组吗？', '', {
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