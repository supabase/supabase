export const getServiceVersionsPath = (projectRef?: string) =>
  `/project/${projectRef ?? '_'}/settings/updates`
