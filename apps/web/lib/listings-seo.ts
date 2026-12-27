export type CategorySeo = {
  title: string;
  description: string;
  intro: string;
  guideSlug: string;
};

export const CATEGORY_SEO: Record<string, CategorySeo> = {
  iphones: {
    title: "Second-hand iPhones in Bangalore",
    description:
      "Browse used iPhones in Bangalore with battery health, Activation Lock status and condition shown on every listing. Reviewed listings from individuals and stores.",
    intro:
      "Second-hand iPhones from across Bangalore — every listing shows battery health, condition and Activation Lock status before you ask. Compare prices, then meet the seller in person. Before you pay, run the",
    guideSlug: "buy-second-hand-iphone",
  },
  macbooks: {
    title: "Second-hand MacBooks in Bangalore",
    description:
      "Used MacBooks in Bangalore — M-series configs, cycle counts and condition up front. Browse reviewed listings from individuals and stores.",
    intro:
      "Used MacBooks in Bangalore, from M1 Airs to Pro models — specs, storage and condition listed clearly so you can compare before you meet. Before you buy, run the",
    guideSlug: "buy-second-hand-macbook",
  },
  ipads: {
    title: "Second-hand iPads in Bangalore",
    description:
      "Buy used iPads in Bangalore from individuals and stores. Condition, storage, cellular or Wi-Fi and prices shown on every listing.",
    intro:
      "Second-hand iPads in Bangalore — Wi-Fi and cellular models, all storage sizes, with condition and price up front. Before you buy, check our",
    guideSlug: "buy-second-hand-ipad",
  },
  watches: {
    title: "Second-hand Apple Watches in Bangalore",
    description:
      "Used Apple Watches in Bangalore — Series and SE models with GPS or cellular, price and condition shown on every listing.",
    intro:
      "Used Apple Watches in Bangalore — settle on the model, size and GPS or cellular first, then compare price and condition. Before you buy, check our",
    guideSlug: "buy-second-hand-apple-watch",
  },
  airpods: {
    title: "Second-hand AirPods in Bangalore",
    description:
      "Buy used AirPods and AirPods Pro in Bangalore from individuals and stores, with condition and price shown on every listing.",
    intro:
      "Second-hand AirPods in Bangalore — standard and Pro models, priced for what they are. AirPods are the most counterfeited Apple product, so before you buy, run the",
    guideSlug: "buy-second-hand-airpods",
  },
  accessories: {
    title: "Second-hand Apple accessories in Bangalore",
    description:
      "Used Apple accessories in Bangalore — Apple Pencil, MagSafe chargers, cables and more from individuals and stores.",
    intro:
      "Used Apple accessories in Bangalore — Pencils, MagSafe chargers, cables and more. Counterfeits are common here, so before you buy, check our",
    guideSlug: "buy-second-hand-accessories",
  },
};

export const ALL_LISTINGS_SEO = {
  title: "All Apple products in Bangalore",
  description:
    "Browse second-hand Apple products in Bangalore — iPhones, MacBooks, iPads, Apple Watch, AirPods and accessories. Battery health, lock status and condition shown on every listing.",
  intro:
    "Second-hand Apple products from across Bangalore — iPhones, MacBooks, iPads, Apple Watch, AirPods and accessories. Every listing shows battery health, condition and Activation Lock status upfront. Thinking about selling? List as an individual or a store.",
};
