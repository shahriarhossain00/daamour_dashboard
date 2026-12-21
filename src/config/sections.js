export const dashboardGroups = [
  {
    title: "Home Page",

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
        slug: "home-discover-more",
        title: "Discover More",
        description:
          "A fragrance with a presence block. Its family circles and keyword chips come from the selected product.",
        resource: "discoverMore",
        body: "form",
        fields: [
          { name: "title1", label: "Title", type: "textarea", required: true },
          { name: "description1", label: "Description", type: "textarea", required: true },
          { name: "product", label: "Product", type: "product", required: true },
          { name: "cta_title", label: "Button Text", type: "text", required: true },
          { name: "cta_link", label: "Button Link", type: "url", required: true },
          { name: "background_image", label: "Background Image", type: "image" },
        ],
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
    title: "Products",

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

  {
    title: "Fragrances Page",

    sections: [
      {
        slug: "fragrances-hero",
        title: "Fragrances Hero",
        description:
          "Top banner of the fragrances page. Press Enter in the title to start the italic line.",
        resource: "fragHero",
        body: "form",
        fields: [
          { name: "title", label: "Title", type: "textarea", required: true },
          { name: "description", label: "Description", type: "textarea", required: true },
          { name: "background_image", label: "Background Image", type: "image", required: true },
          { name: "keyword_1", label: "Keyword 1", type: "text" },
          { name: "keyword_2", label: "Keyword 2", type: "text" },
          { name: "keyword_3", label: "Keyword 3", type: "text" },
          { name: "keyword_4", label: "Keyword 4", type: "text" },
        ],
      },
      {
        slug: "fragrances-first-impression",
        title: "First Impression",
        description:
          "From first impression to lasting memory. Press Enter in the title to start the italic line.",
        resource: "fragImpression",
        body: "form",
        fields: [
          { name: "title", label: "Title", type: "textarea", required: true },
          { name: "description", label: "Description", type: "textarea", required: true },
          { name: "image", label: "Image", type: "image", required: true },
          {
            name: "the_imprssion",
            label: "The First Impression",
            type: "textarea",
            required: true,
          },
          {
            name: "the_character",
            label: "The Character Emerges",
            type: "textarea",
            required: true,
          },
          { name: "what_stays", label: "What Stays With You", type: "textarea", required: true },
        ],
      },
      {
        slug: "fragrances-notes",
        title: "Notes",
        description:
          "Meet the notes behind the fragrance. Press Enter in the title to start the italic line.",
        resource: "fragNotes",
        body: "form",
        fields: [
          { name: "image_title", label: "Title", type: "textarea", required: true },
          { name: "image", label: "Background Image", type: "image", required: true },
          {
            name: "fragrance_family_ids",
            label: "Fragrance Families (max 6 are shown)",
            type: "products",
            source: "families",
            readFrom: "fragrance_families",
          },
        ],
      },
      {
        slug: "fragrances-made-for-you",
        title: "Made For You",
        description:
          "Not made for him. Not made for her. Press Enter for each new line. The last line is italic.",
        resource: "fragNotes",
        body: "form",
        fields: [
          { name: "title", label: "Title", type: "textarea", required: true },
          { name: "description", label: "Description", type: "textarea", required: true },
        ],
      },
      {
        slug: "fragrances-feeling",
        title: "Every Scent Begins With a Feeling",
        description:
          "Products shown in the mood slider. Press Enter in the title to start the italic line.",
        resource: "fragFeeling",
        body: "json",
        fields: [
          { name: "title", label: "Title", type: "textarea", required: true },
          {
            name: "products",
            label: "Products",
            type: "products",
            readFrom: "products_details",
            required: true,
          },
        ],
      },
      {
        slug: "fragrances-characters",
        title: "Find the Characters",
        description: "Three products shown in the character carousel.",
        resource: "fragCharacters",
        body: "json",
        fields: [
          { name: "title", label: "Title", type: "text", required: true },
          { name: "description", label: "Description", type: "textarea", required: true },
          { name: "product_1", label: "Product 1", type: "product", required: true },
          { name: "product_2", label: "Product 2", type: "product", required: true },
          { name: "product_3", label: "Product 3", type: "product", required: true },
        ],
      },
    ],
  },

  {
    title: "Story Page",
    sections: [
      {
        slug: "story-hero",
        title: "Story Hero",
        description:
          "Top banner of the story page. Press Enter in the title to start the italic line.",
        resource: "storyHero",
        body: "form",
        fields: [
          { name: "title", label: "Title", type: "textarea", required: true },
          { name: "description", label: "Description", type: "textarea", required: true },
          { name: "button_text", label: "Button Text", type: "text", required: true },
          { name: "background_image", label: "Background Image", type: "image", required: true },
        ],
      },
      {
        slug: "story-feeling",
        title: "It Started With a Feeling",
        description:
          "Press Enter in the title to start the italic part. Leave an empty line in the description to start a new paragraph.",
        resource: "storyFeeling",
        body: "form",
        fields: [
          { name: "title", label: "Title", type: "textarea", required: true },
          { name: "description", label: "Description", type: "textarea", required: true },
          { name: "fragrances_count", label: "Fragrances Count", type: "number" },
          { name: "image", label: "Image", type: "image", required: true },
        ],
      },
      {
        slug: "story-boundaries",
        title: "Fragrance Without Boundaries",
        description: "Three cards, each with a title, a description and a picture.",
        resource: "storyBoundaries",
        body: "form",
        fields: [
          { name: "title1", label: "Card 1 Title", type: "text", required: true },
          { name: "description_1", label: "Card 1 Description", type: "textarea", required: true },
          { name: "pic_1", label: "Card 1 Picture", type: "image", required: true },
          { name: "title_2", label: "Card 2 Title", type: "text", required: true },
          { name: "description_2", label: "Card 2 Description", type: "textarea", required: true },
          { name: "pic_2", label: "Card 2 Picture", type: "image", required: true },
          { name: "title_3", label: "Card 3 Title", type: "text", required: true },
          { name: "description_3", label: "Card 3 Description", type: "textarea", required: true },
          { name: "pic_3", label: "Card 3 Picture", type: "image", required: true },
        ],
      },
      {
        slug: "story-expression",
        title: "From an Idea to an Expression",
        description:
          "Four steps and three pictures. Press Enter in the page title to start the italic line.",
        resource: "storyExpression",
        body: "form",
        fields: [
          { name: "page_title", label: "Page Title", type: "textarea", required: true },
          { name: "title_1", label: "Step 1 Title", type: "text", required: true },
          { name: "description_1", label: "Step 1 Description", type: "textarea", required: true },
          { name: "title_2", label: "Step 2 Title", type: "text", required: true },
          { name: "description_2", label: "Step 2 Description", type: "textarea", required: true },
          { name: "title_3", label: "Step 3 Title", type: "text", required: true },
          { name: "description_3", label: "Step 3 Description", type: "textarea", required: true },
          { name: "title_4", label: "Step 4 Title", type: "text", required: true },
          { name: "description_4", label: "Step 4 Description", type: "textarea", required: true },
          { name: "main_pic", label: "Main Picture", type: "image", required: true },
          { name: "small_pic_1", label: "Small Picture 1", type: "image", required: true },
          { name: "small_pic_2", label: "Small Picture 2", type: "image", required: true },
        ],
      },
      {
        slug: "story-world",
        title: "Mood and Memory",
        description:
          "A world shaped by mood and memory. Press Enter in the page title to start the italic line.",
        resource: "storyWorld",
        body: "form",
        fields: [
          { name: "page_title", label: "Page Title", type: "textarea", required: true },
          { name: "description", label: "Description", type: "textarea", required: true },
          { name: "description_4", label: "Extra Description", type: "textarea" },
          { name: "pic_1", label: "Picture 1 (Light)", type: "image", required: true },
          { name: "pic_2", label: "Picture 2 (Emotion)", type: "image", required: true },
          { name: "pic_3", label: "Picture 3 (Presence)", type: "image", required: true },
        ],
      },
    ],
  },

  {
    title: "Contact Page",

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
          { name: "title_2", label: "Let's Talk Title", type: "text", required: true },
          {
            name: "description_2",
            label: "Let's Talk Description",
            type: "textarea",
            required: true,
          },
          { name: "lets_talk_image", label: "Let's Talk Image", type: "image", required: true },
        ],
      },
      {
        slug: "contact-information",
        title: "Contact Information",
        description: "Email and address shown on the contact page.",
        resource: "contactInfo",
        body: "json",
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
        body: "json",
        fields: [
          { name: "fb_link", label: "Facebook Link", type: "url" },
          { name: "insta_link", label: "Instagram Link", type: "url" },
          { name: "twitter_link", label: "Twitter Link", type: "url" },
          { name: "ticktock_link", label: "TikTok Link", type: "url" },
        ],
      },
      {
        slug: "lets-talk",
        title: "Let's Talk",
        description: "Message sent from the Let's Talk form on the contact page",
        manager: "letsTalk",
      },
    ],
  },
];

export const dashboardSections = dashboardGroups.flatMap((group) =>
  group.sections.map((section) => ({ ...section, group: group.title })),
);

export const findSection = (slug) => dashboardSections.find((section) => section.slug === slug);
