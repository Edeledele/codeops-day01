import { config } from '../../config/configuration';
import { formatEtb } from '../../common/format-etb';

export interface OrderConfirmedTemplateData {
  customerName: string;
  restaurantName: string;
  orderId: number;
  totalSantim: number;
}

export interface OrderConfirmedTemplate {
  html: string;
  text: string;
}

export function renderOrderConfirmed(
  data: OrderConfirmedTemplateData,
): OrderConfirmedTemplate {
  const appUrl = config.appUrl;

  const html = `
    <!DOCTYPE html>
    <html>
      <body>
        <h2>Order confirmed!</h2>
        <p>Hello ${data.customerName},</p>
        <p>Your order at ${data.restaurantName} has been received.</p>
        <p>Order number: ${data.orderId}</p>
        <p>Total: ${formatEtb(data.totalSantim)}</p>
        <p><a href="${appUrl}">Visit Addis Eats</a></p>
      </body>
    </html>
  `;

  const text = [
    'Order confirmed!',
    `Hello ${data.customerName},`,
    `Your order at ${data.restaurantName} has been received.`,
    `Order number: ${data.orderId}`,
    `Total: ${formatEtb(data.totalSantim)}`,
    `Visit Addis Eats: ${appUrl}`,
  ].join('\n');

  return { html, text };
}
