/* Saves a page made by the app (myData.js) as a file on this phone or computer. No dependencies. */
const FORGET_AFTER_MS = 60000; // long enough for a slow phone to have saved it

/** Downloads `html` as `fileName`. */
export function downloadPage(fileName, html) {
  const address = URL.createObjectURL(new Blob([html], { type: 'text/html' }));
  const link = document.createElement('a');
  link.href = address;
  link.download = fileName;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(address), FORGET_AFTER_MS);
}
