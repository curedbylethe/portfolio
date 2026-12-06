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
  analytics: {
    // content security policy in the `next.config.js` file.
    // supports Plausible, Simple Analytics, Umami, Posthog or Google Analytics.
    umamiAnalytics: {
      // We use an env variable for this site to avoid other users cloning our analytics ID
      umamiWebsiteId: process.env.NEXT_UMAMI_ID, // e.g. 123e4567-e89b-12d3-a456-426614174000
      // You may also need to overwrite the script if you're storing data in the US - ex:
      // src: 'https://us.umami.is/script.js'
      // Remember to add 'us.umami.is' in `next.config.js` as a permitted domain for the CSP
    },
    // plausibleAnalytics: {
    //   plausibleDataDomain: '', // e.g. tailwind-nextjs-starter-blog.vercel.app
    // If you are hosting your own Plausible.
    //   src: '', // e.g. https://plausible.my-domain.com/js/script.js
    // },
    // simpleAnalytics: {},
    // posthogAnalytics: {
    //   posthogProjectApiKey: '', // e.g. 123e4567-e89b-12d3-a456-426614174000
    // },
    // googleAnalytics: {
    //   googleAnalyticsId: '', // e.g. G-XXXXXXX
    // },
  },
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
