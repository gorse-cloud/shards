<script setup>
import { ref } from 'vue'

defineProps({ pages: Array, page: Object, content: Object })
const open = ref(false)
const kebab = name => name.replace(/[A-Z]/g, c => `-${c.toLowerCase()}`)
</script>

<template>
  <header class="docs-header">
    <button aria-label="Toggle navigation" :aria-expanded="open" @click="open = !open">☰</button>
    <a class="brand" href="/">Shards Vue</a>
    <span>Documentation</span>
    <a href="https://github.com/gorse-cloud/ui">GitHub ↗</a>
  </header>
  <nav class="docs-nav" :class="{ open }" aria-label="Documentation">
    <section v-for="group in ['markdown', 'components', 'directives']" :key="group">
      <strong v-if="group !== 'markdown'">{{ group }}</strong>
      <a v-for="item in pages.filter(p => p.group === group)" :key="item.path"
         :href="`/${item.path}/`" :aria-current="item.path === page.path ? 'page' : null">
        {{ item.label }}
      </a>
    </section>
  </nav>
  <main class="docs-main" @click="open = false">
    <article>
      <template v-for="(block, i) in content.blocks" :key="i">
        <div v-if="content.demos[i]" class="example" :class="block.container">
          <component :is="content.demos[i]" />
        </div>
        <div class="prose" v-html="block.html"></div>
      </template>
      <section v-for="(component, i) in content.api" :key="component.name" class="prose">
        <h2 v-if="i === 0">Component Reference</h2>
        <h2 v-if="i === 1">Subcomponents</h2>
        <h3><code>&lt;{{ component.name }}&gt;</code></h3>
        <template v-if="component.props?.length">
          <h4>Props</h4>
          <div class="table-responsive">
            <table class="table">
              <thead><tr><th>Prop</th><th>Description</th><th>Type</th><th>Default</th><th>Required</th></tr></thead>
              <tbody>
                <tr v-for="prop in component.props" :key="prop.name">
                  <td><code>:{{ kebab(prop.name) }}</code></td>
                  <td>{{ prop.description }}</td><td>{{ prop.type }}</td>
                  <td>{{ prop.defaultValue ?? '—' }}</td><td>{{ prop.required ? 'True' : 'False' }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </template>
        <template v-for="kind in ['events', 'slots']" :key="kind">
          <template v-if="component[kind]?.length">
            <h4 class="text-capitalize">{{ kind }}</h4>
            <table class="table">
              <thead><tr><th>{{ kind === 'events' ? 'Event' : 'Slot' }}</th><th>Description</th></tr></thead>
              <tbody><tr v-for="item in component[kind]" :key="item.name">
                <td><code>{{ kind === 'events' ? '@' : '#' }}{{ item.name }}</code></td>
                <td>{{ item.description }}</td>
              </tr></tbody>
            </table>
          </template>
        </template>
      </section>
    </article>
  </main>
</template>