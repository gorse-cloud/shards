import { createApp } from 'vue'
import 'bootstrap/dist/css/bootstrap.css'
import '@gorse/shards-ui/dist/css/shards.css'
import ShardsVue from '@gorse/shards-vue/src/index.js'
import App from './App.vue'
import pages from './.generated/pages.json'
import './style.css'

const path = location.pathname.replace(/^\/|\/$/g, '') || 'getting-started'
const page = pages.find(item => item.path === path)
if (page) {
  document.title = `${page.label} - Shards Vue`
  const content = await import(`./.generated/${page.name}.js`)
  const app = createApp(App, { pages, page, content }).use(ShardsVue)
  // Static docgen cannot resolve props assembled with object spreads or factories.
  for (const entry of content.api) {
    const component = app.component(entry.name.replace(/-(\w)/g, (_, c) => c.toUpperCase()))
    if (!component) continue
    entry.props = Object.entries(component.props ?? {}).map(([name, prop]) => {
      const doc = entry.props?.find(item => item.name === name)
      const types = [prop.type ?? prop].flat().map(type => type.name).filter(Boolean)
      return {
        name, required: prop.required, description: doc?.description,
        type: types.join(' | ') || doc?.type?.name,
        defaultValue: doc?.defaultValue?.value ?? JSON.stringify(prop.default)
      }
    })
    if (Array.isArray(component.emits)) {
      entry.events = component.emits.map(name => entry.events?.find(event => event.name === name) ?? { name })
    }
  }
  app.mount('#app')
  document.querySelector('[aria-current]')?.scrollIntoView({ block: 'nearest' })
  document.getElementById(location.hash.slice(1))?.scrollIntoView()
} else {
  location.replace('/getting-started/')
}