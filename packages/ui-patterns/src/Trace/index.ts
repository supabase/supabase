import { Bar, CollapsedChildren, Markers, Timing } from './Bar'
import {
  CollapseAll,
  Depth,
  Header,
  ResetZoom,
  SpanCount,
  Status,
  Summary,
  SummaryItem,
  Title,
  TotalDuration,
} from './Header'
import { Inspector } from './Inspector'
import { Minimap } from './Minimap'
import { Cell, Duration, Lane, Rows } from './Rows'
import { Root } from './Trace'
import { Cursor, Grid, Ruler, Scrubber, Waterfall } from './Waterfall'

export const Trace = {
  Root,
  Waterfall,
  Ruler,
  Grid,
  Cursor,
  Scrubber,
  Rows,
  Cell,
  Lane,
  Duration,
  Bar,
  Markers,
  Timing,
  CollapsedChildren,
  Minimap,
  Inspector,
  Header,
  Title,
  Status,
  CollapseAll,
  ResetZoom,
  Summary,
  SummaryItem,
  TotalDuration,
  SpanCount,
  Depth,
}

export { useView } from './Trace'

export type {
  RootProps,
  Span,
  SpanEvent,
  SpanStatus,
  TimeScale,
  TimeTick,
  TimeWindow,
  TraceData,
  TraceIndex,
  ViewContextValue,
  VisibleRow,
  WaterfallProps,
} from './types'
