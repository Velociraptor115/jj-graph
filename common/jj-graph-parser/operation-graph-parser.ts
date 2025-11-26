// SPDX-FileCopyrightText: 2025 Velociraptor115
//
// SPDX-License-Identifier: LGPL-3.0-only

import { type JJGraphParseOutput } from './graph-parser'

type NodeId = number
type OperationId = string
type Timestamp = string
type TimestampRange = {
  start: Timestamp
  end: Timestamp
}

export type JJOperationGraphOperationNode = {
  type: 'operation'
  id: OperationId
  parents: OperationId[]
  time: TimestampRange
  description: string
  hostname: string
  username: string
  is_snapshot: boolean
  tags: Record<string, string>
}

export type JJOperationGraphOperationIdNode = {
  type: 'operationId'
  id: OperationId
}

export type JJOperationGraphNodeData =
  | JJOperationGraphOperationNode
  | JJOperationGraphOperationIdNode

export type JJOperationGraphNode = {
  id: NodeId
  glyph: string
  data: JJOperationGraphNodeData

  // parents are effectively an ordered set
  parents: NodeId[]
  // children are effectively an unordered set
  children: NodeId[]
}

export type JJOperationGraphOutput = {
  nodes: JJOperationGraphNode[]
  directedEdges: [NodeId, NodeId][]
}

export type JJOperationGraphParser = {
  parseJJOperationGraph: (parsedGraphOutput: JJGraphParseOutput) => JJOperationGraphOutput
}

function operationIdFromNodeData(nodeData: JJOperationGraphNodeData): string {
  return nodeData.id
}

export function createJJOperationGraphParser(): JJOperationGraphParser {
  function parseJJOperationGraph(parsedGraphOutput: JJGraphParseOutput): JJOperationGraphOutput {
    const nodes: JJOperationGraphNode[] = []
    for (const graphNode of parsedGraphOutput.nodes) {
      const rawData = graphNode.data.trim()
      let data: JJOperationGraphNodeData
      if (rawData.startsWith("{")) {
        data = { ...JSON.parse(rawData), type: 'operation' }
      } else {
        data = { type: 'operationId', id: rawData }
      }

      nodes.push({
        id: graphNode.row,
        data,
        glyph: graphNode.nodeGlyph,
        // Will reorder parents in the subsequent section
        parents: [...graphNode.parents],
        children: [...graphNode.children],
      })
    }

    nodes.sort((a, b) => a.id - b.id)

    for (const node of nodes) {
      if (node.data.type !== 'operation') {
        continue
      }
      const perGraphParentoperationIds: (string | null)[] = node.parents.map(parentNodeId => operationIdFromNodeData(nodes[parentNodeId]!.data))
      const parentoperationIds = node.data.parents

      const reorderedParents: (NodeId | null)[] = []

      for (const parentoperationId of parentoperationIds) {
        const existingIndex = perGraphParentoperationIds.findIndex(x => x === parentoperationId)
        if (existingIndex >= 0) {
          reorderedParents.push(node.parents[existingIndex]!)
          perGraphParentoperationIds[existingIndex] = null
        } else {
          reorderedParents.push(null)
        }
      }

      for (let i = 0; i < reorderedParents.length; i++) {
        if (reorderedParents[i] === null) {
          const existingIndex = perGraphParentoperationIds.findIndex(x => x !== null)
          reorderedParents[i] = node.parents[existingIndex]!
          perGraphParentoperationIds[existingIndex] = null
        }
      }

      for (let i = 0; i < node.parents.length; i++) {
        const parentNodeId = node.parents[i]!
        if (reorderedParents.findIndex(x => x === parentNodeId) < 0) {
          reorderedParents.push(parentNodeId)
        }
      }

      node.parents = reorderedParents as NodeId[]
    }

    const directedEdges: [NodeId, NodeId][] = []

    for (const node of nodes) {
      for (const parentNodeId of node.parents) {
        directedEdges.push([ node.id, parentNodeId ])
      }
    }

    return {
      nodes,
      directedEdges,
    }
  }

  return {
    parseJJOperationGraph
  }
}
