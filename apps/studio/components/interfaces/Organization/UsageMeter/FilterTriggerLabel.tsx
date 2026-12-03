interface FilterTriggerLabelProps {
  /** "Source", "All projects". */
  label: string
  /** The selection in lighter text: "All 7", "2 of 7", or a count. */
  detail?: string
}

/** A filter trigger's text, e.g. "Source All 7" with "All 7" in lighter text. */
export const FilterTriggerLabel = ({ label, detail }: FilterTriggerLabelProps) => (
  <span>
    {label}
    {detail && (
      <>
        {' '}
        <span className="ml-0.5 text-foreground-lighter">{detail}</span>
      </>
    )}
  </span>
)

/** "All 7" when nothing or everything is selected, otherwise "2 of 7". */
export const getSelectionDetail = (selected: number, total: number) =>
  selected === 0 || selected === total ? `All ${total}` : `${selected} of ${total}`
