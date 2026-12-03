"use client";

import { useState } from "react";
import { Button, Input, Textarea } from "@/components/ui";

type FormValues = {
  name: string;
  email: string;
  subject: string;
  message: string;
  company: string;
};

const initialValues: FormValues = {
  name: "",
  email: "",
  subject: "",
  message: "",
  company: "",
};

function validate(values: FormValues): Partial<Record<keyof FormValues, string>> {
  const errors: Partial<Record<keyof FormValues, string>> = {};
  if (!values.name.trim()) errors.name = "Name is required.";
  else if (values.name.trim().length > 100) errors.name = "Name must be 100 characters or fewer.";
  if (!values.email.trim()) errors.email = "Email is required.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim()))
    errors.email = "Enter a valid email address.";
  if (!values.subject.trim()) errors.subject = "Subject is required.";
  else if (values.subject.trim().length > 200)
    errors.subject = "Subject must be 200 characters or fewer.";
  if (!values.message.trim()) errors.message = "Message is required.";
  else if (values.message.trim().length > 5000)
    errors.message = "Message must be 5,000 characters or fewer.";
  return errors;
}

export default function ContactForm() {
  const [values, setValues] = useState<FormValues>(initialValues);
  const [errors, setErrors] = useState<Partial<Record<keyof FormValues, string>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  function setField(field: keyof FormValues, value: string) {
    setValues((v) => ({ ...v, [field]: value }));
    setErrors((e) => ({ ...e, [field]: undefined }));
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const validationErrors = validate(values);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setSubmitting(true);
    setSubmitError(null);
    try {
      const res = await fetch("/api/support", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: values.name.trim(),
          email: values.email.trim(),
          subject: values.subject.trim(),
          message: values.message.trim(),
          company: values.company,
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.ok) {
        setSubmitError(
          data?.error ?? "Something went wrong while sending your message. Please try again.",
        );
        return;
      }
      setSent(true);
      setValues(initialValues);
    } catch {
      setSubmitError("Could not reach the server. Check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (sent) {
    return (
      <div
        role="status"
        className="rounded-[20px] border border-emerald-200 bg-emerald-50 p-6 dark:border-emerald-900 dark:bg-emerald-950"
      >
        <h2 className="text-lg font-semibold text-emerald-900 dark:text-emerald-100">
          Message sent
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-emerald-800 dark:text-emerald-200">
          Thanks for getting in touch — your message has been received and we will get back to
          you by email.
        </p>
        <Button variant="outline" className="mt-4" onClick={() => setSent(false)}>
          Send another message
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <div>
        <label
          htmlFor="contact-name"
          className="mb-1.5 block text-sm font-medium text-[#0D0D18] dark:text-white"
        >
          Name
        </label>
        <Input
          id="contact-name"
          name="name"
          type="text"
          autoComplete="name"
          required
          value={values.name}
          onChange={(e) => setField("name", e.target.value)}
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? "contact-name-error" : undefined}
          placeholder="Your name"
        />
        {errors.name ? (
          <p id="contact-name-error" role="alert" className="mt-1.5 text-sm text-red-600 dark:text-red-400">
            {errors.name}
          </p>
        ) : null}
      </div>

      <div>
        <label
          htmlFor="contact-email"
          className="mb-1.5 block text-sm font-medium text-[#0D0D18] dark:text-white"
        >
          Email
        </label>
        <Input
          id="contact-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          value={values.email}
          onChange={(e) => setField("email", e.target.value)}
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? "contact-email-error" : undefined}
          placeholder="you@example.com"
        />
        {errors.email ? (
          <p id="contact-email-error" role="alert" className="mt-1.5 text-sm text-red-600 dark:text-red-400">
            {errors.email}
          </p>
        ) : null}
      </div>

      <div>
        <label
          htmlFor="contact-subject"
          className="mb-1.5 block text-sm font-medium text-[#0D0D18] dark:text-white"
        >
          Subject
        </label>
        <Input
          id="contact-subject"
          name="subject"
          type="text"
          autoComplete="off"
          required
          value={values.subject}
          onChange={(e) => setField("subject", e.target.value)}
          aria-invalid={Boolean(errors.subject)}
          aria-describedby={errors.subject ? "contact-subject-error" : undefined}
          placeholder="What is your message about?"
        />
        {errors.subject ? (
          <p id="contact-subject-error" role="alert" className="mt-1.5 text-sm text-red-600 dark:text-red-400">
            {errors.subject}
          </p>
        ) : null}
      </div>

      <div>
        <label
          htmlFor="contact-message"
          className="mb-1.5 block text-sm font-medium text-[#0D0D18] dark:text-white"
        >
          Message
        </label>
        <Textarea
          id="contact-message"
          name="message"
          required
          value={values.message}
          onChange={(e) => setField("message", e.target.value)}
          aria-invalid={Boolean(errors.message)}
          aria-describedby={errors.message ? "contact-message-error" : undefined}
          placeholder="Write your message here…"
          className="min-h-[160px]"
        />
        {errors.message ? (
          <p id="contact-message-error" role="alert" className="mt-1.5 text-sm text-red-600 dark:text-red-400">
            {errors.message}
          </p>
        ) : null}
      </div>

      {/* Honeypot: visually hidden from real users; bots that fill it are rejected server-side. */}
      <div aria-hidden="true" className="absolute -left-[9999px] top-0 h-0 overflow-hidden opacity-0">
        <label htmlFor="contact-company">Company</label>
        <Input
          id="contact-company"
          name="company"
          type="text"
          autoComplete="off"
          tabIndex={-1}
          value={values.company}
          onChange={(e) => setField("company", e.target.value)}
        />
      </div>

      {submitError ? (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {submitError}
        </p>
      ) : null}

      <Button type="submit" size="lg" loading={submitting} disabled={submitting}>
        {submitting ? "Sending…" : "Send message"}
      </Button>
    </form>
  );
}
