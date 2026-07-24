<template>
  <div class="database-container">
    <!-- 用户表 -->
    <div class="table-container" v-for="t in pdTables">
      <div :class="['table-header', { active: t.table === activeTable }]">
        <div>
          <div class="table-code">{{ t.table }}</div>
        </div>
      </div>
      <div class="table-body">
        <el-scrollbar height="400px">
          <div
            class="field"
            draggable="true"
            v-for="c in t.columns"
            @dragstart="handleDragStart($event, t.table, c.name)"
          >
            <div class="field-key">
              <span v-if="c.isPk" class="primary-key">⚷</span>
              <span v-else-if="c.isFk" class="foreign-key">⚷</span>
              <span v-else></span>
            </div>
            <div :class="['field-info', 'field-name', { active: t.table === activeTable && c.name === activeColumn }]">
              {{ c.name }}
            </div>
            <div class="field-info field-type">{{ c.type }}</div>
          </div>
        </el-scrollbar>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import type { PDTable } from 'datamanage'

interface IProps {
  pdTables: PDTable[]
  activeTable: string
  activeColumn: string
}
defineProps<IProps>()
//  开始拖拽
const handleDragStart = (e: DragEvent, tableName: string, tableColumn: string) => {
  e.dataTransfer?.setData('text/plain', JSON.stringify(tableName + ',' + tableColumn))
}
</script>
<style lang="scss" scoped>
.database-container {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  justify-content: center;
  padding: 20px;
}

.table-container {
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  width: 300px;
  height: 100%;
  overflow: hidden;
  transition: all 0.3s ease;

  &:hover {
    transform: translateY(-5px);
    box-shadow: 0 8px 16px rgba(0, 0, 0, 0.15);
  }

  .table-header {
    background-color: #3498db;
    color: white;
    padding: 12px 16px;
    font-weight: bold;
    font-size: 16px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    &.active {
      background-color: #e74c3c;
    }
    .table-name {
      font-size: 18px;
    }

    .table-code {
      font-size: 14px;
      opacity: 0.8;
    }
  }

  .table-body {
    padding-bottom: 20px;
    .field {
      font-size: 12px;
      display: flex;
      border-bottom: 1px solid #eee;
      transition: background-color 0.2s;
      &:hover {
        background-color: #f5f9ff;
      }

      .field-info {
        padding: 5px 6px;
        display: flex;
        align-items: center;
      }

      .field-key {
        width: 32px;
        text-align: center;
        padding: 10px 0;
        font-size: 14px;

        .primary-key {
          color: #e74c3c;
        }

        .foreign-key {
          color: #f39c12;
        }
      }

      .field-name {
        flex: 0.8;
        font-weight: 500;
        color: #7f8c8d;
        &.active {
          color: #2c3e50;
          font-weight: bold;
        }
      }

      .field-type {
        width: 80px;
        text-align: left;
        color: #7f8c8d;
      }
    }
  }
}

.relationship-line {
  position: absolute;
  height: 2px;
  background-color: #95a5a6;
  z-index: -1;

  &.fk-line {
    background-color: #f39c12;
  }
}

.relationship-point {
  position: absolute;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background-color: #95a5a6;
  z-index: -1;

  &.fk-point {
    background-color: #f39c12;
  }
}

@media (max-width: 768px) {
  body {
    padding: 20px;
  }

  .database-container {
    gap: 30px;
  }

  .table-container {
    width: 100%;
    max-width: 320px;
  }
}
</style>
