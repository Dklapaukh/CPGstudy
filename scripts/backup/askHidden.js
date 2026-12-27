/*
 * Asks for a password in the window without showing it: no letters and no stars. Pasting works.
 * No dependencies.
 */

const ENTER = /[\r\n]/;
const CTRL_C = '\u0003';
const BACKSPACE = ['\u0008', '\u007f'];

/** The typed text after one more key or paste; null when Ctrl+C was pressed. */
export function typeInto(text, keys) {
  if (keys.includes(CTRL_C)) return null;
  // Array.from takes an emoji or a letter with its accent as one.
  return Array.from(keys).reduce((typed, key) => {
    if (BACKSPACE.includes(key)) return Array.from(typed).slice(0, -1).join('');
    return key < ' ' ? typed : typed + key;
  }, text);
}

/** Asks and waits for Enter; returns what was typed. Throws when stopped or left empty. */
export function askHidden(question) {
  const { stdin, stdout } = process;
  if (!stdin.isTTY) throw new Error('Open this in its own window, so passwords can be typed.');
  stdout.write(question);
  stdin.setRawMode(true);
  stdin.setEncoding('utf8');
  stdin.resume();
  return new Promise((resolve, reject) => {
    let text = '';
    const finish = (error) => {
      stdin.off('data', onKeys);
      stdin.setRawMode(false);
      stdin.pause();
      stdout.write('\n');
      if (error) reject(error);
      else resolve(text);
    };
    const onKeys = (keys) => {
      const [line] = keys.split(ENTER);
      text = typeInto(text, line);
      if (text === null) finish(new Error('Stopped.'));
      else if (ENTER.test(keys)) finish(text ? null : new Error('Nothing was typed.'));
    };
    stdin.on('data', onKeys);
  });
}
