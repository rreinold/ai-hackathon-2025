import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const patients = [
  {
    id: "p-001",
    name: "Avery Johnson",
    email: "avery.johnson@examplehealth.com",
    phone: "+15551230001",
    dateOfBirth: "1986-09-23",
    lastVisit: "2024-12-02",
    tags: ["cardiology", "hypertension"],
  },
  {
    id: "p-002",
    name: "Nina Patel",
    email: "nina.patel@examplehealth.com",
    phone: "+15551230002",
    dateOfBirth: "1992-04-14",
    lastVisit: "2025-01-09",
    tags: ["primary care", "post-op"],
  },
  {
    id: "p-003",
    name: "Jamal Rivers",
    email: "jamal.rivers@examplehealth.com",
    phone: "+15551230003",
    dateOfBirth: "1978-01-19",
    lastVisit: "2024-11-18",
    tags: ["endocrinology", "diabetes"],
  },
  {
    id: "p-004",
    name: "Lucia Fernández",
    email: "lucia.fernandez@examplehealth.com",
    phone: "+15551230004",
    dateOfBirth: "1989-07-04",
    lastVisit: "2024-10-27",
    tags: ["pediatrics", "asthma"],
  },
];

export async function GET() {
  return NextResponse.json({ patients });
}
