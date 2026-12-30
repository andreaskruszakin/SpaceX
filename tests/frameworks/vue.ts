// The Vue page of docs/START.md. The template is compiled in the browser with the same setting the guide gives to Vite.
import { createApp, ref } from 'vue/dist/vue.esm-bundler.js';
import 'spacex-unofficial-design-system';

const app = createApp({
  setup: () => ({ trim: ref(0), sent: ref(0), screen: ref('orbit') }),
  template: `
    <spx-gauge label="Cabin" unit="psia" :value="14.7 + trim / 10" min="0" max="20" warning-low="12" caution-low="13.9"></spx-gauge>
    <spx-stepper label="Trim" :value="trim" max="3" @update="trim = $event.detail.value"></spx-stepper>
    <spx-button kind="command" @execute="sent++">Burn</spx-button>
    <spx-keys label="Commands"><spx-key action="execute" label="Execute"></spx-key></spx-keys>
    <spx-bar :value="screen" @update="$event.detail.value === 'settings' ? $event.preventDefault() : (screen = $event.detail.value)">
      <spx-tab value="orbit" icon="orbit" label="Orbit"></spx-tab>
      <spx-tab value="vehicle" icon="vehicle" label="Vehicle"></spx-tab>
      <spx-tab value="settings" icon="settings" label="Settings"></spx-tab>
    </spx-bar>
    <output>{{ JSON.stringify({ trim, sent, screen }) }}</output>`,
});
app.config.compilerOptions.isCustomElement = (tag: string) => tag.startsWith('spx-');
app.mount('#stage');
