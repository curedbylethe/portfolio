export const portfolioOrigin = 'https://curedbylethe.github.io'
export const portfolioBasePath = '/portfolio'

export function isPortfolioUrl(url: URL) {
  return (
    url.origin === portfolioOrigin &&
    (url.pathname === portfolioBasePath || url.pathname.startsWith(portfolioBasePath + '/'))
  )
}

const campaigns = {
  utm_source: ['linkedin', 'reddit', 'github', 'hackernews', 'newsletter', 'mastodon', 'bluesky'],
  utm_medium: ['social', 'organic', 'referral', 'email'],
}

export function pageUrl(url: URL) {
  const clean = new URL(url.pathname.replace(/\/$/, '') + '/', url.origin)
  for (const [key, values] of Object.entries(campaigns)) {
    const value = url.searchParams.get(key)?.toLowerCase()
    if (value && values.includes(value)) clean.searchParams.set(key, value)
  }
  return clean.href
}

export function referrerOrigin(referrer: string) {
  try {
    const url = new URL(referrer, portfolioOrigin)
    return /^https?:$/.test(url.protocol) && referrer ? url.origin : ''
  } catch {
    return ''
  }
}

function sourcePage(url: URL) {
  const path = url.pathname.slice(portfolioBasePath.length).replace(/^\/|\/$/g, '')
  const [section, ...segments] = path.split('/')
  const slug = segments.join('/')
  const safeSlug = /^[a-z\d_-]+(?:\/[a-z\d_-]+)*$/i.test(slug) ? slug : ''
  if (section === 'blog' && safeSlug && !safeSlug.startsWith('page/')) {
    return { source_type: 'article', source_slug: safeSlug }
  }
  if (section === 'projects' && safeSlug) {
    return { source_type: 'project', source_slug: safeSlug }
  }
  if (['blog', 'projects', 'about', 'tags'].includes(section)) {
    return { source_type: section, source_slug: section }
  }
  return { source_type: 'page', source_slug: section ? 'other' : 'home' }
}

export function linkEvent(source: URL, destination: URL, downloadCv: boolean) {
  const data = sourcePage(source)
  if (downloadCv) return { name: 'cv_download', data }
  if (destination.protocol === 'mailto:') {
    return { name: 'contact_click', data: { ...data, channel: 'email' } }
  }
  if (
    ['https://linkedin.com', 'https://www.linkedin.com'].includes(destination.origin) &&
    destination.pathname.startsWith('/in/')
  ) {
    return { name: 'contact_click', data: { ...data, channel: 'linkedin' } }
  }
  if (destination.origin === 'https://github.com') {
    const repository = destination.pathname.match(/^\/curedbylethe\/([\w.-]+)(?:\/|$)/i)?.[1]
    if (repository) {
      return { name: 'github_click', data: { ...data, repository: repository.toLowerCase() } }
    }
  }
  if (!isPortfolioUrl(destination)) return
  const target = sourcePage(destination)
  if (target.source_type === data.source_type && target.source_slug === data.source_slug) return
  if (target.source_type === 'project') {
    return { name: 'project_click', data: { ...data, project: target.source_slug } }
  }
  if (target.source_type === 'article' && ['article', 'project'].includes(data.source_type)) {
    return { name: 'article_click', data: { ...data, article: target.source_slug } }
  }
}
