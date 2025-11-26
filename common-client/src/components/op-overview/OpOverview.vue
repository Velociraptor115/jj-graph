<!--
SPDX-FileCopyrightText: 2025 Velociraptor115

SPDX-License-Identifier: LGPL-3.0-only
-->

<script setup lang="ts">
import type { JJOperationGraphNodeData } from '@common/jj-graph-parser/operation-graph-parser';
import NodeDescription from '../NodeDescription.vue';
import { inject } from 'vue';
import { GRAPH_ACTIONS_INJECTION_KEY } from '@common-client/providers/graph-actions-provider';
import IdPrefix from '../IdPrefix.vue';

const actions = inject(GRAPH_ACTIONS_INJECTION_KEY)!

type NodeId = number

type ThisComponentProps = {
  nodeData: JJOperationGraphNodeData
  highlighted: boolean
  selected: boolean
}

type ThisComponentEmits = {
  (e: 'mouseenter'): void
  (e: 'mouseleave'): void
  (e: 'select:single'): void
  (e: 'select:multiple'): void
  (e: 'commit:closepreview'): void
  (e: 'commit:preview'): void
  (e: 'commit:pin'): void
}

const { nodeData, selected, highlighted } = defineProps<ThisComponentProps>()
const emit = defineEmits<ThisComponentEmits>()

</script>

<template>
  <div class="display-contents graph-row" :class="{ 'selected': selected }" @mouseenter="emit('mouseenter')" @mouseleave="emit('mouseleave')" @click.exact="emit('select:single')" @click.ctrl.exact="emit('select:multiple')" @click.meta.exact="emit('select:multiple')" @contextmenu.exact="emit('select:single')">
    <div class="display-contents" v-if="nodeData.type === 'operation'" @click.shift.exact="emit('commit:pin')" @click.exact="emit('commit:preview')">
      <div class="px-2 grid-cell"></div>
      <div class="px-2 grid-cell node-description">{{ nodeData.description }}</div>
      <div class="px-2 grid-cell node-description">{{ nodeData.tags.args }}</div>
      <div class="px-2 grid-cell"><pre>{{ nodeData.time.start }}</pre></div>
      <div class="px-2 grid-cell"><pre>{{ nodeData.time.end }}</pre></div>
      <div class="px-2 grid-cell"><IdPrefix :id="nodeData.id" :prefix="0" :prefix-min="12" /></div>
    </div>
    <div class="display-contents" v-else-if="nodeData.type === 'operationId'">
      <div class="px-2 grid-cell"></div>
      <div class="px-2 grid-cell node-description"></div>
      <div class="px-2 grid-cell"></div>
      <div class="px-2 grid-cell"></div>
      <div class="px-2 grid-cell"></div>
      <div class="px-2 grid-cell"><IdPrefix :id="nodeData.id" :prefix="0" :prefix-min="12" /></div>
    </div>
    <div class="display-contents" v-else>
      <div class="px-2 grid-cell"></div>
      <div class="px-2 grid-cell node-description"></div>
      <div class="px-2 grid-cell"></div>
      <div class="px-2 grid-cell"></div>
      <div class="px-2 grid-cell"></div>
      <div class="px-2 grid-cell"></div>
    </div>
  </div>
</template>

<style scoped>
.display-contents {
  display: contents;
}

.graph-row {
  cursor: pointer;
}

.graph-row:hover .grid-cell {
  background-color: rgba(128, 128, 128, 0.15);
}

.graph-row.selected .grid-cell {
  background-color: rgba(128, 128, 128, 0.25);
}

.graph-row.selected:hover .grid-cell {
  background-color: rgba(128, 128, 128, 0.35);
}

.px-2 {
  padding-inline: 0.5rem;
}

.node-description {
  display: flex;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;

  align-items: center;
}

.pointer-events-none {
  pointer-events: none;
}
</style>
