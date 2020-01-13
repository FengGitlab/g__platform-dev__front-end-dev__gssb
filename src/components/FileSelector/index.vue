<template>
  <el-dialog :title="parentDir" :visible.sync="visible" width="40%">
    <div class="file-selector">
      <div v-if="parentDir !== '/'" class="file-row dir" @click="handleBack">
        <label class="file-label">../</label>
      </div>
      <div
        class="file-row"
        :class="{'dir': file.type === 'dir'}"
        v-for="file of files"
        :key="file.name"
        @click="file.type === 'dir' && handleSelectDir(file.name)"
      >
        <label class="file-label">{{ file.name + (file.type === 'dir' ? '/' : '') }}</label>
        <button type="button" v-if="file.type === type" class="file-button" @click="handleChoose(file.name)">
          <i class="el-icon-check"></i>
        </button>
      </div>
    </div>
  </el-dialog>
</template>

<script>
import { fileSelect } from "@/api/common/common";

export default {
  name: "FileSelector",
  data() {
    return {
      visible: false,
      promise: "",
      parentDir: "",
      files: []
    };
  },
  computed: {},
  methods: {
    display(start, type) {
      let that = this;
      that.visible = true;
      that.parentDir = start || "/";
      that.type = type || "file";
      return new Promise((resolve, reject) => {
        that.promise = { resolve, reject };
      });
    },
    handleBack() {
      this.parentDir = this.parentDir.substring(
        0,
        this.parentDir.lastIndexOf("/", this.parentDir.length - 2) + 1
      );
    },
    handleSelectDir(dir) {
      this.parentDir += dir + "/";
    },
    handleChoose(fileName) {
      this.visible = false;
      this.promise && this.promise.resolve(this.parentDir + fileName);
    }
  },
  watch: {
    parentDir() {
      fileSelect(this.parentDir).then(response => {
        let files = response.data.filter(val => val.type === "file");
        let dirs = response.data.filter(val => val.type === "dir");
        this.files = dirs.concat(files);
      });
    }
  }
};
</script>

<style scoped>
.file-selector {
  height: 400px;
  overflow: auto;
  padding: 0 10px;
  background-color: #f8f8f8;
}

.file-row {
  line-height: 30px;
}

.file-row,
.file-row * {
  cursor: pointer;
}

.file-row.dir:hover {
  color: #409eff;
}

.file-label {
  font-weight: normal;
}

.file-button {
  float: right;
  border: none;
  background: none;
  outline: none;
  display: none;
  line-height: 30px;
}

.file-row:hover .file-button {
  display: inline-block;
}

.file-button:hover {
  color: #409eff;
}

.file-button:active {
  color: #3a8ee6;
}
</style>
