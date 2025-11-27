// SPDX-FileCopyrightText: 2025 Velociraptor115
//
// SPDX-License-Identifier: LGPL-3.0-only

import type { JJOperationGraphNode, JJOperationGraphOperationNode } from "@common/jj-graph-parser/operation-graph-parser"

export const Normal = Symbol()
export const Undo = Symbol()
export const Redo = Symbol()

type OperationId = string

interface OperationBase {
  id: OperationId
  parentId?: OperationId
}

interface NormalOperation extends OperationBase {
  type: typeof Normal
}

interface UndoOperation extends OperationBase {
  type: typeof Undo
  targetId: OperationId
}

interface RedoOperation extends OperationBase {
  type: typeof Redo
  targetId: OperationId
}

export type Operation =
  | NormalOperation
  | UndoOperation
  | RedoOperation

export type OperationMap = Record<OperationId, Operation>

const undoPrefix = "undo: restore to operation "
const redoPrefix = "redo: restore to operation "

function extractOperation(data: JJOperationGraphOperationNode): Operation {
  const id = data.id
  const parentId = data.parents.length === 1 ? data.parents[0] : undefined
  if (data.description.startsWith(undoPrefix)) {
    return {
      id,
      parentId,
      type: Undo,
      targetId: data.description.substring(undoPrefix.length)
    }
  } else if (data.description.startsWith(redoPrefix)) {
    return {
      id,
      parentId,
      type: Redo,
      targetId: data.description.substring(redoPrefix.length)
    }
  } else {
    return {
      id,
      parentId,
      type: Normal
    }
  }
}

export function generateOperationMap(operationLog: JJOperationGraphNode[]): OperationMap {
  const map: OperationMap = {}
  for (const opItem of operationLog) {
    if (opItem.data.type === 'operation') {
      map[opItem.data.id] = extractOperation(opItem.data)
    }
  }
  return map;
}


const rootId = '00000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000'

export function computeUndoStack(operationMap: OperationMap, currentOperationId: OperationId, limit?: number): OperationId[] {
  let iteration = 0
  const results: OperationId[] = []
  let opIdToUndo = currentOperationId
  while (true) {
    let curOp = operationMap[opIdToUndo]
    if (!curOp) {
      break
    }

    // If the current operation is already an undo, assume we are at the undone operation
    if (curOp.type === Undo) {
      curOp = operationMap[curOp.targetId]
    }
    if (!curOp) {
      break
    }

    // Get the parent operation to restore to
    if (!curOp.parentId) {
      break
    }
    let opToRestoreTo = operationMap[curOp.parentId]
    if (!opToRestoreTo) {
      break
    }

    // If we are restoring to an undo operation, restore to it's target instead
    if (opToRestoreTo.type === Undo) {
      opToRestoreTo = operationMap[opToRestoreTo.targetId]
    }
    if (!opToRestoreTo) {
      break
    }

    if (opToRestoreTo.id === rootId) {
      break
    }

    results.push(opToRestoreTo.id)
    opIdToUndo = opToRestoreTo.id
    iteration += 1
    if (limit !== undefined && iteration >= limit) {
      break
    }
  }
  return results
}

export function computeRedoStack(operationMap: OperationMap, currentOperationId: OperationId, limit?: number): OperationId[] {
  let iteration = 0
  const results: OperationId[] = []
  let opIdToRedo = currentOperationId
  while (true) {
    let curOp = operationMap[opIdToRedo]
    if (!curOp) {
      break
    }

    // If the current operation is a normal operation, we have come to the end of the redo stack
    if (curOp.type === Normal) {
      break
    }

    // If the current operation is already a redo, assume we are at the redone operation
    if (curOp.type === Redo) {
      curOp = operationMap[curOp.targetId]
    }
    if (!curOp) {
      break
    }

    // We can only redo an undo operation
    if (curOp.type !== Undo) {
      break
    }

    // Get the parent operation to restore to
    if (!curOp.parentId) {
      break
    }
    let opToRestoreTo = operationMap[curOp.parentId]
    if (!opToRestoreTo) {
      break
    }

    // If we are restoring to a redo operation, restore to it's target instead
    if (opToRestoreTo.type === Redo) {
      opToRestoreTo = operationMap[opToRestoreTo.targetId]
    }
    if (!opToRestoreTo) {
      break
    }

    if (opToRestoreTo.id === rootId) {
      break
    }

    results.push(opToRestoreTo.id)
    opIdToRedo = opToRestoreTo.id
    iteration += 1
    if (limit !== undefined && iteration >= limit) {
      break
    }
  }
  return results
}
