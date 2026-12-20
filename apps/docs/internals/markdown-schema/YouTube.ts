export const YouTube = ({ props }: { props: Record<string, unknown> }): string =>
  `[Video: ${String(props.title)}](https://www.youtube.com/watch?v=${String(props.id)})`
