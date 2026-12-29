const siteOrigin = 'https://curedbylethe.github.io'

/** @type {import("pliny/config").PlinyConfig } */
const siteMetadata = {
  title: 'Parsa Jahanbani',
  author: 'Parsa Jahanbani',
  headerTitle: 'Parsa Jahanbani',
  description:
    'Product engineer. 3 years in fintech and research infrastructure. React, Next.js, TypeScript, Node.js, Fastify, PostgreSQL, Redis, BullMQ. Rust/Go for CLI and systems work.',
  language: 'en-us',
  theme: 'system', // system, dark or light
  siteUrl: `${siteOrigin}/portfolio`, // derived from .github/workflows/pages.yml
  siteRepo: 'https://github.com/curedbylethe/portfolio',
  siteLogo: `${process.env.BASE_PATH || ''}/static/images/logo.png`,
  socialBanner: new URL(
    `${process.env.BASE_PATH || ''}/static/images/portfolio-social-preview.png`,
    siteOrigin
  ).href,
  mastodon: '',
  email: '',
  github: 'https://github.com/curedbylethe',
  x: '',
  facebook: '',
  youtube: '',
  linkedin: '',
  threads: '',
  instagram: '',
  medium: '',
  bluesky: '',
  locale: 'en-US',
  // set to true if you want a navbar fixed to the top
  stickyNav: false,
  newsletter: {
    // supports mailchimp, buttondown, convertkit, klaviyo, revue, emailoctopus, beehive
    // Please add your .env file and modify it according to your selection
    provider: 'buttondown',
  },
  search: {
    provider: 'kbar', // kbar or algolia
    kbarConfig: {
      searchDocumentsPath: `${process.env.BASE_PATH || ''}/search.json`, // path to load documents to search
    },
  },
}

module.exports = siteMetadata
