import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const messages = [
  {
    id: "m-1000",
    patientId: "p-001",
    direction: "outbound",
    channel: "email",
    subject: "Cardiology follow-up summary",
    body: "Hello Avery,\n\nHere is a summary of your latest cardiology visit. Please review the medication adjustments and reply if you have any questions.",
    createdAt: "2025-01-10T18:12:00.000Z",
    attachments: [{ filename: "cardiology-visit-summary.pdf" }],
  },
  {
    id: "m-1001",
    patientId: "p-001",
    direction: "inbound",
    channel: "sms",
    body: "Thank you! I have received the summary and will review it tonight.",
    createdAt: "2025-01-10T19:04:00.000Z",
  },
  {
    id: "m-1002",
    patientId: "p-002",
    direction: "outbound",
    channel: "email",
    subject: "Post-op wound care",
    body: "Hi Nina,\n\nRemember to clean the incision twice daily and schedule a follow-up if redness increases.",
    createdAt: "2025-01-08T14:21:00.000Z",
    attachments: [{ filename: "wound-care-checklist.pdf" }],
  },
  {
    id: "m-1003",
    patientId: "p-003",
    direction: "inbound",
    channel: "email",
    subject: "Glucose logs",
    body: "Good morning, attaching my glucose logs for review.",
    createdAt: "2025-01-11T09:44:00.000Z",
    attachments: [{ filename: "glucose-log.xlsx" }],
  },
];

export async function GET() {
  return NextResponse.json({ messages });
}
