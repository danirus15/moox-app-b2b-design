"use client";

import { useState } from "react";
import PageHeader from "@/components/PageHeader";
import MooxBackground from "@/components/MooxBackground";

export default function FeedbackPage() {
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<{ subject?: string; message?: string }>({});
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const errs: typeof errors = {};
    if (!subject.trim()) errs.subject = "Subject is required";
    if (message.trim().length < 10) errs.message = "Message must be at least 10 characters";
    if (Object.keys(errs).length) {
      setErrors(errs);
      return;
    }
    setErrors({});
    setLoading(true);
    // TODO: kirim feedback ke API
    setTimeout(() => {
      setLoading(false);
      setSent(true);
    }, 900);
  }

  const header = (
    <PageHeader title="Feedback" />
  );

  if (sent) {
    return (
      <main className="min-h-full relative isolate bg-[#f3fbfa] dark:bg-[#050d26] pb-16">
      <MooxBackground />
        <div className="px-5 pt-12">
          {header}
          <div className="mt-20 flex flex-col items-center text-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#17a93a]/10">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-[#1ACED3] to-[#0b7a80] shadow-md">
                <svg viewBox="0 0 24 24" className="h-8 w-8 text-white" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 6 9 17l-5-5" />
                </svg>
              </span>
            </div>
            <h2 className="mt-6 text-2xl font-semibold text-ink">Thank you!</h2>
            <p className="mt-2 max-w-[18rem] text-sm text-ink/55">
              We&rsquo;ve received your feedback. The MOO team will review it soon.
            </p>
            <button
              type="button"
              onClick={() => {
                setSubject("");
                setMessage("");
                setSent(false);
              }}
              className="mt-8 rounded-full border border-line bg-card px-6 py-3 text-sm font-semibold text-ink"
            >
              Send more feedback
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-full relative isolate bg-[#f3fbfa] dark:bg-[#050d26] pb-16">
      <MooxBackground />
      <div className="px-5 pt-12">
        {header}

        <p className="mt-4 text-sm text-ink/55">
          Have a suggestion, complaint, or found an issue? Let us know.
        </p>

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-6">
          <div>
            <label className="mb-1 block text-sm font-semibold text-ink/70">Subject</label>
            <input
              value={subject}
              onChange={(e) => {
                setSubject(e.target.value);
                setErrors((p) => ({ ...p, subject: undefined }));
              }}
              placeholder="Summarize your feedback"
              className="w-full border-b-2 border-teal bg-transparent pb-3 pt-1 text-[22px] font-medium tracking-tight text-ink caret-teal outline-none transition placeholder:text-ink/25 focus:border-teal"
            />
            {errors.subject && <p className="mt-1.5 text-xs text-red-500">{errors.subject}</p>}
          </div>

          <div>
            <label className="mb-1 block text-sm font-semibold text-ink/70">Message</label>
            <textarea
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                setErrors((p) => ({ ...p, message: undefined }));
              }}
              placeholder="Write your feedback here…"
              rows={5}
              className="w-full resize-none border-b-2 border-teal bg-transparent pb-3 pt-1 text-lg leading-snug text-ink caret-teal outline-none transition placeholder:text-ink/25 focus:border-teal"
            />
            {errors.message && <p className="mt-1.5 text-xs text-red-500">{errors.message}</p>}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="!mt-8 w-full rounded-full bg-gradient-to-r from-[#1b6fd6] to-[#16c0c6] py-4 text-lg font-semibold text-white shadow-lg transition hover:opacity-90 disabled:opacity-50"
          >
            {loading ? "Sending…" : "Send Feedback"}
          </button>
        </form>
      </div>
    </main>
  );
}
