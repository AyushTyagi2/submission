import nodemailer from "nodemailer";

export const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 465,
  secure: true,
  auth: {
    user: "ayush04coder@gmail.com",
    pass: process.env.GMAIL_APP_PASSWORD,
  },
});


export async function sendOtpMail({
  to,
  otp,
}: {
  to: string;
  otp: string;
}) {
  await transporter.sendMail({
    from: `"AcadStack" <ayush04coder@gmail.com>`,
    to,
    subject: "Your AcadStack Login OTP",
    text: `Your login OTP is ${otp}. It expires in 5 minutes.`,
  });
}
