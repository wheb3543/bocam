/// <reference types="node" />

/* eslint-disable @typescript-eslint/no-explicit-any */

import {
  getWebhookEvents,
  markWebhookEventAsProcessed,
} from '../../server/database/db/webhookEvents';
import { handleWebhookPost } from '../../server/integrations/webhooks/whatsappWebhook';

async function processUnprocessedWebhookEvents() {
  const events = await getWebhookEvents(100);
  const unprocessedEvents = events.filter((event) => !event.processed);

  if (!unprocessedEvents.length) {
    console.log('لا توجد أحداث غير معالجة.');
    return;
  }

  console.log(`جاري معالجة ${unprocessedEvents.length} حدث غير معالج...`);

  for (const event of unprocessedEvents) {
    try {
      const payload = JSON.parse(event.rawPayload || '{}');

      // Create mock request/response objects
      const mockReq = {
        body: payload,
        headers: {
          'x-hub-signature-256': '',
        },
      } as any;

      const mockRes = {
        status: () => mockRes,
        json: () => mockRes,
        send: () => mockRes,
        end: () => mockRes,
      } as any;

      await handleWebhookPost(mockReq, mockRes);
      await markWebhookEventAsProcessed(event.id, true);
      console.log(`[WebhookEvents] ✅ Event ${event.id} processed successfully`);
    } catch (error) {
      console.error(`[WebhookEvents] ❌ Failed to process event ${event.id}:`, error);
    }
  }
}

processUnprocessedWebhookEvents().then(() => {
  console.log('انتهت معالجة جميع الأحداث غير المعالجة.');
  process.exit(0);
});
