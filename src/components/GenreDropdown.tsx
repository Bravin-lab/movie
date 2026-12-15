import React, { useState } from "react";
import { inputClass } from "@/components/ui";

export default function SupportFeedback() {
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatus("sending");
    setError(null);

    try {
      const response = await fetch("/api/support-feedback", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, message }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to send feedback");
      }

      setStatus("success");
      setEmail("");
      setMessage("");
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Failed to send feedback");
      }
      setStatus("error");
    }
  };

  return (
    <section>
      <h2 className="mb-6 text-xl font-semibold">Support &amp; Feedback</h2>
      {status === "success" && (
        <div role="status" className="mb-6 rounded-lg border border-green-500/30 bg-green-500/10 p-4 text-center text-green-400">
          Thank you for your feedback!
        </div>
      )}
      {error && (
        <div role="alert" className="mb-6 rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-center text-red-400">
          {error}
        </div>
      )}
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label htmlFor="email" className="mb-2 block text-sm font-medium text-zinc-300">
            Email (optional)
          </label>
          <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} placeholder="Your email address" />
        </div>
        <div>
          <label htmlFor="message" className="mb-2 block text-sm font-medium text-zinc-300">
            Message
          </label>
          <textarea
            id="message"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            required
            rows={5}
            className={`${inputClass} resize-none`}
            placeholder="Describe your issue or suggestion"
          />
        </div>
        <button
          type="submit"
          disabled={status === "sending"}
          className="flex h-12 w-full items-center justify-center rounded-lg bg-red-600 font-semibold text-white transition hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {status === "sending" ? "Sending..." : "Send Feedback"}
        </button>
      </form>
    </section>
  );
}
