import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);


export default async function handler(req: any, res: any) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { to, subject, message } = req.body;

    const data = await resend.emails.send({
    from: 'HGS Dashboard <hello@hgs.com>',
    to: [to],
    subject,
      html: `<p>${message}</p>`,
    });

    return res.status(200).json({ success: true, data });
  } catch (error) {
    return res.status(500).json({ success: false, error });
  }
}
