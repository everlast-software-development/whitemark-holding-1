export const MAIL = "info@whitemarktrading.com";

export interface Message {
  name: string;
  email: string;
  message: string;
}

/** The letter as plain text: the message, signed with the name and the address to answer to. */
export const asText = ({ name, email, message }: Message) => `${message.trim()}\n\n${name.trim()}\n${email.trim()}`;

/** Browsers on Windows drop a mailto address longer than 2048 characters without a word. */
const LIMIT = 2000;

/**
 * Delivers a valid message. There is no mail server yet, so it opens the visitor's own email program
 * with everything filled in; nobody can know whether that program really opened. A message too long
 * for that opens an empty email, and the answer is `whole: false`: the visitor has to paste the text.
 *
 * To send for real, post `letter` to an endpoint here and throw when it fails.
 */
export async function deliver(letter: Message): Promise<{ whole: boolean }> {
  const address = `mailto:${MAIL}?subject=${encodeURIComponent(`Message from ${letter.name.trim()}`)}`;
  // Email wants its line breaks as CR LF.
  const full = `${address}&body=${encodeURIComponent(asText(letter).replace(/\r?\n/g, "\r\n"))}`;
  const whole = full.length <= LIMIT;
  window.location.href = whole ? full : address;
  return { whole };
}
