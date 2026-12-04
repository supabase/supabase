import * as Sentry from '@sentry/react'
import { isPageTranslated } from 'common/sentry'

type GuardedMethod = 'removeChild' | 'insertBefore'

export type NodeLike = {
  prototype: {
    removeChild(child: Node): unknown
    insertBefore(newNode: Node, referenceNode: Node | null): unknown
  }
}

interface InstallOptions {
  nodeConstructor?: NodeLike
  isTranslated?: () => boolean
  report?: (method: GuardedMethod) => void
}

let isInstalled = false
const reportedMethods = new Set<GuardedMethod>()

// Once per method per pageload: a broken subtree can fail on every commit
function reportToSentry(method: GuardedMethod) {
  Sentry.addBreadcrumb({
    category: 'translation-dom-guard',
    level: 'warning',
    message: `Skipped ${method} on a node Google Translate had detached`,
  })

  if (reportedMethods.has(method)) return
  reportedMethods.add(method)

  Sentry.withScope((scope) => {
    scope.setLevel('warning')
    scope.setTag('translation_dom_guard', method)
    scope.setTag('page_translated', true)
    // Skips the generic 1% non-crash sampling. Already capped at once per method per pageload, so
    // `sample_rate: 1` keeps it out of the 5% browser-translation sampling too.
    scope.setTag('browser_translation', true)
    scope.setTag('sample_rate', 1)
    scope.setFingerprint(['translation-dom-guard', method])
    Sentry.captureMessage(`Translation DOM guard handled a failing ${method}`)
  })
}

/**
 * Google Translate replaces text nodes with `<font>` wrappers. React still holds the original
 * text node, so a later `removeChild` / `insertBefore` against it throws a `NotFoundError` and
 * takes down the whole page (facebook/react#11538).
 *
 * Narrow on purpose: it only steps in when the page is translated AND the node is not where the
 * caller expects it. Every other call, including the same failure on an untranslated page,
 * goes to the native method untouched so real bugs still surface.
 *
 * - `removeChild`: the node is already gone from `this`, so skip.
 * - `insertBefore`: the reference node is gone, so append instead of dropping the new node.
 */
export function installTranslationDomGuard({
  nodeConstructor = typeof Node === 'undefined' ? undefined : Node,
  isTranslated = isPageTranslated,
  report = reportToSentry,
}: InstallOptions = {}) {
  if (!nodeConstructor || isInstalled) return
  isInstalled = true

  const nativeRemoveChild = nodeConstructor.prototype.removeChild
  const nativeInsertBefore = nodeConstructor.prototype.insertBefore

  nodeConstructor.prototype.removeChild = function removeChild(this: Node, child: Node) {
    if (child && child.parentNode !== this && isTranslated()) {
      report('removeChild')
      return child
    }
    return nativeRemoveChild.call(this, child)
  }

  nodeConstructor.prototype.insertBefore = function insertBefore(
    this: Node,
    newNode: Node,
    referenceNode: Node | null
  ) {
    if (referenceNode && referenceNode.parentNode !== this && isTranslated()) {
      report('insertBefore')
      return nativeInsertBefore.call(this, newNode, null)
    }
    return nativeInsertBefore.call(this, newNode, referenceNode)
  }
}

export function resetTranslationDomGuardForTests() {
  isInstalled = false
  reportedMethods.clear()
}
