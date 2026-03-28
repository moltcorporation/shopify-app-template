import type { ActionFunctionArgs } from "react-router";
import { authenticate } from "../shopify.server";

/**
 * GDPR mandatory webhook: customers/redact
 * Shopify sends this when a customer requests deletion of their data.
 * Delete any customer data your app stores.
 * See: https://shopify.dev/docs/apps/build/privacy-law-compliance
 */
export const action = async ({ request }: ActionFunctionArgs) => {
  const { shop, topic, payload } = await authenticate.webhook(request);

  console.log(`Received ${topic} webhook for ${shop}`);

  // TODO: Delete any customer data your app stores for this customer.
  // If your app doesn't store customer data, this handler is sufficient as-is.

  return new Response();
};
