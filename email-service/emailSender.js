const nodemailer = require('nodemailer');

let transporter = null;

function getTransporter() {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT),
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }
  return transporter;
}

async function sendWelcomeEmail(toEmail, userName) {
  const transporter = getTransporter();
  const info = await transporter.sendMail({
    from: `"CineMagic Cinema" <${process.env.SMTP_USER}>`,
    to: toEmail,
    subject: 'Добро пожаловать в CineMagic!',
    html: `
      <h2>Здравствуйте, ${userName}!</h2>
      <p>Спасибо за регистрацию в нашем кинотеатре.</p>
      <p>Теперь вы можете бронировать билеты на любые фильмы онлайн.</p>
      <p>С уважением,<br>Команда CineMagic</p>
    `,
  });
  console.log(`Письмо отправлено на ${toEmail}`);
  return info;
}

module.exports = { sendWelcomeEmail };