const registered = []
const React = {
  createElement(type, props, ...children) {
    return { type, props, children }
  },
  useCallback(fn) { return fn },
  useEffect() {},
  useMemo(fn) { return fn() },
  useRef(value) { return { current: value } },
  useState(value) { return [value, () => {}] },
  useSyncExternalStore(_subscribe, getSnapshot) { return getSnapshot() },
}

const emptyList = () => ({
  subscribe() { return () => {} },
  getSnapshot() { return { ids: [], byId: {}, phase: 'ready', items: [] } },
})

const emptyBinding = () => ({
  subscribe() { return () => {} },
  getSnapshot() { return { key: undefined } },
})

const ctx = {
  effect(fn) { fn(); return () => {} },
  locale: {
    register() { return () => {} },
    bind() { return key => key },
  },
  slots: {
    inject(_name, callback) { callback(); return () => {} },
    register(options, component) { registered.push({ options, component }); return () => {} },
  },
  layout: { selectPanel() {} },
  get(name) {
    if (name === 'sessions') return { list: emptyList() }
    if (name === 'workspaces') return { list: emptyList() }
    if (name === 'uiSession') return { adapter: { current: emptyBinding() } }
    return undefined
  },
}

globalThis.window = {
  __ModuleLoader__: {
    load(definition) { globalThis.__loaded = definition },
  },
}

await import('../client.js?smoke=1')
const definition = globalThis.__loaded
if (!definition || !definition.factory) throw new Error('client module did not register')
const module = definition.factory((name) => {
  if (name === 'react') return React
  throw new Error('unexpected require: ' + name)
})
module.apply(ctx)

const sidebar = registered.find(item => item.options.name === 'sidebar.panellist')
const main = registered.find(item => item.options.name === 'main')
if (!sidebar || !main) throw new Error('missing slot registrations')
if (typeof sidebar.component !== 'function') throw new Error('sidebar icon is not a component')
if (typeof sidebar.options.label !== 'function') throw new Error('sidebar label is not a function')
if (typeof main.component !== 'function') throw new Error('main panel is not a component')

const icon = sidebar.component({ size: 16, active: true })
if (!icon || icon.type !== 'svg') throw new Error('sidebar icon did not render an svg')
let tree = main.component()
while (tree && typeof tree.type === 'function') tree = tree.type(tree.props)
if (!tree || tree.type !== 'div') throw new Error('main panel did not render a root div')
console.log('PASS: client module registration and loading tree')
