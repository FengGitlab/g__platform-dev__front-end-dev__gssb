<template>
  <div class="sortable-selector">
    <div class="source-list">
      <div class="source-title">可选：{{ source.length }}</div>
      <div class="source-search">
        <el-input
          size="medium"
          placeholder="键入以搜索"
          v-model="searchVal"
          clearable
          prefix-icon="el-icon-search"
        />
      </div>
      <div class="source-body">
        <div class="source-item" v-for="sourceItem of currentSource" :key="sourceItem.value">
          <div class="source-label">{{ sourceItem.label }}</div>
          <button type="button" class="source-button" @click="handleChoose(sourceItem)">
            <i class="el-icon-arrow-right"></i>
          </button>
        </div>
      </div>
    </div>
    <div class="target-list">
      <div class="target-title">已选：{{ currentValue.length }}</div>
      <div class="target-body" title="拖动以排序">
        <draggable v-model="currentValue" animation="200" dragClass="drag-item">
          <div class="target-item" v-for="(valueItem, index) of currentValue" :key="index">
            <div class="target-label">{{ valueItem.label }}</div>
            <button type="button" class="target-remove-button" @click="handleRemove(index)">
              <i class="el-icon-close"></i>
            </button>
          </div>
        </draggable>
      </div>
    </div>
  </div>
</template>

<script>
import draggable from "vuedraggable";

export default {
  name: "SortableSelector",
  components: {
    draggable
  },
  props: {
    labelKey: {
      required: false,
      type: String,
      default: "label"
    },
    valueKey: {
      required: false,
      type: String,
      default: "value"
    },
    source: {
      required: true
    },
    value: {
      required: false
    }
  },
  data() {
    return {
      currentValue: this.value,
      currentSource: this.source,
      searchVal: ""
    };
  },
  methods: {
    handleChoose(sourceItem) {
      this.value.push(Object.assign({}, sourceItem));
    },
    handleRemove(index) {
      this.value.splice(index, 1);
    },
    handleSearch(val) {
      console.log(val);
    }
  },
  watch: {
    value(now) {
      this.currentValue = now;
    },
    currentValue() {
      this.$emit("input", this.currentValue);
    },
    searchVal(val) {
      if (val) {
        this.currentSource = this.source.filter(
          item => item.label.indexOf(val) > -1
        );
      } else {
        this.currentSource = this.source;
      }
    }
  }
};
</script>

<style scoped>
.source-list,
.target-list {
  display: inline-block;
  width: 270px;
  height: 300px;
  border: 1px solid #ebeef5;
  border-radius: 4px;
  overflow: hidden;
}

.source-title,
.target-title {
  height: 40px;
  line-height: 40px;
  background-color: #f5f7fa;
  border-bottom: 1px solid #ebeef5;
  padding: 0 12px;
  color: #9d9399;
}

.source-search {
  padding: 3px 6px;
}

.source-body,
.target-body {
  height: calc(100% - 40px);
  overflow: auto;
  padding: 12px;
}

.source-body {
  height: calc(100% - 92px);
}

.source-item,
.target-item {
  white-space: nowrap;
  height: 30px;
  line-height: 30px;
}

.source-item:hover .source-label {
  color: #409eff;
}

.source-label,
.target-label {
  height: 30px;
  line-height: 30px;
  font-weight: normal;
  width: 200px;
  display: inline-block;
  overflow: hidden;
  text-overflow: ellipsis;
  vertical-align: top;
}

.target-label {
  cursor: default;
}

.source-button,
.target-remove-button {
  background: none;
  border: none;
  outline: none;
  height: 30px;
  line-height: 30px;
  vertical-align: top;
  cursor: pointer;
  display: none;
}

.source-item:hover .source-button,
.target-item:hover .target-remove-button {
  display: inline-block;
}

.source-button:hover,
.target-remove-button:hover {
  color: #409eff;
}

.source-button:active,
.target-remove-button:active {
  color: #3a8ee6;
}
</style>
