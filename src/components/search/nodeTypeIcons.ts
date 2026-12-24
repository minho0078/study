import { Boxes, Columns3, Database, Network, Server, Table2 } from '@lucide/vue'
import type { Component } from 'vue'

/** 데이터 유형(SearchNode.type)별 아이콘 */
export const nodeTypeIcons: Record<string, Component> = {
  Category: Database,
  ServiceType: Boxes,
  Service: Server,
  Database,
  Schema: Network,
  Table: Table2,
  Column: Columns3,
}
