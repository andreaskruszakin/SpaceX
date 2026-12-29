// The React page of docs/START.md, in a real app. `tsc -p tests/frameworks` checks its types and frameworks.spec.ts runs it.
import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import 'quietdark';
import type {} from 'quietdark/react';

const App = () => {
  const [trim, setTrim] = useState(0);
  const [sent, setSent] = useState(0);
  const [screen, setScreen] = useState('orbit');
  return (
    <>
      <qd-gauge label="Cabin" unit="psia" value={14.7 + trim / 10} min={0} max={20} warningLow={12} cautionLow={13.9} />
      <qd-stepper label="Trim" value={trim} max={3} onupdate={(event) => setTrim(event.detail.value)} />
      <qd-button kind="command" onexecute={() => setSent(sent + 1)}>
        Burn
      </qd-button>
      <qd-keys label="Commands">
        <qd-key action="execute" label="Execute" />
      </qd-keys>
      <qd-bar value={screen} onupdate={(event) => (event.detail.value === 'settings' ? event.preventDefault() : setScreen(event.detail.value))}>
        <qd-tab value="orbit" icon="orbit" label="Orbit" />
        <qd-tab value="vehicle" icon="vehicle" label="Vehicle" />
        <qd-tab value="settings" icon="settings" label="Settings" />
      </qd-bar>
      {/* @ts-expect-error There is no kind called danger. */}
      <qd-button kind="danger">Never drawn as anything special</qd-button>
      <output>{JSON.stringify({ trim, sent, screen })}</output>
    </>
  );
};

createRoot(document.querySelector('#stage')!).render(<App />);
