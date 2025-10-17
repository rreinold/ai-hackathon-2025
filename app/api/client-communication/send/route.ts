import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type AttachmentPayload = {
  filename: string;
  type: string;
  content: string;
};

type PatientPayload = {
  id: string;
  name: string;
  email: string;
  phone: string;
};

type RequestPayload = {
  patient: PatientPayload;
  subject: string;
  body: string;
  attachments?: AttachmentPayload[];
};

async function sendSms(patient: PatientPayload, body: string) {
  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  const messagingServiceSid = process.env.TWILIO_MESSAGING_SERVICE_SID;
  const fromPhone = process.env.TWILIO_PHONE_NUMBER;

  if (!accountSid || !authToken || (!messagingServiceSid && !fromPhone)) {
    throw new Error(
      "Twilio credentials are missing. Set TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, and TWILIO_MESSAGING_SERVICE_SID or TWILIO_PHONE_NUMBER."
    );
  }

  const endpoint = `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`;
  const bodyParams = new URLSearchParams();
  bodyParams.append("To", patient.phone);
  bodyParams.append("Body", body);
  if (messagingServiceSid) {
    bodyParams.append("MessagingServiceSid", messagingServiceSid);
  } else if (fromPhone) {
    bodyParams.append("From", fromPhone);
  }

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`${accountSid}:${authToken}`).toString("base64")}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: bodyParams.toString(),
  });

  if (!response.ok) {
    const details = await response.text();
    throw new Error(`Twilio error: ${details || response.statusText}`);
  }

  const payload = await response.json();
  return {
    sid: payload.sid as string,
    status: payload.status as string,
  };
}

async function sendEmail(patient: PatientPayload, subject: string, body: string, attachments: AttachmentPayload[] = []) {
  const apiKey = process.env.SENDGRID_API_KEY;
  const fromEmail = process.env.SENDGRID_FROM_EMAIL;

  if (!apiKey || !fromEmail) {
    throw new Error("SendGrid credentials are missing. Set SENDGRID_API_KEY and SENDGRID_FROM_EMAIL.");
  }

  const payload: Record<string, unknown> = {
    personalizations: [
      {
        to: [{ email: patient.email, name: patient.name }],
        subject,
      },
    ],
    from: {
      email: fromEmail,
      name: "Care Team",
    },
    content: [
      {
        type: "text/plain",
        value: body,
      },
    ],
  };

  if (attachments.length > 0) {
    payload.attachments = attachments.map((attachment) => ({
      content: attachment.content,
      filename: attachment.filename,
      type: attachment.type,
      disposition: "attachment",
    }));
  }

  const response = await fetch("https://api.sendgrid.com/v3/mail/send", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const details = await response.text();
    throw new Error(`SendGrid error: ${details || response.statusText}`);
  }

  return { status: "queued" };
}

export async function POST(request: Request) {
  try {
    const payload = (await request.json()) as RequestPayload;
    const { patient, subject, body, attachments = [] } = payload;

    if (!patient || !subject || !body) {
      return NextResponse.json(
        { error: "Patient, subject, and body are required to send a message." },
        { status: 400 }
      );
    }

    const results: {
      email?: { status: string };
      sms?: { status: string; sid: string };
    } = {};
    const errors: string[] = [];

    try {
      const smsResult = await sendSms(patient, body);
      results.sms = smsResult;
    } catch (error) {
      if (error instanceof Error) {
        errors.push(error.message);
      } else {
        errors.push("Unknown SMS error");
      }
    }

    try {
      const emailResult = await sendEmail(patient, subject, body, attachments);
      results.email = emailResult;
    } catch (error) {
      if (error instanceof Error) {
        errors.push(error.message);
      } else {
        errors.push("Unknown email error");
      }
    }

    if (!results.email && !results.sms) {
      return NextResponse.json(
        {
          error:
            "Unable to send the message. Check Twilio and SendGrid credentials and try again.",
          details: errors,
        },
        { status: 502 }
      );
    }

    return NextResponse.json({
      message: "Message queued successfully.",
      deliveryResults: results,
      warnings: errors.length > 0 ? errors : undefined,
    });
  } catch (error) {
    console.error("client-communication-send", error);
    return NextResponse.json(
      { error: "Failed to process the request. Ensure the payload is valid JSON." },
      { status: 500 }
    );
  }
}
