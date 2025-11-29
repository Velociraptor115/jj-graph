// SPDX-FileCopyrightText: 2025 Velociraptor115
//
// SPDX-License-Identifier: LGPL-3.0-only

import type { Directive } from 'vue'
import type { DragResizeCtxProvider } from '@common-client/providers/drag-resize-ctx-provider';
import { useDraggable } from '@vueuse/core';

export type DragHandleDirective = Directive<HTMLElement, DragResizeCtxProvider>

export const vDragHandle = {
  mounted: (el, binding) => {
    const { getOffset, setOffset } = binding.value

    useDraggable(el, {
      onStart(position, e) {
        const offset = getOffset()
        position.x = e.clientX - offset.x
        position.y = e.clientY - offset.y
      },
      onMove(position, e) {
        setOffset(position.x, position.y)
      }
    })
  }
} satisfies DragHandleDirective
