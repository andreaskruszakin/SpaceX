// The React page of docs/START.md, in a real app. `tsc -p tests/frameworks` checks its types and frameworks.spec.ts runs it.
import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import 'spacex-unofficial-design-system';
import type {} from 'spacex-unofficial-design-system/react';

const App = () => {
  const [trim, setTrim] = useState(0);
  const [sent, setSent] = useState(0);
  const [screen, setScreen] = useState('orbit');
  return (
    <>
      <spx-gauge label="Cabin" unit="psia" value={14.7 + trim / 10} min={0} max={20} warningLow={12} cautionLow={13.9} />
      <spx-stepper label="Trim" value={trim} max={3} onupdate={(event) => setTrim(event.detail.value)} />
      <spx-button kind="command" onexecute={() => setSent(sent + 1)}>
        Burn
      </spx-button>
      <spx-keys label="Commands">
        <spx-key action="execute" label="Execute" />
      </spx-keys>
      <spx-bar value={screen} onupdate={(event) => (event.detail.value === 'settings' ? event.preventDefault() : setScreen(event.detail.value))}>
        <spx-tab value="orbit" icon="orbit" label="Orbit" />
        <spx-tab value="vehicle" icon="vehicle" label="Vehicle" />
        <spx-tab value="settings" icon="settings" label="Settings" />
      </spx-bar>
      {/* @ts-expect-error There is no kind called danger. */}
      <spx-button kind="danger">Never drawn as anything special</spx-button>
      <output>{JSON.stringify({ trim, sent, screen })}</output>
    </>
  );
};

createRoot(document.querySelector('#stage')!).render(<App />);
