/**
 * Billing API helper for Shopify App Store apps.
 *
 * All apps distributed via the Shopify App Store MUST use Shopify's Billing API
 * for monetization. Off-platform billing is not allowed.
 *
 * Usage: Import and call these helpers from your route loaders/actions.
 * See: https://shopify.dev/docs/apps/build/purchase/app-billing
 */

import type { AdminApiContext } from "@shopify/shopify-app-react-router/server";

/**
 * Create a recurring subscription charge.
 * Redirects the merchant to Shopify's confirmation page.
 */
export async function createSubscription(
  admin: AdminApiContext["admin"],
  {
    name,
    amount,
    currencyCode = "USD",
    interval = "EVERY_30_DAYS",
    trialDays = 0,
    test = process.env.NODE_ENV !== "production",
  }: {
    name: string;
    amount: number;
    currencyCode?: string;
    interval?: "EVERY_30_DAYS" | "ANNUAL";
    trialDays?: number;
    test?: boolean;
  },
) {
  const response = await admin.graphql(
    `#graphql
    mutation CreateSubscription(
      $name: String!
      $lineItems: [AppSubscriptionLineItemInput!]!
      $returnUrl: URL!
      $test: Boolean
      $trialDays: Int
    ) {
      appSubscriptionCreate(
        name: $name
        lineItems: $lineItems
        returnUrl: $returnUrl
        test: $test
        trialDays: $trialDays
      ) {
        appSubscription {
          id
          status
        }
        confirmationUrl
        userErrors {
          field
          message
        }
      }
    }`,
    {
      variables: {
        name,
        returnUrl: `${process.env.SHOPIFY_APP_URL}/app`,
        test,
        trialDays,
        lineItems: [
          {
            plan: {
              appRecurringPricingDetails: {
                price: { amount, currencyCode },
                interval,
              },
            },
          },
        ],
      },
    },
  );

  const data = await response.json();
  const result = data.data?.appSubscriptionCreate;

  if (result?.userErrors?.length) {
    throw new Error(result.userErrors.map((e: { message: string }) => e.message).join(", "));
  }

  return {
    subscriptionId: result?.appSubscription?.id,
    confirmationUrl: result?.confirmationUrl,
  };
}

/**
 * Check if the current shop has an active subscription.
 */
export async function getActiveSubscription(
  admin: AdminApiContext["admin"],
) {
  const response = await admin.graphql(
    `#graphql
    query GetActiveSubscription {
      currentAppInstallation {
        activeSubscriptions {
          id
          name
          status
          lineItems {
            plan {
              pricingDetails {
                ... on AppRecurringPricing {
                  price {
                    amount
                    currencyCode
                  }
                  interval
                }
              }
            }
          }
          currentPeriodEnd
          trialDays
        }
      }
    }`,
  );

  const data = await response.json();
  const subscriptions =
    data.data?.currentAppInstallation?.activeSubscriptions ?? [];

  return subscriptions.length > 0 ? subscriptions[0] : null;
}
