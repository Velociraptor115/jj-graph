// SPDX-FileCopyrightText: 2025 Velociraptor115
//
// SPDX-License-Identifier: LGPL-3.0-only
import type { InjectionKey } from "vue"

export type DragResizeCtxProvider = {
  getOffset: () => { x: number, y: number }
  setOffset: (x: number, y: number) => void
  getSizeDelta: () => { x: number, y: number }
  setSizeDelta: (x?: number, y?: number) => void
}

export const DRAG_CTX = Symbol() as InjectionKey<DragResizeCtxProvider>
