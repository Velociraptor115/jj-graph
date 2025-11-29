// SPDX-FileCopyrightText: 2025 Velociraptor115
//
// SPDX-License-Identifier: LGPL-3.0-only

import type { Directive } from 'vue'
import type { DragResizeCtxProvider } from '@common-client/providers/drag-resize-ctx-provider';
import { useDraggable } from '@vueuse/core';

type Args = 'L' | 'T' | 'R' | 'B' | 'TL' | 'TR' | 'BL' | 'BR'
export type ResizeHandleDirective = Directive<HTMLElement, DragResizeCtxProvider, string, Args>

export const vResizeHandle = {
  mounted: (el, binding) => {
    const { getOffset, setOffset, getSizeDelta, setSizeDelta } = binding.value
    const arg = binding.arg!

    switch (arg) {
      case 'L': {
        useDraggable(el, {
          onStart(position, e) {
            const offset = getOffset()
            const sizeDelta = getSizeDelta()
            position.x = e.clientX - offset.x
            position.y = e.clientY - offset.y
          },
          onMove(position, e) {
            const offset = getOffset()
            const sizeDelta = getSizeDelta()
            setOffset(position.x, offset.y)
            setSizeDelta(sizeDelta.x + (offset.x - position.x), undefined)
          }
        })
        break;
      }
      case 'T': {
        useDraggable(el, {
          onStart(position, e) {
            const offset = getOffset()
            const sizeDelta = getSizeDelta()
            position.x = e.clientX - offset.x
            position.y = e.clientY - offset.y
          },
          onMove(position, e) {
            const offset = getOffset()
            const sizeDelta = getSizeDelta()
            setOffset(offset.x, position.y)
            setSizeDelta(undefined, sizeDelta.y + (offset.y - position.y))
          }
        })
        break;
      }
      case 'R': {
        useDraggable(el, {
          onStart(position, e) {
            const offset = getOffset()
            const sizeDelta = getSizeDelta()
            position.x = e.clientX - sizeDelta.x
            position.y = e.clientY - sizeDelta.y
          },
          onMove(position, e) {
            setSizeDelta(position.x, undefined)
          }
        })
        break;
      }
      case 'B': {
        useDraggable(el, {
          onStart(position, e) {
            const offset = getOffset()
            const sizeDelta = getSizeDelta()
            position.x = e.clientX - sizeDelta.x
            position.y = e.clientY - sizeDelta.y
          },
          onMove(position, e) {
            setSizeDelta(undefined, position.y)
          }
        })
        break;
      }
      case 'TL': {
        useDraggable(el, {
          onStart(position, e) {
            const offset = getOffset()
            const sizeDelta = getSizeDelta()
            position.x = e.clientX - offset.x
            position.y = e.clientY - offset.y
          },
          onMove(position, e) {
            const offset = getOffset()
            const sizeDelta = getSizeDelta()
            setOffset(position.x, position.y)
            setSizeDelta(sizeDelta.x + (offset.x - position.x), sizeDelta.y + (offset.y - position.y))
          }
        })
        break;
      }
      case 'TR': {
        useDraggable(el, {
          onStart(position, e) {
            const offset = getOffset()
            const sizeDelta = getSizeDelta()
            position.x = e.clientX - sizeDelta.x
            position.y = e.clientY - offset.y
          },
          onMove(position, e) {
            const offset = getOffset()
            const sizeDelta = getSizeDelta()
            setOffset(offset.x, position.y)
            setSizeDelta(position.x, sizeDelta.y + (offset.y - position.y))
          }
        })
        break;
      }
      case 'BL': {
        useDraggable(el, {
          onStart(position, e) {
            const offset = getOffset()
            const sizeDelta = getSizeDelta()
            position.x = e.clientX - offset.x
            position.y = e.clientY - sizeDelta.y
          },
          onMove(position, e) {
            const offset = getOffset()
            const sizeDelta = getSizeDelta()
            setOffset(position.x, offset.y)
            setSizeDelta(sizeDelta.x + (offset.x - position.x), position.y)
          }
        })
        break;
      }
      case 'BR': {
        useDraggable(el, {
          onStart(position, e) {
            const offset = getOffset()
            const sizeDelta = getSizeDelta()
            position.x = e.clientX - sizeDelta.x
            position.y = e.clientY - sizeDelta.y
          },
          onMove(position, e) {
            const offset = getOffset()
            const sizeDelta = getSizeDelta()
            setOffset(offset.x, offset.y)
            setSizeDelta(position.x, position.y)
          }
        })
        break;
      }
    }
  }
} satisfies ResizeHandleDirective
