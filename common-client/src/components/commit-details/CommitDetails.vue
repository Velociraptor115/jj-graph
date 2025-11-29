<!--
SPDX-FileCopyrightText: 2025 Velociraptor115

SPDX-License-Identifier: LGPL-3.0-only
-->

<script setup lang="ts">
import { type JJCommitGraphNodeData } from '@common/jj-graph-parser/commit-graph-parser'
import CommitDetailsDiff from './diff';
import { provide } from 'vue';
import { COMMIT_ID_INJECTION_KEY } from '@common-client/providers/commit-id-provider';
import IdPrefix from '@common-client/components/IdPrefix.vue';

type ThisComponentProps = {
  nodeData?: JJCommitGraphNodeData
}

const { nodeData } = defineProps<ThisComponentProps>()

if (nodeData?.type === 'commit' || nodeData?.type === 'commitId') {
  provide(COMMIT_ID_INJECTION_KEY, nodeData.commitId)
}
</script>

<template>
  <template v-if="nodeData && nodeData.type === 'commit'">
    <div class="meta-and-diff-pane user-select-text px-2">
      <div class="commit-meta">
        <div class="commit-meta-kv">
          <span>Change</span><IdPrefix :id="nodeData.changeId" :prefix="nodeData.changeIdPrefixLen" />
          <span>Commit</span><IdPrefix :id="nodeData.commitId" :prefix="nodeData.commitIdPrefixLen" />
          <template v-if="nodeData.parents && nodeData.parents.length === 1">
            <span>Parent</span><pre><span class="id-rest">{{ nodeData.parents[0] }}</span></pre>
          </template>
          <template v-else-if="nodeData.parents && nodeData.parents.length > 1">
            <template v-for="(parent, idx) in nodeData.parents">
              <span>Parent {{ idx + 1 }}</span><pre><span class="id-rest">{{ parent }}</span></pre>
            </template>
          </template>
          <span>Author</span><span>{{ nodeData.author.name }} &lt;<a :href="`mailto:${nodeData.author.email}`">{{ nodeData.author.email }}</a>&gt;</span>
          <span>Authored</span><pre>{{ nodeData.author.timestamp }}</pre>
          <template v-if="nodeData.committer.name !== nodeData.author.name || nodeData.committer.email !== nodeData.author.email">
            <span>Committer</span><span>{{ nodeData.committer.name }} &lt;<a :href="`mailto:${nodeData.committer.email}`">{{ nodeData.committer.email }}</a>&gt;</span>
          </template>
          <template v-if="nodeData.committer.timestamp !== nodeData.author.timestamp">
            <span>Committed</span><pre>{{ nodeData.committer.timestamp }}</pre>
          </template>
        </div>
        <br />
        <div class="commit-meta-desc">{{ nodeData.description }}</div>
      </div>
      <div class="commit-diff">
        <CommitDetailsDiff :diff-summary-files="nodeData.diffSummaryFiles" mode="tree" />
      </div>
    </div>
  </template>
</template>

<style scoped>
.meta-and-diff-pane {
  display: flex;
  gap: 8px;
  padding: 4px;
}

.commit-meta,
.commit-diff {
  flex: 1 0 0;
}

.commit-meta-kv {
  display: grid;
  grid-template-columns: max-content 1fr;

  gap: 0px 4px;
}

/* Commit Description Scrollability */
.commit-meta {
  display: flex;
  flex-direction: column;
}

.commit-meta-desc {
  white-space: pre-wrap;
}

.commit-meta-desc {
  height: 0;
  flex-grow: 1;
  overflow: auto;

  scrollbar-width: thin;
}
/* Commit Description Scrollability */

.commit-diff {
  overflow: auto;

  scrollbar-width: thin;
}

.meta-and-diff-pane {
  height: 0;
  flex-grow: 1;
}

.user-select-text {
  user-select: text;
}

</style>
