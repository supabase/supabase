const storageKey = 'brain-dump.tasks.v1'
const priorities = new Set(['low', 'medium', 'high'])

function dateOffset(days) {
  const date = new Date()
  date.setDate(date.getDate() + days)
  return localDate(date)
}

function localDate(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

function taskInput(value) {
  if (
    !value ||
    typeof value.title !== 'string' ||
    !value.title.trim() ||
    value.title.trim().length > 200
  ) {
    throw new Error('Give each task a title between 1 and 200 characters.')
  }
  const due_date = value.due_date ?? null
  if (
    due_date !== null &&
    (typeof due_date !== 'string' ||
      !/^\d{4}-\d{2}-\d{2}$/.test(due_date) ||
      !Number.isFinite(Date.parse(due_date)) ||
      new Date(due_date).toISOString().slice(0, 10) !== due_date)
  ) {
    throw new Error('Choose a valid due date.')
  }
  const priority = value.priority ?? 'medium'
  if (!priorities.has(priority)) throw new Error('Choose a low, medium, or high priority.')
  return { title: value.title.trim(), due_date, priority }
}

function demoTasks() {
  return [
    { title: 'Send the proposal to Maya', priority: 'high', due_date: dateOffset(0) },
    { title: 'Book a table for Friday', priority: 'medium', due_date: dateOffset(2) },
    { title: 'Make time for a long walk', priority: 'low', due_date: null },
    { title: 'Pick up coffee beans', priority: 'medium', due_date: dateOffset(1) },
    { title: 'Clear a little space on the desk', priority: 'low', due_date: null, completed: true },
  ].map((task) => ({
    id: crypto.randomUUID(),
    created_at: new Date().toISOString(),
    completed: false,
    ...task,
  }))
}

export async function connect(onChange = () => {}, onError = () => {}) {
  let localTasks
  try {
    const saved = localStorage.getItem(storageKey)
    localTasks = saved === null ? demoTasks() : JSON.parse(saved)
    if (!Array.isArray(localTasks)) throw new Error('Invalid saved tasks')
    localTasks = localTasks.map((task) => {
      if (
        typeof task.id !== 'string' ||
        typeof task.created_at !== 'string' ||
        typeof task.completed !== 'boolean'
      )
        throw new Error('Invalid saved task')
      return {
        id: task.id,
        created_at: task.created_at,
        completed: task.completed,
        ...taskInput(task),
      }
    })
  } catch {
    localTasks = []
    onError('Saved tasks could not be read. You can still add tasks in this tab.')
  }
  const save = () => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(localTasks))
    } catch {
      onError('Browser storage is unavailable. Tasks will only last in this tab.')
    }
  }
  save()

  let config = { url: null, anonKey: null, ai: false }
  let client
  let current = null
  let channel
  let generation = 0
  let disposed = false
  let authSubscription
  let observedAuth = false
  let knownTaskIds = new Set()
  let subscriptionRevision = 0

  const notify = () => {
    if (!disposed) onChange()
  }
  const report = (error) => {
    if (!disposed) onError(error instanceof Error ? error.message : String(error))
  }
  const configured = () => Boolean(config.url && config.anonKey)
  const mode = () => (current ? (current.user.is_anonymous ? 'guest' : 'user') : 'local')
  const snapshot = () => ({ session: current, generation })
  const check = (state) => {
    if (
      disposed ||
      generation !== state.generation ||
      current?.user.id !== state.session?.user.id
    ) {
      throw new Error('Your account changed. Please try again.')
    }
  }

  async function setSession(session) {
    if (disposed) return
    if (
      current?.access_token === session?.access_token &&
      current?.user.id === session?.user.id &&
      current?.user.email === session?.user.email &&
      current?.user.is_anonymous === session?.user.is_anonymous
    )
      return
    const revision = ++subscriptionRevision
    const previousId = current?.user.id
    const previousMode = mode()
    current = session
    if (previousId !== session?.user.id || previousMode !== mode()) {
      generation++
      knownTaskIds = new Set()
    }
    const state = snapshot()
    notify()
    const previousChannel = channel
    channel = undefined
    if (previousChannel) await client.removeChannel(previousChannel)
    if (disposed || revision !== subscriptionRevision) return
    if (!session) return
    await client.realtime.setAuth(session.access_token)
    if (disposed || revision !== subscriptionRevision) return
    channel = client
      .channel(`brain-dump:${session.user.id}:${crypto.randomUUID()}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'brain_dump_tasks',
          filter: `user_id=eq.${session.user.id}`,
        },
        () => {
          if (state.generation === generation) notify()
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'brain_dump_tasks',
          filter: `user_id=eq.${session.user.id}`,
        },
        () => {
          if (state.generation === generation) notify()
        }
      )
      .on(
        'postgres_changes',
        { event: 'DELETE', schema: 'public', table: 'brain_dump_tasks' },
        (event) => {
          if (state.generation === generation && knownTaskIds.has(event.old.id)) notify()
        }
      )
      .subscribe((status) => {
        if (state.generation !== generation || disposed) return
        if (status === 'SUBSCRIBED') notify()
        if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT')
          report('Live sync is reconnecting. Your changes can still be saved.')
      })
  }

  const ready = (async () => {
    try {
      const response = await fetch('./api/config', { signal: AbortSignal.timeout(6000) })
      if (!response.ok) throw new Error('Cloud connection unavailable. Your local tasks are ready.')
      const value = await response.json()
      if (
        typeof value.url === 'string' &&
        typeof value.anonKey === 'string' &&
        value.url &&
        value.anonKey
      ) {
        config = {
          url: value.url.replace(/\/$/, ''),
          anonKey: value.anonKey,
          ai: value.ai === true,
        }
        notify()
        const { createClient } = await import('https://esm.sh/@supabase/supabase-js@2.104.1?bundle')
        if (disposed) return
        client = createClient(config.url, config.anonKey)
        const { data } = client.auth.onAuthStateChange((_event, session) => {
          observedAuth = true
          void setSession(session).catch(report)
        })
        authSubscription = data.subscription
        const { data: sessionData, error } = await client.auth.getSession()
        if (error) throw error
        if (!observedAuth) await setSession(sessionData.session)
      }
    } catch (error) {
      report(
        error instanceof TypeError
          ? 'Cloud connection unavailable. Your local tasks are ready.'
          : error
      )
    }
  })()

  async function auth() {
    await ready
    if (disposed) throw new Error('This task list has been closed.')
    if (!client)
      throw new Error(
        'Cloud sign-in is unavailable. Check the Supabase project settings; local tasks still work.'
      )
    return client.auth
  }

  async function request(state, suffix = '', options = {}) {
    check(state)
    const response = await fetch(`${config.url}/rest/v1/brain_dump_tasks${suffix}`, {
      signal: AbortSignal.timeout(15000),
      ...options,
      headers: {
        apikey: config.anonKey,
        Authorization: `Bearer ${state.session.access_token}`,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal',
        ...options.headers,
      },
    })
    check(state)
    if (!response.ok) {
      const body = await response.json().catch(() => ({}))
      throw new Error(
        body.message || 'Cloud tasks could not be saved. Check your connection and try again.'
      )
    }
    return response
  }

  const store = {
    session() {
      return {
        mode: mode(),
        identity: current?.user.id || null,
        email: current?.user.email || null,
        configured: configured(),
        ai: config.ai && mode() === 'user',
      }
    },
    async list() {
      const state = snapshot()
      if (!state.session) return localTasks.map((task) => ({ ...task }))
      const tasks = []
      let offset = 0
      while (true) {
        const response = await request(
          state,
          '?select=id,title,due_date,priority,completed,created_at&order=created_at.desc,id.desc',
          { headers: { Prefer: 'count=exact', Range: `${offset}-${offset + 499}` } }
        )
        const page = await response.json()
        check(state)
        tasks.push(...page)
        offset += page.length
        const total = response.headers.get('Content-Range')?.match(/\/(\d+)$/)?.[1]
        if (!page.length || (total !== undefined ? offset >= Number(total) : page.length < 500))
          break
      }
      knownTaskIds = new Set(tasks.map((task) => task.id))
      return tasks
    },
    async add(values) {
      if (!Array.isArray(values) || values.length < 1 || values.length > 20)
        throw new Error('Add between 1 and 20 tasks at a time.')
      const tasks = values.map(taskInput)
      const state = snapshot()
      if (state.session) {
        await request(state, '', {
          method: 'POST',
          body: JSON.stringify(tasks.map((task) => ({ ...task, user_id: state.session.user.id }))),
        })
      } else {
        localTasks.unshift(
          ...tasks.map((task) => ({
            ...task,
            id: crypto.randomUUID(),
            created_at: new Date().toISOString(),
            completed: false,
          }))
        )
        save()
      }
      notify()
    },
    async update(id, patch) {
      if (!patch || typeof patch !== 'object') throw new Error('Choose a change to save.')
      const state = snapshot()
      const allowed = ['title', 'due_date', 'priority', 'completed']
      if (Object.keys(patch).some((key) => !allowed.includes(key)))
        throw new Error('This task field cannot be changed.')
      const validated = taskInput({
        title: 'title' in patch ? patch.title : 'Task',
        due_date: patch.due_date,
        priority: patch.priority,
      })
      const changes = Object.fromEntries(
        Object.keys(patch).map((key) => [key, key === 'completed' ? patch[key] : validated[key]])
      )
      if ('completed' in changes && typeof changes.completed !== 'boolean')
        throw new Error('Choose a valid completion state.')
      if (state.session)
        await request(state, `?id=eq.${encodeURIComponent(id)}`, {
          method: 'PATCH',
          body: JSON.stringify(changes),
        })
      else {
        localTasks = localTasks.map((task) => (task.id === id ? { ...task, ...changes } : task))
        save()
      }
      notify()
    },
    async remove(id) {
      const state = snapshot()
      if (state.session)
        await request(state, `?id=eq.${encodeURIComponent(id)}`, { method: 'DELETE' })
      else {
        localTasks = localTasks.filter((task) => task.id !== id)
        save()
      }
      notify()
    },
    async signIn(email, password) {
      const service = await auth()
      const { data, error } = await service.signInWithPassword({ email: email.trim(), password })
      if (error) throw error
      await setSession(data.session)
    },
    async signUp(email, password) {
      const service = await auth()
      if (current?.user.is_anonymous) {
        const { data, error } = await service.updateUser({ email: email.trim(), password })
        if (error) throw error
        if (data.user.email_confirmed_at && !data.user.is_anonymous)
          return 'Account created. Your guest tasks are saved.'
        return 'Check your email to confirm your account and keep your guest tasks.'
      }
      const { data, error } = await service.signUp({ email: email.trim(), password })
      if (error) throw error
      if (data.session) await setSession(data.session)
      else return 'Check your email to confirm your account, then sign in.'
    },
    async guest() {
      const service = await auth()
      const { data, error } = await service.signInAnonymously()
      if (error)
        throw new Error(
          `Guest sign-in is unavailable. Enable anonymous sign-ins in Supabase Authentication, or create an account. ${error.message}`
        )
      await setSession(data.session)
    },
    async signOut() {
      const service = await auth()
      const { error } = await service.signOut({ scope: 'local' })
      if (error) throw error
      await setSession(null)
    },
    async suggest(text) {
      if (typeof text !== 'string' || !text.trim() || text.length > 3000)
        throw new Error('Enter between 1 and 3,000 characters to organize.')
      const state = snapshot()
      if (!config.ai || !state.session || state.session.user.is_anonymous)
        throw new Error('Sign in to an account with AI enabled to organize your notes.')
      const response = await fetch('./api/suggest', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${state.session.access_token}`,
        },
        body: JSON.stringify({ text: text.trim(), today: localDate() }),
      })
      check(state)
      const result = await response.json()
      if (!response.ok || result.error)
        throw new Error(result.error || 'Your notes could not be organized. Please try again.')
      if (!Array.isArray(result.tasks) || result.tasks.length < 1 || result.tasks.length > 20)
        throw new Error('AI returned an invalid task list. Please try again.')
      return result.tasks.map(taskInput)
    },
    async destroy() {
      disposed = true
      generation++
      authSubscription?.unsubscribe()
      if (channel) await client.removeChannel(channel)
      client?.auth.stopAutoRefresh()
    },
  }
  return store
}
