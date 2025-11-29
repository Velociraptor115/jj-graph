<!--
SPDX-FileCopyrightText: 2025 Velociraptor115

SPDX-License-Identifier: LGPL-3.0-only
-->

<script setup lang="ts">
import { inject, useTemplateRef, watch } from 'vue';
import { GripHorizontal, Pin, X } from 'lucide-vue-next';
import { useDraggable } from '@vueuse/core';
import { DRAG_CTX } from '@common-client/providers/drag-resize-ctx-provider';

type ThisComponentProps = {
  pinned?: boolean
}

const { pinned } = defineProps<ThisComponentProps>()

type ThisComponentEmits = {
  (e: 'close'): void
  (e: 'pin'): void
}

const emit = defineEmits<ThisComponentEmits>()

// const { getOffset, setOffset } = inject(DRAG_CTX)!

// const dragHandle = useTemplateRef('dragHandle')
// useDraggable(dragHandle, {
//   onStart(position, e) {
//     const offset = getOffset()
//     position.x = e.clientX - offset.x
//     position.y = e.clientY - offset.y
//   },
//   onMove(position, e) {
//     setOffset(position.x, position.y)
//   }
// })
</script>

<template>
  <div class="overlay-window-panel flex flex-col" ref="dragTarget">
    <div class="controls">
      <!-- <div class="grow control cursor-move select-none flex justify-center" ref="dragHandle"><GripHorizontal :size="16" /></div> -->
      <span v-if="!pinned" @click="emit('pin')" class="control cursor-pointer select-none"><Pin :size="16" /></span>
      <!-- The click.stop is required here to stop the click event propagation.
           Otherwise it will be treated as though the user selected the commit again after closing it -->
      <span @click.stop="emit('close')" class="control cursor-pointer select-none"><X :size="16" /></span>
    </div>
    <slot></slot>
  </div>
</template>

<style scoped>

.overlay-window-panel {
  height: inherit;
}

.controls {
  display: flex;
  justify-content: end;

  padding-top: 4px;
  padding-inline: 4px;
  gap: 4px;
}

.control:hover {
  background-color: rgba(128, 128, 128, 0.5);
}

</style>
