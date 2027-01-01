/** Parses the JSON object that a webhook trigger takes as its headers or parameters argument */
export const parseHookArgument = (argument: string): Record<string, string> => {
  try {
    return JSON.parse(argument)
  } catch {
    return {}
  }
}
