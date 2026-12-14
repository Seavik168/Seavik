"use client";

import { useState } from "react";
import { Send, Check, LoaderCircle } from "lucide-react";
import { playConfirmation, playSoftClick } from "../lib/sound";

const formUrl = "https://script.google.com/macros/s/AKfycbz68sln0VIOOVOegEYiQLJwTdLonmPHMzq8jqzWCaqdgUAG2-LWxJVuRaEM5HQl6ABH/exec";

export default function ContactForm() {
  const [status, setStatus] = useState("idle");

  const sending = status === "pending";
  const submitted = status === "submitted";

  async function send(event) {
    event.preventDefault();
    if (sending) return;
    playSoftClick();
    const form = event.currentTarget;
    const fields = Object.fromEntries(new FormData(form));
    if (Object.values(fields).some(value => !value.trim())) {
      setStatus("empty");
      return;
    }

    setStatus("pending");
    try {
      // The existing Apps Script accepts JSON text and returns an opaque response.
      await fetch(formUrl, {
        method: "POST",
        mode: "no-cors",
        body: JSON.stringify(fields),
      });
      form.reset();
      playConfirmation();
      setStatus("submitted");
    } catch {
      setStatus("error");
    }
  }

  return (
    <form className="message-form glass-panel" method="post" onSubmit={send} data-status={status}
      aria-label="Send a message" onInput={() => { if (!sending && status !== "idle") setStatus("idle"); }}>
      <label>Name
        <input name="name" autoComplete="name" placeholder="Your name" required readOnly={sending} />
      </label>
      <label>Email
        <input name="email" type="email" autoComplete="email" placeholder="you@example.com" required readOnly={sending} />
      </label>
      <label>Message
        <textarea name="message" rows={5} placeholder="What would you like to work on?" required readOnly={sending} />
      </label>
      <button className="action primary" disabled={sending} type="submit">
        {sending ? <>Sending… <LoaderCircle size={18} /></> :
          submitted ? <>Message submitted <Check size={19} /></> : <>Send message <Send size={17} /></>}
      </button>
      <p role="status">
        {status === "empty" && "Please fill in all three fields."}
        {status === "error" && "Couldn’t submit your message. Please try again or email me directly."}
        {submitted && "Thanks for getting in touch. Your message was submitted."}
      </p>
    </form>
  );
}
