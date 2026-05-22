import * as amqp from 'amqplib';

let connection: any = null;
let channel: any = null;
const QUEUE_NAME = process.env.QUEUE_NAME || 'email_queue';

export async function connectRabbitMQ() {
  try {
    const RABBITMQ_URL = process.env.RABBITMQ_URL || 'amqp://guest:guest@localhost:5672';
    connection = await amqp.connect(RABBITMQ_URL);
    channel = await connection.createChannel();
    await channel.assertQueue(QUEUE_NAME, { durable: true });
    console.log('Подключение к RabbitMQ установлено');
  } catch (err: any) {
    console.error('Ошибка подключения к RabbitMQ:', err.message);
  }
}

export async function publishEmailMessage(email: string, name: string) {
  if (!channel) await connectRabbitMQ();
  if (!channel) {
    console.error('Нет канала RabbitMQ, сообщение не отправлено');
    return;
  }
  const message = JSON.stringify({ email, name });
  channel.sendToQueue(QUEUE_NAME, Buffer.from(message), { persistent: true });
  console.log(`📤 Сообщение отправлено в очередь для ${email}`);
}