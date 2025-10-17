"use client";

import React, { useEffect, useMemo, useState } from "react";

interface Patient {
  id: string;
  name: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  lastVisit: string;
  tags: string[];
}

interface InboxMessage {
  id: string;
  patientId: string;
  direction: "inbound" | "outbound";
  channel: "sms" | "email";
  subject?: string;
  body: string;
  createdAt: string;
  attachments?: { filename: string }[];
}

interface AttachmentPayload {
  filename: string;
  type: string;
  content: string;
}

const ClientCommunicationPage: React.FC = () => {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [inboxMessages, setInboxMessages] = useState<InboxMessage[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);
  const [subject, setSubject] = useState("");
  const [messageBody, setMessageBody] = useState("");
  const [attachments, setAttachments] = useState<AttachmentPayload[]>([]);
  const [attachmentPreviews, setAttachmentPreviews] = useState<string[]>([]);
  const [isSending, setIsSending] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  useEffect(() => {
    const loadPatients = async () => {
      try {
        const response = await fetch("/api/client-communication/patients");
        if (!response.ok) {
          throw new Error("Unable to load patients");
        }
        const data = await response.json();
        setPatients(data.patients);
      } catch (error) {
        console.error(error);
        setFeedbackMessage("Failed to load patients. Please refresh the page.");
      }
    };

    const loadMessages = async () => {
      try {
        const response = await fetch("/api/client-communication/messages");
        if (!response.ok) {
          throw new Error("Unable to load inbox messages");
        }
        const data = await response.json();
        setInboxMessages(data.messages);
      } catch (error) {
        console.error(error);
        setFeedbackMessage(
          "Failed to load messages. New messages will appear after sending."
        );
      }
    };

    loadPatients();
    loadMessages();
  }, []);

  const filteredPatients = useMemo(() => {
    if (!searchTerm) {
      return patients;
    }
    const term = searchTerm.toLowerCase();
    return patients.filter((patient) => {
      return (
        patient.name.toLowerCase().includes(term) ||
        patient.email.toLowerCase().includes(term) ||
        patient.phone.toLowerCase().includes(term) ||
        patient.tags.some((tag) => tag.toLowerCase().includes(term))
      );
    });
  }, [patients, searchTerm]);

  const selectedPatient = useMemo(
    () => patients.find((patient) => patient.id === selectedPatientId) ?? null,
    [patients, selectedPatientId]
  );

  const patientMessages = useMemo(() => {
    if (!selectedPatient) {
      return [];
    }
    return inboxMessages
      .filter((message) => message.patientId === selectedPatient.id)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [inboxMessages, selectedPatient]);

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);

    const processed = await Promise.all(
      files.map(
        (file) =>
          new Promise<AttachmentPayload>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => {
              const result = reader.result;
              if (typeof result !== "string") {
                reject(new Error("Unable to read file"));
                return;
              }
              const base64Content = result.split(",")[1];
              resolve({
                filename: file.name,
                type: file.type || "application/octet-stream",
                content: base64Content,
              });
            };
            reader.onerror = () => reject(reader.error ?? new Error("File read error"));
            reader.readAsDataURL(file);
          })
      )
    );

    setAttachments(processed);
    setAttachmentPreviews(files.map((file) => `${file.name} (${Math.round(file.size / 1024)} KB)`));
  };

  const handleSendMessage = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!selectedPatient) {
      setFeedbackMessage("Please select a patient before sending a message.");
      return;
    }
    if (!messageBody.trim()) {
      setFeedbackMessage("Message content cannot be empty.");
      return;
    }

    setIsSending(true);
    setFeedbackMessage(null);
    try {
      const response = await fetch("/api/client-communication/send", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          patient: selectedPatient,
          subject: subject || "Secure message from your care team",
          body: messageBody,
          attachments,
        }),
      });

      if (!response.ok) {
        const errorPayload = await response.json().catch(() => ({}));
        throw new Error(errorPayload.error || "Failed to send message");
      }

      const { message } = await response.json();
      const newMessage: InboxMessage = {
        id: `local-${Date.now()}`,
        patientId: selectedPatient.id,
        direction: "outbound",
        channel: "email",
        subject: subject || "Secure message from your care team",
        body: messageBody,
        createdAt: new Date().toISOString(),
        attachments: attachments.map((item) => ({ filename: item.filename })),
      };
      setInboxMessages((prev) => [newMessage, ...prev]);
      setMessageBody("");
      setSubject("");
      setAttachments([]);
      setAttachmentPreviews([]);
      setFeedbackMessage(message ?? "Message sent successfully.");
    } catch (error) {
      console.error(error);
      setFeedbackMessage(
        error instanceof Error ? error.message : "An unexpected error occurred."
      );
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 p-6">
      <div className="mx-auto max-w-6xl space-y-6">
        <header className="rounded-lg bg-white p-6 shadow">
          <h1 className="text-3xl font-semibold text-slate-900">Client Communication</h1>
          <p className="mt-2 text-sm text-slate-600">
            Search patients, send secure messages with attachments, and monitor your unified
            inbox for timely replies.
          </p>
        </header>

        {feedbackMessage && (
          <div className="rounded-lg border border-slate-200 bg-white p-4 text-sm text-slate-700 shadow">
            {feedbackMessage}
          </div>
        )}

        <main className="grid gap-6 lg:grid-cols-[320px_1fr]">
          <section className="space-y-4">
            <div className="rounded-lg bg-white p-4 shadow">
              <label htmlFor="patient-search" className="block text-sm font-medium text-slate-700">
                Patient Messaging
              </label>
              <input
                id="patient-search"
                type="text"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="Search by name, email, phone, or condition"
                className="mt-2 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
              />
            </div>
            <div className="rounded-lg bg-white shadow">
              <div className="border-b border-slate-200 px-4 py-3 text-sm font-medium text-slate-600">
                Patients
              </div>
              <ul className="max-h-[480px] space-y-0.5 overflow-y-auto p-2">
                {filteredPatients.map((patient) => (
                  <li key={patient.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedPatientId(patient.id)}
                      className={`w-full rounded-md px-3 py-2 text-left text-sm transition hover:bg-blue-50 focus:outline-none focus:ring-2 focus:ring-blue-200 ${
                        selectedPatientId === patient.id ? "bg-blue-100 text-blue-900" : "bg-white text-slate-700"
                      }`}
                    >
                      <div className="font-medium">{patient.name}</div>
                      <div className="text-xs text-slate-500">{patient.email}</div>
                      <div className="mt-1 flex flex-wrap gap-1">
                        {patient.tags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-500"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </button>
                  </li>
                ))}
                {filteredPatients.length === 0 && (
                  <li className="px-3 py-4 text-center text-xs text-slate-500">
                    No patients match your search. Try a different name or condition.
                  </li>
                )}
              </ul>
            </div>
          </section>

          <section className="space-y-6">
            <div className="rounded-lg bg-white p-6 shadow">
              <h2 className="text-xl font-semibold text-slate-900">Compose secure message</h2>
              {selectedPatient ? (
                <div className="mt-4 space-y-1 text-sm text-slate-600">
                  <p>
                    <span className="font-semibold">To:</span> {selectedPatient.name} ({""}
                    {selectedPatient.email} • {selectedPatient.phone})
                  </p>
                  <p>
                    <span className="font-semibold">Last visit:</span> {selectedPatient.lastVisit}
                  </p>
                </div>
              ) : (
                <p className="mt-4 text-sm text-slate-500">
                  Select a patient to enable secure messaging and access their communication history.
                </p>
              )}

              <form className="mt-6 space-y-4" onSubmit={handleSendMessage}>
                <div>
                  <label htmlFor="subject" className="block text-sm font-medium text-slate-700">
                    Subject
                  </label>
                  <input
                    id="subject"
                    type="text"
                    value={subject}
                    onChange={(event) => setSubject(event.target.value)}
                    placeholder="Secure follow-up instructions"
                    className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
                  />
                </div>

                <div>
                  <label htmlFor="message" className="block text-sm font-medium text-slate-700">
                    Message
                  </label>
                  <textarea
                    id="message"
                    value={messageBody}
                    onChange={(event) => setMessageBody(event.target.value)}
                    rows={6}
                    placeholder="Provide HIPAA-compliant instructions or share visit summaries."
                    className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
                  />
                </div>

                <div>
                  <label htmlFor="attachments" className="block text-sm font-medium text-slate-700">
                    Attach documents or forms
                  </label>
                  <input
                    id="attachments"
                    type="file"
                    multiple
                    onChange={handleFileChange}
                    className="mt-1 w-full text-sm text-slate-600 file:mr-4 file:rounded-md file:border-0 file:bg-blue-600 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-blue-500"
                  />
                  {attachmentPreviews.length > 0 && (
                    <ul className="mt-2 space-y-1 text-xs text-slate-500">
                      {attachmentPreviews.map((preview) => (
                        <li key={preview}>{preview}</li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="flex items-center justify-between">
                  <p className="text-xs text-slate-500">
                    Messages are delivered via encrypted email and SMS alerts. Patients can reply
                    securely through the portal link.
                  </p>
                  <button
                    type="submit"
                    disabled={isSending || !selectedPatient}
                    className="rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:bg-slate-300"
                  >
                    {isSending ? "Sending…" : "Send message"}
                  </button>
                </div>
              </form>
            </div>

            <div className="rounded-lg bg-white p-6 shadow">
              <h2 className="text-xl font-semibold text-slate-900">Unified inbox</h2>
              <p className="mt-2 text-sm text-slate-600">
                Review inbound and outbound messages in chronological order. Replies delivered from
                SMS and secure email channels appear automatically.
              </p>

              <ul className="mt-4 space-y-4">
                {patientMessages.length > 0 ? (
                  patientMessages.map((message) => (
                    <li key={message.id} className="rounded-md border border-slate-200 p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span
                          className={`rounded-full px-2 py-1 text-xs font-semibold ${
                            message.direction === "outbound"
                              ? "bg-blue-100 text-blue-700"
                              : "bg-emerald-100 text-emerald-700"
                          }`}
                        >
                          {message.direction === "outbound" ? "Sent" : "Received"}
                        </span>
                        <span className="text-xs uppercase tracking-wide text-slate-500">
                          {new Date(message.createdAt).toLocaleString()}
                        </span>
                      </div>
                      <div className="mt-2 text-xs uppercase tracking-wide text-slate-500">
                        Channel: {message.channel === "sms" ? "SMS" : "Secure Email"}
                      </div>
                      {message.subject && (
                        <div className="mt-2 text-sm font-semibold text-slate-900">
                          {message.subject}
                        </div>
                      )}
                      <p className="mt-2 whitespace-pre-line text-sm text-slate-700">{message.body}</p>
                      {message.attachments && message.attachments.length > 0 && (
                        <ul className="mt-2 flex flex-wrap gap-2 text-xs text-blue-600">
                          {message.attachments.map((attachment) => (
                            <li key={attachment.filename} className="flex items-center gap-1">
                              <span aria-hidden>📎</span>
                              {attachment.filename}
                            </li>
                          ))}
                        </ul>
                      )}
                    </li>
                  ))
                ) : selectedPatient ? (
                  <li className="rounded-md border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
                    No messages yet. Start the conversation with a secure message above.
                  </li>
                ) : (
                  <li className="rounded-md border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
                    Select a patient to review their secure communication history.
                  </li>
                )}
              </ul>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
};

export default ClientCommunicationPage;
