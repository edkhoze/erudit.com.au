/**
 * Sends contact messages to FormWit (https://formwit.com), which emails them on.
 * The endpoint is public by design: it is what an HTML form's `action` would point at.
 * Spam protection: the hidden `botcheck` field (honeypot); FormWit flags any message that fills it.
 * Notifications and the destination inbox are set in the FormWit dashboard, not here.
 */
export const FORMWIT_ENDPOINT = "https://app.formwit.com/api/s/01a24f57-a10f-7000-bb1e-f418e15ac7cc";

/** Name of the hidden honeypot field. Must match the field name set in FormWit. */
export const HONEYPOT_FIELD = "botcheck";

/** Where a message was sent from, so replies can tell the website and the game apart. */
export type ContactSource = "website" | "game";

export interface ContactMessage {
  name: string;
  email: string;
  message: string;
  source: ContactSource;
  /** The honeypot. Empty for people; bots tend to fill it. */
  botcheck?: string;
}

/** Posts a message. Resolves true when FormWit accepted it, false on any error. */
export async function sendContactMessage(msg: ContactMessage, fetchImpl: typeof fetch = fetch): Promise<boolean> {
  try {
    const res = await fetchImpl(FORMWIT_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        name: msg.name.trim(),
        email: msg.email.trim(),
        message: msg.message.trim(),
        source: msg.source,
        [HONEYPOT_FIELD]: msg.botcheck ?? "",
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}
