"use server";

import { Resend } from "resend";
import { env } from "@/lib/env";
import { contactSchema, IContact } from "@/zod/contact.zod";
import { getContactAutoReplyEmail } from "@/lib/email_templates";
import { cookies } from "next/headers";

const MAX_EMAILS_PER_DAY = 3;

export async function sendContactEmail(formData: IContact) {
    // 1. Rate Limiting via Cookies
    const cookieStore = await cookies();
    const rateLimitCookie = cookieStore.get("contact_count");
    const currentCount = rateLimitCookie ? parseInt(rateLimitCookie.value, 10) : 0;

    if (currentCount >= MAX_EMAILS_PER_DAY) {
        return {
            success: false,
            message: "You have reached the maximum number of messages allowed per day. Please try again tomorrow."
        };
    }

    // 2. Server-Side Validation
    const parsed = contactSchema.safeParse(formData);
    if (!parsed.success) {
        const errorMessage = parsed.error.issues?.map(e => e.message).join(", ")
            || parsed.error.message
            || "Invalid Payload";
        return {
            success: false,
            message: errorMessage
        };
    }

    if (!env.resendApiKey) {
        return {
            success: false,
            message: "Contact email service is not configured on this instance."
        };
    }

    const resend = new Resend(env.resendApiKey);
    const { name, email, topic, message } = parsed.data;
    try {
        const safeName = name.replace(/[^a-zA-Z0-9\s-]/g, '').trim();
        const htmlContent = getContactAutoReplyEmail(name, message);
        const { error } = await resend.batch.send([
            {
                from: `${safeName || 'Contact Form'} <newmessage@${env.resendEmailDomain}>`,
                to: env.resendSupportEmail,
                subject: `[${topic.toUpperCase()}] New message from ${name}`,
                text: `Email: ${email} \nMessage:\n${message}`,
            },
            {
                from: `Deploify Team <no-reply@${env.resendEmailDomain}>`,
                to: email,
                subject: "Thanks for reaching out!",
                html: htmlContent,
            }
        ]);
        if (error) {
            console.error("Resend API Error:", error);
            return {
                success: false,
                message: "Failed to send message. Please try again."
            };
        }

        // Increment rate limit cookie
        cookieStore.set("contact_count", (currentCount + 1).toString(), {
            maxAge: 60 * 60 * 24, // 24 hours
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "strict",
            path: "/"
        });

        return {
            success: true,
            message: "Message sent successfully. We will get back to you shortly."
        };
    }
    catch (error) {
        console.error("Server Error sending email:", error);
        return {
            success: false,
            message: "An unexpected error occurred. Please try again later."
        };
    }
}
