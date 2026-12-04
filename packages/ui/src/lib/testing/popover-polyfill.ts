/**
 * A stand-in for the browser Popover API in jsdom, which has none. ui-sdk shows menus, popovers
 * and selects with `showPopover()` and checks `:popover-open`; without this, tests can open them
 * but never see their content. Load it from a Vitest setup file.
 */
const OPEN = 'data-test-popover-open'

function rewrite(selector: string) {
  return selector.replaceAll(':popover-open', `[${OPEN}]`)
}

if (typeof HTMLElement !== 'undefined' && !('showPopover' in HTMLElement.prototype)) {
  const proto = HTMLElement.prototype as HTMLElement & {
    showPopover: () => void
    hidePopover: () => void
    togglePopover: (force?: boolean) => boolean
  }
  proto.showPopover = function (this: HTMLElement) {
    this.setAttribute(OPEN, '')
  }
  proto.hidePopover = function (this: HTMLElement) {
    this.removeAttribute(OPEN)
  }
  proto.togglePopover = function (this: HTMLElement, force?: boolean) {
    const next = force ?? !this.hasAttribute(OPEN)
    if (next) this.setAttribute(OPEN, '')
    else this.removeAttribute(OPEN)
    return next
  }

  const { matches, closest, querySelector, querySelectorAll } = Element.prototype
  Element.prototype.matches = function (this: Element, selector: string) {
    return matches.call(this, rewrite(selector))
  } as typeof Element.prototype.matches
  Element.prototype.closest = function (this: Element, selector: string) {
    return closest.call(this, rewrite(selector))
  } as typeof Element.prototype.closest
  Element.prototype.querySelector = function (this: Element, selector: string) {
    return querySelector.call(this, rewrite(selector))
  } as typeof Element.prototype.querySelector
  Element.prototype.querySelectorAll = function (this: Element, selector: string) {
    return querySelectorAll.call(this, rewrite(selector))
  } as typeof Element.prototype.querySelectorAll
  const documentQuery = Document.prototype.querySelector
  const documentQueryAll = Document.prototype.querySelectorAll
  Document.prototype.querySelector = function (this: Document, selector: string) {
    return documentQuery.call(this, rewrite(selector))
  } as typeof Document.prototype.querySelector
  Document.prototype.querySelectorAll = function (this: Document, selector: string) {
    return documentQueryAll.call(this, rewrite(selector))
  } as typeof Document.prototype.querySelectorAll

  // jsdom hides every `[popover]` with a rule ours must outrank; show the open ones.
  const style = document.createElement('style')
  style.textContent = `[popover][${OPEN}] { display: block !important; }`
  document.head.appendChild(style)
}

// jsdom has no layout, so ui-sdk's focus logic finds nothing visible to focus in an opened popup
// and focuses the popup itself instead of, say, its search field. Treat elements as visible
// unless they're inside something hidden.
if (typeof HTMLElement !== 'undefined' && !('checkVisibility' in HTMLElement.prototype)) {
  Object.defineProperty(HTMLElement.prototype, 'checkVisibility', {
    configurable: true,
    value(this: HTMLElement) {
      return !this.closest('[hidden]')
    },
  })
}
