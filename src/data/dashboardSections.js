export const dashboardGroups = [
  {
    title: "Home Page",
    app: "Home",
    sections: [
      {
        slug: "home-hero",
        title: "Hero Section",
        description: "Top banner of the home page.",
        resource: "hero",
        body: "form",
        fields: [
          { name: "hero_description", label: "Description", type: "textarea", required: true },
          { name: "hero_video_description", label: "Video Text", type: "text", required: true },
          { name: "hero_pic", label: "Background Image", type: "image", required: true },
          { name: "hero_video", label: "Video", type: "video", required: true },
        ],
      },
      {
        slug: "home-recommendations",
        title: "Our Recommendations",
        description: "Products shown under the hero. Select at least one.",
        resource: "recommendations",
        body: "json",
        fields: [{ name: "products", label: "Products", type: "products", required: true }],
      },
      {
        slug: "home-brand-story",
        title: "Brand Story",
        description: "Know More About d’Aamour block with two images and four features.",
        resource: "brandStory",
        body: "form",
        fields: [
          { name: "title", label: "Title", type: "text", required: true },
          { name: "description", label: "Description", type: "textarea", required: true },
          { name: "feature_1", label: "Feature 1", type: "text", required: true },
          { name: "feature_2", label: "Feature 2", type: "text", required: true },
          { name: "feature_3", label: "Feature 3", type: "text", required: true },
          { name: "feature_4", label: "Feature 4", type: "text", required: true },
          { name: "left_image", label: "Left Image", type: "image", required: true },
          { name: "right_image", label: "Right Image", type: "image", required: true },
        ],
      },
      {
        slug: "home-best-seller",
        title: "Our Best Seller",
        description:
          "The featured product. Its top, heart and base notes come from its fragrance layers.",
        resource: "bestSellers",
        body: "json",
        fields: [{ name: "products", label: "Product", type: "product", required: true }],
      },
      {
        slug: "home-footer",
        title: "Footer",
        description: "Address, contact, links and social links shown on every page.",
        resource: "footer",
        body: "form",
        fields: [
          { name: "address", label: "Address", type: "textarea", required: true },
          { name: "email", label: "Email", type: "email", required: true },
          { name: "fb_link", label: "Facebook Link", type: "url" },
          { name: "insta_link", label: "Instagram Link", type: "url" },
          { name: "twitter_link", label: "Twitter Link", type: "url" },
          { name: "ticktock_link", label: "TikTok Link", type: "url" },
          { name: "footer_links", label: "Footer Links", type: "tags", required: true },
          { name: "footer_logo", label: "Footer Logo", type: "image", required: true },
          { name: "daamour_logo", label: "Footer Image", type: "image", required: true },
        ],
      },
    ],
  },
  {
    title: "Contact Page",
    app: "contact",
    sections: [
      {
        slug: "contact-hero",
        title: "Contact Hero",
        description: "Top banner of the contact page.",
        resource: "contactHero",
        body: "form",
        fields: [
          { name: "title", label: "Title", type: "text", required: true },
          { name: "description", label: "Description", type: "textarea", required: true },
          { name: "banner_image", label: "Banner Image", type: "image", required: true },
        ],
      },
      {
        slug: "contact-information",
        title: "Contact Information",
        description: "Email and address shown on the contact page.",
        resource: "contactInfo",
        body: "form",
        fields: [
          { name: "email", label: "Email", type: "email", required: true },
          { name: "address", label: "Address", type: "textarea", required: true },
        ],
      },
      {
        slug: "contact-links",
        title: "Social Links",
        description: "Social media links shown on the contact page.",
        resource: "contactLinks",
        body: "form",
        fields: [
          { name: "fb_link", label: "Facebook Link", type: "url" },
          { name: "insta_link", label: "Instagram Link", type: "url" },
          { name: "twitter_link", label: "Twitter Link", type: "url" },
          { name: "ticktock_link", label: "TikTok Link", type: "url" },
        ],
      },
    ],
  },
  {
    title: "Products",
    app: "Perfumes",
    sections: [
      {
        slug: "products",
        title: "Products",
        description: "Create and manage perfumes, pictures, layers and impression sections.",
        manager: "products",
      },
      {
        slug: "fragrance-families",
        title: "Fragrance Families",
        description: "Woody, Amber, Floral and other families used by products.",
        manager: "families",
      },
      {
        slug: "ingredients",
        title: "Ingredients",
        description: "Ingredients that can be attached to products.",
        manager: "ingredients",
      },
    ],
  },
];

export const dashboardSections = dashboardGroups.flatMap((group) =>
  group.sections.map((section) => ({
    ...section,
    group: group.title,
    app: group.app,
    mode: section.manager ? "List" : "Singleton",
  })),
);

export const findSection = (slug) => dashboardSections.find((section) => section.slug === slug);
