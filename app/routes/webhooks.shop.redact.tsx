import type { ActionFunctionArgs } from "react-router";
import { authenticate } from "../shopify.server";

/**
 * GDPR mandatory webhook: shop/redact
 * Shopify sends this 48 hours after an app is uninstalled.
 * Delete any shop data your app stores.
 * See: https://shopify.dev/docs/apps/build/privacy-law-compliance
 */
export const action = async ({ request }: ActionFunctionArgs) => {
  const { shop, topic } = await authenticate.webhook(request);

  console.log(`Received ${topic} webhook for ${shop}`);

  // TODO: Delete any shop-specific data your app stores.
  // Sessions are already cleaned up by the app/uninstalled webhook.

  return new Response();
};
