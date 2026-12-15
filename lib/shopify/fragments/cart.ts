import { gql } from "@shopify/hydrogen";

// Hydrogen's default fragment omits buyer country, discount allocations, unit pricing, `updatedAt`, and the selling plan name.
export const CART_FRAGMENT = gql(/* GraphQL */ `
  fragment CartFragment on Cart {
    buyerIdentity {
      countryCode
    }
    updatedAt
    lines(first: 250) {
      nodes {
        discountAllocations(lineLevelOnly: false) {
          __typename
          discountedAmount {
            amount
            currencyCode
          }
          ... on CartAutomaticDiscountAllocation {
            title
          }
          ... on CartCodeDiscountAllocation {
            code
          }
          ... on CartCustomDiscountAllocation {
            title
          }
        }
        merchandise {
          ... on ProductVariant {
            unitPrice {
              amount
              currencyCode
            }
            unitPriceMeasurement {
              referenceUnit
              referenceValue
            }
          }
        }
        sellingPlanAllocation {
          sellingPlan {
            name
          }
        }
      }
    }
  }
`);
