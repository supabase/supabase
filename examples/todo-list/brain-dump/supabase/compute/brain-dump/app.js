import { connect } from './store.js'

const $ = (id) => document.getElementById(id)
const state = {
  store: null,
  tasks: [],
  filter: 'all',
  sort: 'newest',
  editId: null,
  refreshId: 0,
  pending: false,
  identity: undefined,
  epoch: 0,
}
const priorityNames = { low: 'Low', medium: 'Medium', high: 'High' }
const priorityOrder = { high: 0, medium: 1, low: 2 }
const dateFormatter = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' })

function notice(message, error = false) {
  $('notice').textContent = message
  $('notice').classList.toggle('error', error)
  $('notice').hidden = !message
}

function errorText(error) {
  return error instanceof Error
    ? error.message
    : String(error || 'Something went wrong. Please try again.')
}

function today() {
  const date = new Date()
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

function dateLabel(value) {
  if (value === today()) return 'Today'
  const tomorrow = new Date()
  tomorrow.setDate(tomorrow.getDate() + 1)
  const date = new Date(`${value}T12:00:00`)
  if (date.toDateString() === tomorrow.toDateString()) return 'Tomorrow'
  return Number.isNaN(date.getTime()) ? value : dateFormatter.format(date)
}

function element(tag, className, text) {
  const node = document.createElement(tag)
  if (className) node.className = className
  if (text !== undefined) node.textContent = text
  return node
}

function iconButton(label, kind, handler) {
  const button = element('button', `icon-button ${kind}-button`)
  button.type = 'button'
  button.setAttribute('aria-label', label)
  button.title = label
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  svg.setAttribute('viewBox', '0 0 24 24')
  svg.setAttribute('aria-hidden', 'true')
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path')
  path.setAttribute(
    'd',
    kind === 'edit'
      ? 'm15 4 5 5M4 20l5-1L21 7a2 2 0 0 0-5-5L4 14v6Z'
      : 'M3 6h18M9 6V3h6v3m-10 0 1 15h12l1-15M10 10v7m4-7v7'
  )
  svg.append(path)
  button.append(svg)
  button.addEventListener('click', handler)
  return button
}

async function action(work) {
  const epoch = state.epoch
  try {
    await work()
    if (epoch !== state.epoch) return false
    await refresh()
    return true
  } catch (error) {
    if (epoch === state.epoch) notice(errorText(error), true)
    return false
  }
}

function taskRow(task) {
  const row = element('article', `task-row${task.completed ? ' completed' : ''}`)
  const toggle = element('input', 'task-toggle')
  toggle.type = 'checkbox'
  toggle.checked = task.completed
  toggle.setAttribute(
    'aria-label',
    `${task.completed ? 'Mark incomplete' : 'Complete'}: ${task.title}`
  )
  toggle.addEventListener('change', async () => {
    toggle.disabled = true
    if (!(await action(() => state.store.update(task.id, { completed: toggle.checked })))) {
      toggle.checked = task.completed
      toggle.disabled = false
    }
  })
  const content = element('div', 'task-content')
  content.append(element('p', 'task-name', task.title))
  const meta = element('div', 'task-meta')
  meta.append(
    element(
      'span',
      `priority priority-${task.priority}`,
      `${priorityNames[task.priority] || 'Medium'} priority`
    )
  )
  if (task.due_date) {
    const due = element(
      'time',
      !task.completed && task.due_date < today() ? 'due-overdue' : '',
      dateLabel(task.due_date)
    )
    due.dateTime = task.due_date
    meta.append(due)
  }
  content.append(meta)
  const actions = element('div', 'task-actions')
  actions.append(
    iconButton(`Edit: ${task.title}`, 'edit', () => openEditor(task)),
    iconButton(`Delete: ${task.title}`, 'delete', async (event) => {
      event.currentTarget.disabled = true
      if (!(await action(() => state.store.remove(task.id))))
        event.target.closest('button').disabled = false
    })
  )
  row.append(toggle, content, actions)
  return row
}

function render() {
  const done = state.tasks.filter((task) => task.completed).length
  const active = state.tasks.length - done
  $('task-count').textContent = String(state.tasks.length)
  $('all-count').textContent = String(state.tasks.length)
  $('active-count').textContent = String(active)
  $('done-count').textContent = String(done)
  $('progress-label').textContent = state.tasks.length
    ? `${done} of ${state.tasks.length} done`
    : ''
  const tasks = state.tasks.filter(
    (task) =>
      state.filter === 'all' || (state.filter === 'completed' ? task.completed : !task.completed)
  )
  tasks.sort((a, b) => {
    if (state.sort === 'priority') return priorityOrder[a.priority] - priorityOrder[b.priority]
    if (state.sort === 'due') return (a.due_date || '9999').localeCompare(b.due_date || '9999')
    return b.created_at.localeCompare(a.created_at)
  })
  $('task-list').replaceChildren(...tasks.map(taskRow))
  $('empty-state').hidden = tasks.length > 0
  $('empty-title').textContent =
    state.filter === 'completed'
      ? 'Small wins start here.'
      : state.filter === 'active' && state.tasks.length
        ? 'Look at all that headspace.'
        : 'A fresh little start.'
  $('empty-description').textContent =
    state.filter === 'completed'
      ? 'Check off a task and celebrate a little progress.'
      : state.filter === 'active' && state.tasks.length
        ? 'You’re all caught up. Take a breath, you’ve earned it.'
        : 'Drop your first thought above. Your brain will thank you.'
  const session = state.store.session()
  $('mode-label').textContent =
    session.mode === 'local'
      ? 'Local demo'
      : session.mode === 'guest'
        ? 'Guest workspace'
        : session.email || 'Your workspace'
  $('account-button').textContent =
    session.mode === 'local'
      ? 'Sign in ↗'
      : session.mode === 'guest'
        ? 'Save your account ↗'
        : 'Your account ↗'
  $('storage-note').textContent =
    session.mode === 'local'
      ? 'Local demo · Saved in this browser. Sign in for your own synced workspace.'
      : session.mode === 'guest'
        ? 'Guest workspace · Create an account to keep access to your tasks.'
        : 'Your own headspace · Tasks sync securely to your account.'
  $('use-ai').disabled = !session.ai
  document.querySelector('.ai-option').hidden = !session.ai
  if (!session.ai) $('use-ai').checked = false
  $('ai-caption').textContent = session.ai
    ? 'Sends your text to AI · review before adding'
    : 'AI isn’t configured · one task per line works great'
  updateSubmit()
}

async function refresh() {
  if (!state.store) return
  const identity = state.store.session().identity
  if (state.identity !== identity) {
    state.identity = identity
    state.epoch++
    state.tasks = []
    state.editId = null
    state.filter = 'all'
    state.sort = 'newest'
    state.pending = false
    document.querySelectorAll('dialog[open]').forEach((dialog) => dialog.close())
    ;['composer', 'edit-form', 'preview-form', 'auth-form'].forEach((id) => $(id).reset())
    ;['thoughts', 'edit-title', 'edit-date', 'email', 'password'].forEach((id) => {
      $(id).value = ''
    })
    $('preview-list').replaceChildren()
    document.querySelectorAll('.form-error').forEach((error) => {
      error.textContent = ''
      error.hidden = true
    })
    document.querySelectorAll('[data-filter]').forEach((button) => {
      const active = button.dataset.filter === 'all'
      button.classList.toggle('active', active)
      button.setAttribute('aria-pressed', String(active))
    })
    $('sort').value = 'newest'
    $('add-button').disabled = false
    notice('')
    render()
  }
  const refreshId = ++state.refreshId
  let tasks
  try {
    tasks = await state.store.list()
  } catch (error) {
    if (refreshId !== state.refreshId || state.store.session().identity !== identity) return
    throw error
  }
  if (refreshId !== state.refreshId) return
  state.tasks = tasks
  render()
}

function updateSubmit() {
  $('add-button').replaceChildren(
    element('span', '', $('use-ai').checked ? '✧' : '+'),
    document.createTextNode($('use-ai').checked ? 'Preview with AI' : 'Add task')
  )
}

function validateTasks(tasks) {
  if (!tasks.length) throw new Error('Add a thought first. One task per line works best.')
  if (tasks.length > 20) throw new Error('A little at a time: please add up to 20 tasks at once.')
  if (tasks.some((task) => !task.title.trim() || task.title.length > 200))
    throw new Error('Keep each task between 1 and 200 characters.')
  return tasks
}

function openEditor(task) {
  state.editId = task.id
  $('edit-title').value = task.title
  $('edit-date').value = task.due_date || ''
  $('edit-priority').value = task.priority
  $('edit-error').hidden = true
  $('edit-dialog').showModal()
}

function previewField(labelText, input) {
  const label = element('label', '', labelText)
  label.append(input)
  return label
}

function showPreview(tasks) {
  $('preview-list').replaceChildren()
  tasks.forEach((task, index) => {
    const item = element('div', 'preview-item')
    const head = element('div', 'preview-item-head')
    const title = element('input')
    title.type = 'text'
    title.value = task.title
    title.maxLength = 200
    title.required = true
    title.dataset.field = 'title'
    const remove = iconButton(`Remove suggestion ${index + 1}`, 'delete', () => item.remove())
    head.append(previewField(`Task ${index + 1}`, title), remove)
    const options = element('div', 'edit-options')
    const date = element('input')
    date.type = 'date'
    date.value = task.due_date || ''
    date.dataset.field = 'due_date'
    const priority = element('select')
    priority.dataset.field = 'priority'
    Object.entries(priorityNames).forEach(([value, name]) => {
      const option = element('option', '', name)
      option.value = value
      priority.append(option)
    })
    priority.value = priorityNames[task.priority] ? task.priority : 'medium'
    options.append(previewField('Due date', date), previewField('Priority', priority))
    item.append(head, options)
    $('preview-list').append(item)
  })
  $('preview-error').hidden = true
  $('preview-dialog').showModal()
}

$('use-ai').addEventListener('change', updateSubmit)
$('composer').addEventListener('submit', async (event) => {
  event.preventDefault()
  if (state.pending || !state.store) return
  const text = $('thoughts').value.trim()
  if (!text) return
  state.pending = true
  const epoch = state.epoch
  $('add-button').disabled = true
  try {
    notice('')
    if ($('use-ai').checked) {
      $('add-button').textContent = 'Making some space…'
      const suggestions = validateTasks(await state.store.suggest(text))
      if (epoch !== state.epoch) return
      showPreview(suggestions)
    } else {
      const tasks = validateTasks(
        text
          .split(/\r?\n/)
          .map((title) => title.trim())
          .filter(Boolean)
          .map((title) => ({
            title,
            due_date: $('due-date').value || null,
            priority: $('priority').value,
          }))
      )
      await state.store.add(tasks)
      if (epoch !== state.epoch) return
      $('thoughts').value = ''
      notice(
        `${tasks.length === 1 ? 'One thought' : `${tasks.length} thoughts`} out of your head. A little more room to breathe.`
      )
      await refresh()
      $('thoughts').focus()
    }
  } catch (error) {
    if (epoch === state.epoch) notice(errorText(error), true)
  } finally {
    if (epoch === state.epoch) {
      state.pending = false
      $('add-button').disabled = false
      updateSubmit()
    }
  }
})
$('thoughts').addEventListener('keydown', (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
    event.preventDefault()
    $('composer').requestSubmit()
  }
})
$('today-label').textContent = new Intl.DateTimeFormat(undefined, {
  weekday: 'long',
  month: 'long',
  day: 'numeric',
}).format(new Date())
$('today-label').dateTime = today()
if (!/Mac|iPhone|iPad/.test(navigator.platform)) $('shortcut-label').textContent = 'Ctrl'

document.querySelectorAll('[data-filter]').forEach((button) => {
  button.addEventListener('click', () => {
    state.filter = button.dataset.filter
    document.querySelectorAll('[data-filter]').forEach((filter) => {
      const active = filter === button
      filter.classList.toggle('active', active)
      filter.setAttribute('aria-pressed', String(active))
    })
    if (state.store) render()
  })
})
$('sort').addEventListener('change', () => {
  state.sort = $('sort').value
  if (state.store) render()
})
document
  .querySelectorAll('.close-dialog')
  .forEach((button) => button.addEventListener('click', () => button.closest('dialog').close()))
document.querySelectorAll('dialog').forEach((dialog) =>
  dialog.addEventListener('click', (event) => {
    if (event.target !== dialog) return
    const bounds = dialog.getBoundingClientRect()
    if (
      event.clientX < bounds.left ||
      event.clientX > bounds.right ||
      event.clientY < bounds.top ||
      event.clientY > bounds.bottom
    )
      dialog.close()
  })
)
$('edit-form').addEventListener('submit', async (event) => {
  event.preventDefault()
  const epoch = state.epoch
  const button = event.submitter
  button.disabled = true
  try {
    const title = $('edit-title').value.trim()
    validateTasks([{ title }])
    await state.store.update(state.editId, {
      title,
      due_date: $('edit-date').value || null,
      priority: $('edit-priority').value,
    })
    if (epoch !== state.epoch) return
    $('edit-dialog').close()
    await refresh()
  } catch (error) {
    if (epoch !== state.epoch) return
    $('edit-error').textContent = errorText(error)
    $('edit-error').hidden = false
  } finally {
    button.disabled = false
  }
})
$('preview-form').addEventListener('submit', async (event) => {
  event.preventDefault()
  const epoch = state.epoch
  const button = event.submitter
  button.disabled = true
  try {
    const tasks = validateTasks(
      [...$('preview-list').children].map((item) => ({
        title: item.querySelector('[data-field="title"]').value.trim(),
        due_date: item.querySelector('[data-field="due_date"]').value || null,
        priority: item.querySelector('[data-field="priority"]').value,
      }))
    )
    await state.store.add(tasks)
    if (epoch !== state.epoch) return
    $('preview-dialog').close()
    $('thoughts').value = ''
    notice('A small plan, a lighter mind. Your tasks are ready.')
    await refresh()
  } catch (error) {
    if (epoch !== state.epoch) return
    $('preview-error').textContent = errorText(error)
    $('preview-error').hidden = false
  } finally {
    button.disabled = false
  }
})

function openAccount() {
  if (!state.store) return
  const session = state.store.session()
  const signedIn = session.mode === 'user'
  $('auth-title').textContent = signedIn
    ? 'Your little thinking space.'
    : session.mode === 'guest'
      ? 'Keep your headspace.'
      : 'Take your headspace with you.'
  $('auth-description').textContent = signedIn
    ? `Signed in as ${session.email || 'your account'}. Your tasks sync across devices.`
    : session.mode === 'guest'
      ? 'Create an account to keep your guest tasks and access them from any device.'
      : session.configured
        ? 'Sign in to sync your tasks across devices. Local demo tasks stay in this browser.'
        : 'This is a local demo. Cloud sign in will be available when Supabase is configured. Your demo tasks stay in this browser.'
  $('auth-fields').hidden = signedIn || !session.configured
  $('signin-button').hidden = signedIn || !session.configured
  $('signup-button').hidden = signedIn || !session.configured
  $('guest-button').hidden = session.mode !== 'local' || !session.configured
  $('signout-button').hidden = session.mode === 'local'
  $('auth-form').querySelector('.dialog-divider').hidden =
    session.mode !== 'local' || !session.configured
  $('auth-form').querySelector('.small-print').hidden = signedIn || !session.configured
  $('signup-button').textContent =
    session.mode === 'guest' ? 'Create account & keep my tasks' : 'Create an account'
  $('email').required = !signedIn && session.configured
  $('password').required = !signedIn && session.configured
  $('auth-error').hidden = true
  $('auth-dialog').showModal()
}
$('account-button').addEventListener('click', openAccount)
async function authenticate(kind) {
  if (kind === 'signIn' || kind === 'signUp') {
    if (!$('auth-form').reportValidity()) return
  }
  const buttons = [...$('auth-form').querySelectorAll('button:not(.close-dialog)')]
  buttons.forEach((button) => {
    button.disabled = true
  })
  try {
    const result = await state.store[kind]($('email').value.trim(), $('password').value)
    $('password').value = ''
    if (result && typeof result === 'string') notice(result)
    else if (result?.message) notice(result.message)
    else
      notice(
        kind === 'signOut'
          ? 'Signed out. You’re back in the local demo.'
          : kind === 'signUp'
            ? 'Your account is ready. Check your email if confirmation is required.'
            : 'Welcome to your little thinking space.'
      )
    $('auth-dialog').close()
    await refresh()
  } catch (error) {
    $('auth-error').textContent = errorText(error)
    $('auth-error').hidden = false
  } finally {
    buttons.forEach((button) => {
      button.disabled = false
    })
  }
}
$('auth-form').addEventListener('submit', (event) => {
  event.preventDefault()
  authenticate('signIn')
})
$('signup-button').addEventListener('click', () => authenticate('signUp'))
$('guest-button').addEventListener('click', () => authenticate('guest'))
$('signout-button').addEventListener('click', () => authenticate('signOut'))

$('add-button').disabled = true
try {
  state.store = await connect(
    () => {
      refresh().catch((error) => notice(errorText(error), true))
    },
    (error) => notice(errorText(error), true)
  )
  await refresh()
  $('add-button').disabled = false
} catch (error) {
  notice(`We couldn’t open your workspace. ${errorText(error)} Reload the page to try again.`, true)
}
