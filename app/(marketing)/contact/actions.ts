"use server";

import { createAdminClient } from "@/lib/supabase/admin";

export type ContactActionState = {
  error: string | null;
  message?: string | null;
};

export async function submitContactInquiry(
  _prevState: ContactActionState,
  formData: FormData
): Promise<ContactActionState> {
  // Simple spam honeypot
  const honeypot = String(formData.get("company_website") ?? "").trim();
  if (honeypot) {
    return { error: null, message: "Thank you. Your inquiry has been received." };
  }

  const name = String(formData.get("name") ?? "").trim().slice(0, 120);
  const email = String(formData.get("email") ?? "").trim().toLowerCase().slice(0, 160);
  const organization = String(formData.get("organization") ?? "").trim().slice(0, 160);
  const topic = String(formData.get("topic") ?? "general").trim().slice(0, 60);
  const message = String(formData.get("message") ?? "").trim().slice(0, 3000);

  if (!name || !email || !email.includes("@") || message.length < 10) {
    return {
      error: "Please enter your name, a valid email address, and a message (at least 10 characters).",
    };
  }

  try {
    const admin = createAdminClient();
    const { error } = await admin.from("contact_inquiries").insert({
      name,
      email,
      organization: organization || null,
      topic,
      message,
    });

    if (error) {
      return { error: "Could not save your inquiry right now. Please try again shortly." };
    }
  } catch {
    return { error: "Service temporarily unavailable. Please try again shortly." };
  }

  // Best-effort email alert to owner if CONTACT_NOTIFICATION_EMAIL is configured
  const resendKey = process.env.RESEND_API_KEY;
  const notifyTo = process.env.CONTACT_NOTIFICATION_EMAIL?.trim();
  if (resendKey && notifyTo) {
    try {
      await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: process.env.RESEND_FROM_EMAIL?.trim() || "Atoll Admin <onboarding@resend.dev>",
          to: [notifyTo],
          reply_to: email,
          subject: `[Atoll Admin Inquiry - ${topic}] ${name}`,
          text: `Name: ${name}\nEmail: ${email}\nOrganization: ${organization || "-"}\nTopic: ${topic}\n\n${message}`,
        }),
        signal: AbortSignal.timeout(8000),
      });
    } catch {
      // Inquiry is already safely stored in Supabase
    }
  }

  return {
    error: null,
    message: "Inquiry received. We will review your message and follow up by email.",
  };
}