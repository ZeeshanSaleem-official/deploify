import { env } from "./env";

export function getContactAutoReplyEmail(name: string, message: string): string {
    const safeName = name.replace(/[^a-zA-Z0-9\s-]/g, '').trim();
    const safeMessage = message.replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const currentYear = new Date().getFullYear();
    const logoUrl = `${env.portfolioUrl}/favicon.ico`;

    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Thanks for reaching out!</title>
    <style>
        @media screen and (max-width: 600px) {
            .wrapper { padding: 30px 15px !important; }
            .container { width: 100% !important; max-width: 100% !important; }
            .message-card { padding: 16px !important; }
            h2 { font-size: 20px !important; }
        }
    </style>
</head>
<body style="margin: 0; padding: 0; background-color: #000000; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; -webkit-font-smoothing: antialiased;">
    <table width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: #000000;">
        <tr>
            <td align="center" class="wrapper" style="padding: 40px 20px;">
                <table class="container" width="100%" border="0" cellspacing="0" cellpadding="0" style="max-width: 600px; text-align: left; margin: 0 auto;">
                    <tr>
                        <td style="padding-bottom: 24px;">
                            <img src="${logoUrl}" alt="Logo" width="40" height="40" style="display: block; border-radius: 8px; border: 1px solid #333333;" />
                        </td>
                    </tr>
                    <tr>
                        <td style="padding-bottom: 12px;">
                            <h2 style="color: #ffffff; font-size: 24px; font-weight: bold; margin: 0;">
                                Thanks for getting in touch, <span style="color: #38bdf8;">${safeName}</span>!
                            </h2>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding-bottom: 24px;">
                            <p style="color: #a3a3a3; font-size: 15px; line-height: 1.6; margin: 0;">
                                I've received your message and will get back to you as soon as possible. For your records, a copy of your message is included below.
                            </p>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding-bottom: 28px;">
                            <table width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: #111111; border: 1px solid #333333; border-radius: 8px;">
                                <tr>
                                    <td class="message-card" style="padding: 24px;">
                                        <p style="color: #e5e5e5; font-size: 14px; line-height: 1.6; margin: 0; white-space: pre-wrap;">${safeMessage}</p>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding-bottom: 4px;">
                            <p style="color: #e5e5e5; font-size: 15px; margin: 0;">Best,</p>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding-bottom: 28px;">
                            <p style="color: #e5e5e5; font-size: 15px; font-weight: bold; margin: 0;">Deploify Team</p>
                        </td>
                    </tr>
                    <tr>
                        <td>
                            <hr style="border: none; border-top: 1px solid #333333; margin: 0 0 24px 0;" />
                        </td>
                    </tr>
                    <tr>
                        <td align="center">
                            <p style="color: #737373; font-size: 12px; margin: 0;">
                                &copy; ${currentYear} Deploify. All Rights Reserved.
                            </p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>`;
}
