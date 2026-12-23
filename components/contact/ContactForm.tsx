"use client";

import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { FacetGlyph } from "@/components/brand/WMark";
import { asText, deliver, MAIL, type Message } from "./deliver";

type Field = keyof Message;

const ORDER: readonly Field[] = ["name", "email", "message"];
const LABEL: Record<Field, string> = { name: "Name", email: "Email", message: "Message" };
const EMPTY: Message = { name: "", email: "", message: "" };
/** The draft outlives a reload, or a phone that drops the page while the email program is open. */
const DRAFT = "wm-letter";

const problem = (field: Field, value: string): string | undefined => {
  const text = value.trim();
  if (field === "message") return text ? undefined : "Please write your message.";
  if (field === "name") return text ? undefined : "Please enter your name.";
  if (!text) return "Please enter your email address.";
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(text) ? undefined : "Please check this email address.";
};

const fieldIn = (form: HTMLFormElement, f: Field) =>
  form.elements.namedItem(f) as HTMLInputElement | HTMLTextAreaElement;

export function ContactForm() {
  const [message, setMessage] = useState(EMPTY);
  /** Fields whose mistakes may be shown: after an attempt to send, or on leaving an address that is not one. */
  const [checked, setChecked] = useState({ name: false, email: false, message: false });
  /** Set once the message has been handed over. `whole` is false when the visitor has to paste it. */
  const [handed, setHanded] = useState<{ whole: boolean } | null>(null);
  const [copied, setCopied] = useState(false);

  const form = useRef<HTMLFormElement>(null);
  const ready = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    // Without the script the browser checks the fields itself.
    const el = form.current!;
    el.noValidate = true;
    // Whatever was typed before the script arrived wins over the draft.
    const id = requestAnimationFrame(() => {
      let draft: Partial<Message> = {};
      try {
        draft = JSON.parse(sessionStorage.getItem(DRAFT) ?? "{}");
      } catch {}
      setMessage((now) => {
        const next = { ...now };
        for (const f of ORDER) next[f] = now[f] || fieldIn(el, f).value || draft[f] || "";
        return next;
      });
    });
    return () => cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    if (message === EMPTY) return;
    try {
      sessionStorage.setItem(DRAFT, JSON.stringify(message));
    } catch {}
  }, [message]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const wrong = ORDER.find((f) => problem(f, message[f]));
    if (wrong) {
      setChecked({ name: true, email: true, message: true });
      fieldIn(form.current!, wrong).focus();
      return;
    }
    const result = await deliver(message);
    flushSync(() => setHanded(result));
    ready.current?.focus();
  };

  const edit = () => {
    flushSync(() => setHanded(null));
    const area = fieldIn(form.current!, "message");
    area.focus();
    area.setSelectionRange(area.value.length, area.value.length);
    return area;
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(asText(message));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      // No clipboard access: go back to the message, selected and ready to be copied by hand.
      edit().select();
    }
  };

  const stone = (f: Field, write: React.ReactNode) => {
    const wrong = checked[f] ? problem(f, message[f]) : undefined;
    return (
      <div className={`wm-ct-stone wm-ct-stone--${f}`} data-state={wrong ? "wrong" : problem(f, message[f]) ? undefined : "right"}>
        <div className="wm-ct-top">
          <label htmlFor={`wm-ct-${f}`} className="wm-label wm-ct-label">
            <FacetGlyph f={2} />
            {LABEL[f]}
          </label>
          <p id={`wm-ct-${f}-note`} className="wm-ct-note" aria-live="polite">
            {wrong}
          </p>
        </div>
        {write}
      </div>
    );
  };

  /** What the three fields have in common. */
  const field = (f: Field) => ({
    id: `wm-ct-${f}`,
    name: f,
    value: message[f],
    className: "wm-ct-in",
    required: true,
    "aria-invalid": (checked[f] && !!problem(f, message[f])) || undefined,
    "aria-describedby": `wm-ct-${f}-note`,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const { value } = e.target;
      setMessage((now) => ({ ...now, [f]: value }));
    },
    onBlur: () => {
      if (message[f].trim()) setChecked((c) => ({ ...c, [f]: true }));
    },
  });

  /** Enter goes on to the next field instead of sending a message that is not finished. */
  const goOn = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const next = e.currentTarget.name === "name" ? "email" : "message";
    if (e.key !== "Enter" || !problem(next, message[next])) return;
    e.preventDefault();
    fieldIn(e.currentTarget.form!, next).focus();
  };

  return (
    <form
      ref={form}
      className="wm-ct-form"
      aria-labelledby="wm-ct-h"
      action={`mailto:${MAIL}`}
      method="post"
      encType="text/plain"
      data-handed={!!handed || undefined}
      onSubmit={submit}
    >
      <div className="wm-ct-stones" inert={!!handed}>
        {stone(
          "name",
          <input
            {...field("name")}
            type="text"
            // The header's button leads here, and SmoothScroll takes a target without one out of the tab order.
            tabIndex={0}
            dir="auto"
            autoComplete="name"
            autoCapitalize="words"
            enterKeyHint="next"
            onKeyDown={goOn}
          />,
        )}
        {stone(
          "email",
          <input
            {...field("email")}
            type="email"
            inputMode="email"
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            enterKeyHint="next"
            onKeyDown={goOn}
          />,
        )}
        {stone("message", <textarea {...field("message")} dir="auto" enterKeyHint="enter" data-lenis-prevent />)}
        <div className="wm-ct-stone wm-ct-stone--send">
          <button type="submit" className="wm-ct-send" aria-describedby="wm-ct-send-note">
            Send
            <svg viewBox="0 0 12 12" width="15" height="15" className="wm-row__arrow" aria-hidden="true">
              <path d="M1 6 H11 M7 2 L11 6 L7 10" fill="none" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          </button>
          <p id="wm-ct-send-note" className="wm-ct-send__note">
            Opens in your email app, ready to send.
          </p>
        </div>
      </div>

      <div className="wm-ct-ready" inert={!handed}>
        <h2 ref={ready} tabIndex={-1} className="wm-display wm-ct-ready__h">
          Your email is ready to send
        </h2>
        <p className="wm-ct-ready__text">
          {handed?.whole === false
            ? "Your message is too long to pass on by itself. Copy it, paste it into the email that opens, and send it to "
            : "Your email program should open with it now. Press send there. If nothing opens, copy the message and send it to "}
          <a href={`mailto:${MAIL}`}>{MAIL}</a>.
        </p>
        <button type="button" className="wm-btn wm-btn--lg wm-btn--light" onClick={copy}>
          <span className="wm-btn__label" aria-live="polite">
            {copied ? "Message copied" : "Copy message"}
          </span>
        </button>
        <button type="button" className="wm-copy" onClick={edit}>
          Edit message
        </button>
      </div>
    </form>
  );
}
