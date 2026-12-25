import dayjs from 'dayjs'

export type UsageAssistantSelection = {
  startDate?: string
  endDate?: string
  currentBillingCycleSelected: boolean
  /** Name of the project the page is filtered to. Absent when it shows the whole organization. */
  projectName?: string
  /** Name of the preview branch shown instead of the project's main branch, when one is chosen. */
  branchName?: string
}

const formatDay = (value: string) => dayjs.utc(value).format('D MMM YYYY')

/**
 * The page's selection, worded the way the user sees it, so the question stands on its own and
 * the answer matches what's on screen.
 */
function describeSelection({
  startDate,
  endDate,
  currentBillingCycleSelected,
  projectName,
  branchName,
}: UsageAssistantSelection) {
  const range =
    !currentBillingCycleSelected && startDate && endDate
      ? `${formatDay(startDate)} to ${formatDay(endDate)}`
      : 'the current billing cycle'
  const project = branchName
    ? `the branch ${branchName} of the project ${projectName}`
    : `the project ${projectName}`
  const scope = projectName ? `for ${project}` : 'across all projects'
  return `${range}, ${scope}`
}

export function buildUsageQuestion(selection: UsageAssistantSelection, section?: string) {
  const selectionText = describeSelection(selection)
  return section
    ? `Explain my organization's ${section} usage for ${selectionText}. Is it within my plan's included quota, and what is driving it?`
    : `Summarize my organization's usage for ${selectionText}. Point out anything over or close to my plan's included quota.`
}

export function buildUsageChatName(section?: string) {
  return section ? `Usage: ${section}` : 'Usage summary'
}
