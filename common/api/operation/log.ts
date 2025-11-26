// SPDX-FileCopyrightText: 2025 Velociraptor115
//
// SPDX-License-Identifier: LGPL-3.0-only

import { type JJOperationGraphNode } from "../../jj-graph-parser/operation-graph-parser"
import { type BaseRequestRepoParameters } from "../base"

export interface RequestParameters extends BaseRequestRepoParameters {
  limit?: number
}

export interface Response {
  nodes: JJOperationGraphNode[]
}
