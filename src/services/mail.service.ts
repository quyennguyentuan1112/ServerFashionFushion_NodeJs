import nodemailer from 'nodemailer'

export const sendMail = async (otp_code: string, email: string) => {
  try {
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL,
        pass: process.env.PASSWORD
      }
    })
    const mailOptions = {
        from: 'FashionFushion suport<suport@gmail.com>',
        to: email,
        subject: 'OTP Code for reset password',
        text: `Your OTP code is: ${otp_code}`
    }
    await transporter.sendMail(mailOptions);
    return
  } catch (error: any) {
    throw new Error(error)
  }
}
