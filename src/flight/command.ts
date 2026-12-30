/**
 * Two steps for anything that reaches the craft: a finger on the screen arms the command, a finger on a key sends it.
 * SpaceX's team describes the same split, "physical Execute and Cancel buttons on the control panel for most commands
 * that you can initiate from the displays", and NASA-STD-3001 asks for two independent actions.
 *
 * One command waits at a time, for the whole page. Arming a second lets the first one go.
 */
export interface Armable {
  armed: boolean;
  confirm(): void;
  release(): void;
}

/** Long enough to look down at the keys and read them, short enough that nobody finds an old command still waiting. */
export const ARMED_FOR = 30_000;

let waiting: Armable | undefined;
let timer: ReturnType<typeof setTimeout> | undefined;

const changed = () => {
  if (typeof document !== 'undefined') document.dispatchEvent(new CustomEvent('spx-armed', { detail: { armed: waiting !== undefined } }));
};

const clear = () => {
  const command = waiting;
  waiting = undefined;
  clearTimeout(timer);
  changed();
  return command;
};

/** Makes a command wait for Execute. `spx-button` calls it for you. Arming the one that already waits changes nothing. */
export const arm = (command: Armable): void => {
  if (waiting === command) return;
  clear()?.release();
  waiting = command;
  command.armed = true;
  timer = setTimeout(cancel, ARMED_FOR);
  changed();
};

/** Lets one command go, if it is the one waiting. */
export const disarm = (command: Armable): void => {
  if (waiting === command) clear()?.release();
};

/** Sends whatever is waiting. `spx-key` with `action="execute"` calls it. Returns false when nothing was. */
export const execute = (): boolean => {
  const command = clear();
  command?.confirm();
  return command !== undefined;
};

/** Lets go of whatever is waiting. `spx-key` with `action="cancel"` calls it. */
export const cancel = (): boolean => {
  const command = clear();
  command?.release();
  return command !== undefined;
};

/** True while a command waits. A `spx-armed` event on the document says when it changes. */
export const isArmed = (): boolean => waiting !== undefined;
