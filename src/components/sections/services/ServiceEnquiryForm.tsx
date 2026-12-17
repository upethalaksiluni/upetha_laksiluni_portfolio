"use client";

import { useHydrated } from "@/hooks/useHydrated";
import { SERVICES, SERVICE_ENQUIRY_EMAIL, getServiceEnquiry } from "@/content/services/catalogue";
import { useState, type FormEvent } from "react";
import styles from "./Services.module.css";

export function buildEnquiryDraft(fields: {
  readonly type: string;
  readonly name: string;
  readonly email: string;
  readonly phone: string;
  readonly service: string;
  readonly budget: string;
  readonly timeline: string;
  readonly requirements: string;
}): string {
  const body = [
    `Enquiry type: ${fields.type}`,
    `Name: ${fields.name}`,
    `Email: ${fields.email}`,
    `Contact number: ${fields.phone || "Not provided"}`,
    `Service: ${fields.service}`,
    `Budget: ${fields.budget || "To discuss"}`,
    `Timeline: ${fields.timeline || "To discuss"}`,
    "",
    "Requirements:",
    fields.requirements,
  ].join("\r\n");
  return `mailto:${SERVICE_ENQUIRY_EMAIL}?subject=${encodeURIComponent("Service enquiry: " + fields.service)}&body=${encodeURIComponent(body)}`;
}

export function ServiceEnquiryForm() {
  const hydrated = useHydrated();
  const [type, setType] = useState("Software / technical project");
  const [service, setService] = useState("");
  const [draft, setDraft] = useState("");
  const suitable = SERVICES.filter((item) =>
    type === "ICT education / training"
      ? item.category === "education-training"
      : item.category !== "education-training",
  );

  function prepareDraft(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const value = (key: string) => String(data.get(key) ?? "").trim();
    setDraft(
      buildEnquiryDraft({
        type,
        name: value("name"),
        email: value("email"),
        phone: value("phone"),
        service: service || "Not sure yet",
        budget: value("budget"),
        timeline: value("timeline"),
        requirements: value("requirements"),
      }),
    );
  }

  return (
    <section className={styles.panel} id="service-enquiry" aria-labelledby="enquiry-heading">
      <h2 id="enquiry-heading">Let&apos;s discuss your requirements</h2>
      <p>
        Share your project or learning objectives. Availability and scope will be confirmed through
        an initial discussion.
      </p>
      <p>
        This form prepares an email draft on your device. It does not submit or store your
        information. Do not include passwords or confidential records.
      </p>
      {hydrated ? (
        <form
          className={styles.enquiryForm}
          onSubmit={prepareDraft}
          onChange={() => setDraft("")}
          data-service-enquiry-form
        >
          <label>
            Enquiry type
            <select
              value={type}
              onChange={(event) => {
                setType(event.target.value);
                setService("");
              }}
            >
              <option>Software / technical project</option>
              <option>ICT education / training</option>
            </select>
          </label>
          <label>
            Required service
            <select
              value={service}
              onChange={(event) => setService(event.target.value)}
              name="service"
            >
              <option value="">Not sure yet</option>
              {suitable.map((item) => (
                <option key={item.slug} value={item.title}>
                  {item.title}
                </option>
              ))}
            </select>
          </label>
          <label>
            Full name
            <input name="name" autoComplete="name" required maxLength={100} />
          </label>
          <label>
            Email address
            <input name="email" type="email" autoComplete="email" required maxLength={150} />
          </label>
          <label>
            Contact number (optional)
            <input name="phone" type="tel" autoComplete="tel" maxLength={50} />
          </label>
          <label>
            Estimated budget (optional)
            <input name="budget" maxLength={100} />
          </label>
          <label className={styles.fullField}>
            Expected timeline (optional)
            <input name="timeline" maxLength={100} />
          </label>
          <label className={styles.fullField}>
            Additional requirements
            <textarea name="requirements" required maxLength={1000} rows={4} />
          </label>
          <div className={styles.fullField}>
            <div className={styles.actions}>
              <button type="submit" className="button-primary">
                Prepare email draft
              </button>
              <a href={getServiceEnquiry("General enquiry").href} className="button-secondary">
                Email directly
              </a>
              {draft && (
                <a className="button-primary" href={draft} data-enquiry-draft>
                  Open email draft
                </a>
              )}
            </div>
            {draft && (
              <p role="status">
                Your draft is ready. Open it in your email application to review and send it.
              </p>
            )}
          </div>
        </form>
      ) : (
        <a href={getServiceEnquiry("General enquiry").href} className="button-primary">
          Email me about a service
        </a>
      )}
    </section>
  );
}
