<!--
SPDX-FileCopyrightText: 2025 Velociraptor115

SPDX-License-Identifier: LGPL-3.0-only
-->
<script setup lang="ts">
import { ref, provide } from 'vue'
import { DRAG_CTX } from '@common-client/providers/drag-resize-ctx-provider'

type ThisComponentProps = {
  x: number
  y: number
  w: number
  h: number
  minW?: number
  minH?: number
  maxW?: number
  maxH?: number
}

const { x, y, w, h, minW, maxW, minH, maxH } = defineProps<ThisComponentProps>()

console.log('props', x, y, w, h)

const offsetX = ref<number>(x)
const offsetY = ref<number>(y)
const sizeX = ref<number>(w)
const sizeY = ref<number>(h)

function setOffset(x: number, y: number) {
  offsetX.value = x
  offsetY.value = y
}

function getOffset() {
  return { x: offsetX.value, y: offsetY.value }
}

function setSizeDelta(x?: number, y?: number) {
  if (x !== undefined) {
    let effectiveW = x
    if (minW !== undefined) {
      effectiveW = effectiveW < minW ? minW : effectiveW
    }
    if (maxW !== undefined) {
      effectiveW = effectiveW > maxW ? maxW : effectiveW
    }
    sizeX.value = effectiveW
  }
  if (y !== undefined) {
    let effectiveH = y
    if (minH !== undefined) {
      effectiveH = effectiveH < minH ? minH : effectiveH
    }
    if (maxH !== undefined) {
      effectiveH = effectiveH > maxH ? maxH : effectiveH
    }
    sizeY.value = effectiveH
  }
}

function getSizeDelta() {
  return { x: sizeX.value, y: sizeY.value }
}

provide(DRAG_CTX, {
  getOffset,
  setOffset,
  getSizeDelta,
  setSizeDelta,
})

</script>

<template>
  <slot :x="offsetX" :y="offsetY" :w="sizeX" :h="sizeY"  />
</template>
