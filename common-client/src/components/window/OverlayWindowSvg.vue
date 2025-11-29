<!--
SPDX-FileCopyrightText: 2025 Velociraptor115

SPDX-License-Identifier: LGPL-3.0-only
-->

<script setup lang="ts">
import { computed, inject } from 'vue'
import OverlayWindowPanel from '@common-client/components/window/OverlayWindowPanel.vue';
import { vDragHandle } from '@common-client/directives/v-drag-handle';
import { vResizeHandle } from '@common-client/directives/v-resize-handle';
import { DRAG_CTX } from '@common-client/providers/drag-resize-ctx-provider';

type ThisComponentProps = {
  pinned?: boolean
  color?: string
  size: {
    width: number
    height: number
  }
  position: {
    x: number
    y: number
  }
  anchorPosition?: {
    x: number
    y: number
  }
}

const { pinned, color, size, position, anchorPosition } = defineProps<ThisComponentProps>()

console.log('position', position, 'size', size)

type ThisComponentEmits = {
  (e: 'pointerdown'): void
  (e: 'close'): void
  (e: 'pin'): void
}

const emit = defineEmits<ThisComponentEmits>()

type AnchorType =
  | 'center'
  | 'corners'

const anchorType: AnchorType = 'corners' as AnchorType

type CornerType =
  | 'TL'
  | 'TR'
  | 'BL'
  | 'BR'

function combine(a: boolean, b: boolean) {

  return a || b

  // XOR
  // return (a || b) && !(a && b);
  return a !== b
}

function shouldShowAnchorLine(corner: CornerType) {
  if (!anchorPosition) {
    return false
  }

  const windowAboveAnchor = position.y > anchorPosition.y
  const windowBelowAnchor = (position.y + size.height) < anchorPosition.y
  const windowRightOfAnchor = position.x > anchorPosition.x
  const windowLeftOfAnchor = (position.x + size.width) < anchorPosition.x

  switch (corner) {
    case 'TL': {
      return combine(windowAboveAnchor, windowRightOfAnchor)
    }
    case 'TR': {
      return combine(windowAboveAnchor, windowLeftOfAnchor)
    }
    case 'BL': {
      return combine(windowBelowAnchor, windowRightOfAnchor)
    }
    case 'BR': {
      return combine(windowBelowAnchor, windowLeftOfAnchor)
    }
  }
}

// const commitDetailsPolygonPoints = computed(() => {
//   // L - left, R - right, T - top, B - bottom
//   const xL = position.x
//   const xR = position.x + size.width
//   const yT = position.y
//   const yB = position.y + size.height
//   return `${xL},${yT} ${xR},${yT} ${xR},${yB} ${xL},${yB}`
// })

const enableResize = true
const resizeHandleSize = 30
const resizeHandleGap = 10

const dragHandlePositions = [ 'LT', 'LB', 'TL', 'TR', 'RT', 'RB', 'BL', 'BR' ] as const
const resizeHandlePositions = [ 'L', 'T', 'R', 'B', 'TL', 'TR', 'BL', 'BR' ] as const

const windowDragHandles = computed(() => {
  // L - left, R - right, T - top, B - bottom
  const xL = position.x
  const xR = position.x + size.width
  const xC = (xL + xR) / 2
  const yT = position.y
  const yB = position.y + size.height
  const yC = (yT + yB) / 2
  const offset = enableResize ? (resizeHandleSize / 2) + resizeHandleGap : 0

  return dragHandlePositions.map(p => {
    const [ primaryPos, secondaryPos ] = p
    let x1, x2, y1, y2

    switch (primaryPos) {
      case 'L': {
        x1 = x2 = xL
        break;
      }
      case 'R': {
        x1 = x2 = xR
        break;
      }
      case 'T': {
        y1 = y2 = yT
        break;
      }
      case 'B': {
        y1 = y2 = yB
        break;
      }
    }

    switch (secondaryPos) {
      case 'L': {
        x1 = xL + offset
        x2 = xC - offset
        break;
      }
      case 'R': {
        x1 = xC + offset
        x2 = xR - offset
        break;
      }
      case 'T': {
        y1 = yT + offset
        y2 = yC - offset
        break;
      }
      case 'B': {
        y1 = yC + offset
        y2 = yB - offset
        break;
      }
    }

    return { x1, x2, y1, y2 }
  })
})

const windowResizeHandles = computed(() => {
  // L - left, R - right, T - top, B - bottom
  const xL = position.x
  const xR = position.x + size.width
  const xC = (xL + xR) / 2
  const yT = position.y
  const yB = position.y + size.height
  const yC = (yT + yB) / 2

  const offset = resizeHandleSize / 2

  function points(p: (typeof resizeHandlePositions)[number]) {
    switch(p) {
      case 'T': {
        return `${xC - offset},${yT} ${xC + offset},${yT}`
      }
      case 'B': {
        return `${xC - offset},${yB} ${xC + offset},${yB}`
      }
      case 'L': {
        return `${xL},${yC - offset} ${xL},${yC + offset}`
      }
      case 'R': {
        return `${xR},${yC - offset} ${xR},${yC + offset}`
      }
      case 'TL': {
        return `${xL},${yT + offset} ${xL},${yT} ${xL + offset},${yT}`
      }
      case 'TR': {
        return `${xR - offset},${yT} ${xR},${yT} ${xR},${yT + offset}`
      }
      case 'BL': {
        return `${xL},${yB - offset} ${xL},${yB} ${xL + offset},${yB}`
      }
      case 'BR': {
        return `${xR - offset},${yB} ${xR},${yB} ${xR},${yB - offset}`
      }
    }
  }

  return resizeHandlePositions.map(p => {
    return {
      position: p,
      points: points(p),
    }
  })
})

const dragResizeCtxProvider = inject(DRAG_CTX)!

</script>

<template>
  <g class="shadow pointer-events-all" @pointerdown="emit('pointerdown')">
    <g class="pointer-events-none">
      <template v-if="anchorPosition">
        <template v-if="anchorType === 'center'">
          <line :x1="anchorPosition.x" :y1="anchorPosition.y" :x2="position.x + (size.width / 2)" :y2="position.y + (size.height / 2)" stroke-width="1.5" :stroke="color" stroke-linecap="round"></line>
        </template>
        <template v-if="anchorType === 'corners'">
          <line v-if="shouldShowAnchorLine('TL')" :x1="anchorPosition.x" :y1="anchorPosition.y" :x2="position.x"              :y2="position.y"               stroke-width="1.5" :stroke="color" stroke-linecap="round"></line>
          <line v-if="shouldShowAnchorLine('TR')" :x1="anchorPosition.x" :y1="anchorPosition.y" :x2="position.x + size.width" :y2="position.y"               stroke-width="1.5" :stroke="color" stroke-linecap="round"></line>
          <line v-if="shouldShowAnchorLine('BL')" :x1="anchorPosition.x" :y1="anchorPosition.y" :x2="position.x"              :y2="position.y + size.height" stroke-width="1.5" :stroke="color" stroke-linecap="round"></line>
          <line v-if="shouldShowAnchorLine('BR')" :x1="anchorPosition.x" :y1="anchorPosition.y" :x2="position.x + size.width" :y2="position.y + size.height" stroke-width="1.5" :stroke="color" stroke-linecap="round"></line>
        </template>
      </template>
    </g>
    <!-- <polygon :points="commitDetailsPolygonPoints" stroke-width="2" :stroke="color" stroke-linejoin="round"></polygon> -->
    <rect :x="position.x" :y="position.y" :width="size.width" :height="size.height"></rect>
    <foreignObject :x="position.x" :y="position.y" :width="size.width" :height="size.height">
      <div xmlns="http://www.w3.org/1999/xhtml" style="height: inherit;">
        <OverlayWindowPanel :pinned="pinned" @pin="emit('pin')" @close="emit('close')">
          <slot></slot>
        </OverlayWindowPanel>
      </div>
    </foreignObject>
    <line v-for="l in windowDragHandles" v-drag-handle="dragResizeCtxProvider" :x1="l.x1" :x2="l.x2" :y1="l.y1" :y2="l.y2" stroke-width="5" :stroke="color" stroke-linecap="square" fill="none" class="drag-handle"></line>
    <polyline v-for="l in windowResizeHandles" v-resize-handle:[l.position]="dragResizeCtxProvider" :points="l.points" stroke-width="5" :stroke="color" stroke-linejoin="round" fill="none" class="resize-handle" :class="[`rh-${l.position}`]"></polyline>
  </g>
</template>

<style scoped>

.drag-handle {
  cursor: move;
}

.drag-handle:hover,
.resize-handle:hover {
  stroke-width: 8;
}

.resize-handle.rh-L,
.resize-handle.rh-R {
  cursor: ew-resize;
}

.resize-handle.rh-T,
.resize-handle.rh-B {
  cursor: ns-resize;
}


.resize-handle.rh-TR,
.resize-handle.rh-BL {
  cursor: nesw-resize;
}

.resize-handle.rh-TL,
.resize-handle.rh-BR {
  cursor: nwse-resize;
}

</style>
