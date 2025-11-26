// SPDX-FileCopyrightText: 2025 Velociraptor115
//
// SPDX-License-Identifier: LGPL-3.0-only

import * as api from '@common/api/operation/log'
import { type IntegrationProvider } from '@/integration'
import { invokeJJ } from '@/jj'
import { createJJGraphParserCurved } from '@common/jj-graph-parser/graph-parser';
import { createJJOperationGraphParser } from '@common/jj-graph-parser/operation-graph-parser';

function args(request: api.RequestParameters) {
  const args = [
    `op`,
    `log`,
    `-T`, `json(self) ++ "\\n"`,
    `--no-pager`,
    `--ignore-working-copy`,
  ]
  if (request.limit) {
    args.push(`-n`, `${request.limit}`)
  }
  return args
}

const graphParserCurved = createJJGraphParserCurved()
const operationGraphParser = createJJOperationGraphParser()

export async function handleRequest(request: api.RequestParameters, ip: IntegrationProvider): Promise<api.Response> {
  const [cpStdio, cpStderr] = await invokeJJ(request.repoDir, args(request))
  const graphParsed = graphParserCurved.parseJJGraph(cpStdio)
  const operationGraphParsed = operationGraphParser.parseJJOperationGraph(graphParsed)
  return operationGraphParsed
}
