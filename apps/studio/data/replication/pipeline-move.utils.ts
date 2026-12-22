type PipelineStates = { pipelines: { id: string; lifecycle_state: string }[] }

/**
 * Whether a move started or finished between two reads of the same pipelines list:
 * - a pipeline is now `moving` or `moved` and wasn't before, or
 * - a pipeline was `moving` and no longer is (including when it left the list).
 */
export function hasMoveStateChanged(previous: PipelineStates | undefined, next: PipelineStates) {
  const enteredMoveState = next.pipelines.some(({ id, lifecycle_state }) => {
    const priorState = previous?.pipelines.find((pipeline) => pipeline.id === id)?.lifecycle_state

    return (
      (lifecycle_state === 'moving' || lifecycle_state === 'moved') &&
      priorState !== lifecycle_state
    )
  })
  if (enteredMoveState) return true

  return (
    previous?.pipelines.some(
      ({ id, lifecycle_state }) =>
        lifecycle_state === 'moving' &&
        !next.pipelines.some(
          (pipeline) => pipeline.id === id && pipeline.lifecycle_state === 'moving'
        )
    ) ?? false
  )
}
