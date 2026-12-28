/*
 * Locks a backup with a passphrase and opens it again (docs/backups.md). The text is squeezed (gzip),
 * then locked with AES-256-GCM, which also shows if a file was damaged or changed. The key is worked
 * out from the passphrase with scrypt, slow on purpose, so guessing passphrases is slow too.
 * The file: a name line, then salt, one-time number (iv), seal (tag) and the locked text.
 * Depends on node: modules only.
 */
import { createCipheriv, createDecipheriv, randomBytes, scryptSync } from 'node:crypto';
import { gunzipSync, gzipSync } from 'node:zlib';

const NAME_LINE = Buffer.from('UP-TO-SCRATCH-BACKUP-1\n');
const SALT_BYTES = 16;
const IV_BYTES = 12;
const TAG_BYTES = 16;
const KEY_BYTES = 32;
const CIPHER = 'aes-256-gcm';
// About 128 MB and half a second for each guess at the passphrase.
const SCRYPT_COST = { N: 2 ** 17, r: 8, p: 1, maxmem: 256 * 1024 * 1024 };

/** The key for a passphrase. The same letters typed on another keyboard give the same key. */
const keyFrom = (passphrase, salt) =>
  scryptSync(passphrase.normalize('NFKC'), salt, KEY_BYTES, SCRYPT_COST);

/** Locks text with the passphrase; returns the file's bytes, different every time. */
export function lock(text, passphrase) {
  const salt = randomBytes(SALT_BYTES);
  const iv = randomBytes(IV_BYTES);
  const cipher = createCipheriv(CIPHER, keyFrom(passphrase, salt), iv);
  cipher.setAAD(NAME_LINE);
  const locked = Buffer.concat([cipher.update(gzipSync(text)), cipher.final()]);
  return Buffer.concat([NAME_LINE, salt, iv, cipher.getAuthTag(), locked]);
}

/** Opens a file's bytes; returns the text. Throws on another kind of file or a wrong passphrase. */
export function unlock(file, passphrase) {
  if (!file.subarray(0, NAME_LINE.length).equals(NAME_LINE)) {
    throw new Error('This is not an Up to Scratch backup.');
  }
  let position = NAME_LINE.length;
  const take = (length) => file.subarray(position, (position += length));
  const salt = take(SALT_BYTES);
  const iv = take(IV_BYTES);
  const tag = take(TAG_BYTES);
  if (tag.length < TAG_BYTES) throw new Error('This backup is cut short.');
  const decipher = createDecipheriv(CIPHER, keyFrom(passphrase, salt), iv, {
    authTagLength: TAG_BYTES,
  });
  decipher.setAAD(NAME_LINE);
  decipher.setAuthTag(tag);
  try {
    const squeezed = Buffer.concat([decipher.update(file.subarray(position)), decipher.final()]);
    return gunzipSync(squeezed).toString('utf8');
  } catch {
    // The seal cannot tell the two apart, so neither can the message.
    throw new Error('The passphrase is wrong, or the file is damaged.');
  }
}
