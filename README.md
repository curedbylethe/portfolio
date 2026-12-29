# Parsa Jahanbani — Portfolio

Welcome! This is the source for my portfolio at
[curedbylethe.github.io/portfolio](https://curedbylethe.github.io/portfolio):
a collection of projects, case studies, and occasional writing.

I'm a product engineer with three years in fintech and research infrastructure.

This site started from
[Timothy Lin's Tailwind Next.js Starter Blog](https://github.com/timlrx/tailwind-nextjs-starter-blog).
Thanks for the solid foundation.

## Analytics and Search Console

Add the following repository variables in **Settings → Secrets and variables → Actions → Variables**.

- `NEXT_UMAMI_ID` is the Umami Cloud website ID. `UMAMI_SCRIPT_URL` is the HTTPS tracker URL from
  that website's tracking code. Use the supplied Umami Cloud URL, typically
  `https://cloud.umami.is/script.js`.
- `GOOGLE_SITE_VERIFICATION` is the content value of Google's HTML verification tag for
  `https://curedbylethe.github.io/portfolio/`.

The Pages build embeds these public values. Umami runs on the production HTTPS hostname under
`/portfolio`. Local development, tests, unconfigured builds and other hosts do not load the
tracker. To disable analytics, clear either Umami variable and publish a new export.

The tracker receives one pageview per committed pathname, including direct loads and back or
forward navigation. The Send hook drops URL fragments and limits attribution to approved source
and medium values. For example, share a link with `?utm_source=linkedin&utm_medium=social`.
Referrers contain origins only. The site honors Do Not Track and Global Privacy Control when
exposed by the browser. The Pages export does not apply the runtime CSP from `next.config.js`.

Every custom event includes `source_type` and `source_slug`, derived from the source page.

| Event           | Additional properties | What it measures                                                                                                               |
| --------------- | --------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `github_click`  | `repository`          | Opens a repository owned by curedbylethe, including links to files, issues and releases.                                       |
| `project_click` | `project`             | Follows a link to a different project dossier. Filter by article source to see which writing leads to projects.                |
| `article_click` | `article`             | Follows a link to another article from a dossier or article.                                                                   |
| `cv_download`   |                       | Clicks the CV link, measuring download intent.                                                                                 |
| `contact_click` | `channel`             | Activates an email or LinkedIn profile link. Compare this and CV clicks by source page for career-related interest.            |
| `article_read`  |                       | Reaches about 75% of the article body and spends 45 seconds with the tab visible, once per visit. This is an engagement proxy. |

Use regular anchor or Next Link components for repository, contact, project and article links.
The route-aware click listener also covers MDX and raw dossier anchors. Reuse
`CvDownloadLink` for CV downloads and keep `data-article-body` on the body in new post layouts.
The listener sends events without delaying navigation. Use pageviews and referrer origins to
compare article reach and discovery sources.

After deployment, confirm that Umami shows a real visit routed through the production site.
Use the browser Network panel to check one tracker load, pageview payloads and an event from a
relevant link. Check that the exported homepage source has the Google verification meta tag.
In Search Console, verify the URL-prefix property with the HTML tag method, leave the variable
set, and submit `https://curedbylethe.github.io/portfolio/sitemap.xml` in **Sitemaps**.
Google checks robots rules at the hostname root.

## Licence

[MIT](LICENSE)
