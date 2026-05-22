require('dotenv').config();
const amqp = require('amqplib');
const { sendWelcomeEmail } = require('./emailSender');

const RABBITMQ_URL = process.env.RABBITMQ_URL;
const QUEUE_NAME = process.env.QUEUE_NAME || 'email_queue';

async function startConsumer() {
  try {
    const connection = await amqp.connect(RABBITMQ_URL);
    const channel = await connection.createChannel();
    await channel.assertQueue(QUEUE_NAME, { durable: true });
    console.log(`Email-сервис запущен.`);

    channel.consume(QUEUE_NAME, async (msg) => {
      if (msg !== null) {
        const content = msg.content.toString();
        console.log(`Получено сообщение: ${content}`);
        let data;
        try {
          data = JSON.parse(content);
        } catch (err) {
          console.error('Ошибка JSON, сообщение удалено');
          channel.ack(msg);
          return;
        }

        const { email, name } = data;
        if (!email || !name) {
          console.error('Сообщение не содержит email или name');
          channel.ack(msg);
          return;
        }

        try {
          await sendWelcomeEmail(email, name);
          console.log(`Письмо успешно отправлено на ${email}`);
          channel.ack(msg);
        } catch (err) {
          console.error(`Ошибка отправки письма: ${err.message}`);
          channel.nack(msg, false, false);
        }
      }
    });
  } catch (err) {
    console.error('Ошибка подключения к RabbitMQ:', err.message);
    process.exit(1);
  }
}

startConsumer();