// The Vue page of docs/START.md. The template is compiled in the browser with the same setting the guide gives to Vite.
import { createApp, ref } from 'vue/dist/vue.esm-bundler.js';
import 'quietdark';

const app = createApp({
  setup: () => ({ trim: ref(0), sent: ref(0), screen: ref('orbit') }),
  template: `
    <qd-gauge label="Cabin" unit="psia" :value="14.7 + trim / 10" min="0" max="20" warning-low="12" caution-low="13.9"></qd-gauge>
    <qd-stepper label="Trim" :value="trim" max="3" @update="trim = $event.detail.value"></qd-stepper>
    <qd-button kind="command" @execute="sent++">Burn</qd-button>
    <qd-keys label="Commands"><qd-key action="execute" label="Execute"></qd-key></qd-keys>
    <qd-bar :value="screen" @update="$event.detail.value === 'settings' ? $event.preventDefault() : (screen = $event.detail.value)">
      <qd-tab value="orbit" icon="orbit" label="Orbit"></qd-tab>
      <qd-tab value="vehicle" icon="vehicle" label="Vehicle"></qd-tab>
      <qd-tab value="settings" icon="settings" label="Settings"></qd-tab>
    </qd-bar>
    <output>{{ JSON.stringify({ trim, sent, screen }) }}</output>`,
});
app.config.compilerOptions.isCustomElement = (tag: string) => tag.startsWith('qd-');
app.mount('#stage');
