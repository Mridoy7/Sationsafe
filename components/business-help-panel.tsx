"use client";

import { useState } from "react";
import { LifeBuoy, Send } from "lucide-react";
import { FormField } from "@/components/form-field";
import type { HelpRequest } from "@/lib/help-requests";
import { useHelpRequests, writeHelpRequests } from "@/lib/help-requests";
import { useCurrentSession } from "@/lib/local-auth";

const inputClass = "focus-ring w-full rounded-md border border-slate-300 px-3 py-2 text-sm";

export function BusinessHelpPanel() {
  const session = useCurrentSession();
  const helpRequests = useHelpRequests();
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [notice, setNotice] = useState("");

  const businessRequests = helpRequests.filter(
    (request) => request.business_id === session?.business_id
  );

  function submitHelpRequest(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice("");

    if (!session || !subject.trim() || !message.trim()) {
      return;
    }

    const request: HelpRequest = {
      id: `help-${Date.now()}`,
      business_id: session.business_id || "",
      business_name: session.business_name || "Business account",
      requester_id: session.id,
      requester_name: session.name,
      requester_email: session.email,
      subject: subject.trim(),
      message: message.trim(),
      status: "Open",
      created_at: new Date().toISOString()
    };

    writeHelpRequests([request, ...helpRequests]);
    setSubject("");
    setMessage("");
    setNotice("Your request has been sent to the product admin.");
  }

  if (session?.role !== "business_admin") {
    return null;
  }

  return (
    <section className="rounded-md border border-slate-200 bg-white p-5 shadow-soft">
      <div className="flex items-center gap-2">
        <LifeBuoy className="h-5 w-5 text-blue-600" aria-hidden="true" />
        <h2 className="text-base font-semibold text-slate-950">Request product admin help</h2>
      </div>
      <p className="mt-1 text-sm text-slate-600">
        Ask for password resets, account changes, backend staff changes, or support.
      </p>

      <form onSubmit={submitHelpRequest} className="mt-5 grid gap-4">
        <FormField label="Subject">
          <input
            value={subject}
            onChange={(event) => setSubject(event.target.value)}
            className={inputClass}
            placeholder="What do you need help with?"
          />
        </FormField>
        <FormField label="Message">
          <textarea
            rows={4}
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            className={inputClass}
            placeholder="Write the request details for the product admin."
          />
        </FormField>
        {notice ? (
          <p className="rounded-md border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-700">
            {notice}
          </p>
        ) : null}
        <div>
          <button
            type="submit"
            className="focus-ring inline-flex items-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            Send request
          </button>
        </div>
      </form>

      <div className="mt-6 border-t border-slate-200 pt-4">
        <h3 className="text-sm font-semibold text-slate-950">Your requests</h3>
        <div className="mt-3 grid gap-2">
          {businessRequests.length ? (
            businessRequests.map((request) => (
              <div key={request.id} className="rounded-md border border-slate-200 px-3 py-2 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-medium text-slate-950">{request.subject}</span>
                  <span className="text-xs font-semibold text-slate-500">{request.status}</span>
                </div>
                <p className="mt-1 text-slate-600">{request.message}</p>
              </div>
            ))
          ) : (
            <p className="text-sm text-slate-500">No requests sent yet.</p>
          )}
        </div>
      </div>
    </section>
  );
}
