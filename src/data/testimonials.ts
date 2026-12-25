// Real client testimonials, published 2026-12-18 with permission from all
// three clients (confirmed by Adil). Wording converted by Adil from their
// spoken words. No star ratings and no Review schema — nothing invented.
export interface Testimonial {
  quote: string;
  name: string;
  business: string;
  // Only where Xavan built the website. 360 ArkiDesign: video work only,
  // their website was not built by us, so no link (Adil, 2026-12-18).
  href?: string;
  linkLabel?: string;
  note?: string;
  // Case line: problem -> what Xavan built -> honest result, no invented metrics.
  caseLine?: string;
}

export const TESTIMONIALS: Testimonial[] = [
  {
    quote:
      "I had tried one or two other people before, but I was never satisfied with the work. Adil built it for the first time and, Mashallah, I liked it very much — it gave a truly professional feeling. I will keep working with him going forward.",
    name: "Muhammad Azeem",
    business: "Azeem Inspiration Institute",
    href: "https://www.azeeminspirationinstitute.com/",
    linkLabel: "azeeminspirationinstitute.com",
    caseLine: "Paper registers → Smart School System live: QR attendance, fees and a parent dashboard.",
  },
  {
    quote:
      "Since Adil built our store, Mashallah, our growth has started and keeps improving, step by step.",
    name: "EverShine",
    business: "evershines.shop",
    href: "https://www.evershines.shop",
    linkLabel: "evershines.shop",
    caseLine: "No online storefront → e-commerce store built and run day to day by our team.",
  },
  {
    quote:
      "The video quality Adil delivered — Mashallah, I have not found this quality anywhere else. I liked it very much.",
    name: "Ar. Raza Usman",
    business: "360 ArkiDesign",
    note: "Video work by Xavan Solutions",
    caseLine: "Portfolio needed film-quality presentation → property video delivered by Xavan.",
  },
];
