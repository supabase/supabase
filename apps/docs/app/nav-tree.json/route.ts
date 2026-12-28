import * as navItems from '~/components/Navigation/NavigationMenu/NavigationMenu.constants'
import { buildNavTree } from '~/components/Navigation/NavigationMenu/navTree'

const TREE = buildNavTree('docs', navItems)

export function GET() {
  return Response.json(TREE)
}
