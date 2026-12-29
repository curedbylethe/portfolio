import { describe, expect, it } from 'vitest'
import {
  isPortfolioUrl,
  linkEvent,
  pageUrl,
  portfolioOrigin,
  referrerOrigin,
} from './portfolio-analytics'

const portfolio = (path: string) => new URL('/portfolio' + path, portfolioOrigin)
const article = portfolio('/blog/example/?token=source#heading')

describe('portfolio analytics payloads', () => {
  it('limits tracking to the production origin and base path', () => {
    expect(isPortfolioUrl(portfolio('/'))).toBe(true)
    expect(isPortfolioUrl(portfolio('-fork/'))).toBe(false)
    expect(isPortfolioUrl(new URL('https://fork.github.io/portfolio/'))).toBe(false)
  })

  it('retains only approved campaign values and external referrer origins', () => {
    expect(pageUrl(portfolio('/blog/example?utm_source=LinkedIn&utm_medium=email&token=x#b'))).toBe(
      portfolio('/blog/example/?utm_source=linkedin&utm_medium=email').href
    )
    expect(pageUrl(portfolio('/?utm_source=private%40example.com&utm_campaign=private'))).toBe(
      portfolio('/').href
    )
    expect(referrerOrigin('https://www.reddit.com/r/posts/?private=value#private')).toBe(
      'https://www.reddit.com'
    )
  })

  it('distinguishes authored repositories from profile and third-party links', () => {
    expect(linkEvent(article, new URL('https://github.com/curedbylethe'), false)).toBeUndefined()
    expect(linkEvent(article, new URL('https://github.com/other/engentic'), false)).toBeUndefined()
    expect(
      linkEvent(article, new URL('https://github.com/curedbylethe/Engentic/issues/1?t=x'), false)
    ).toEqual({
      name: 'github_click',
      data: { source_type: 'article', source_slug: 'example', repository: 'engentic' },
    })
  })

  it('limits navigation events to deliberate project and article links', () => {
    expect(linkEvent(article, portfolio('/blog/example/#another-heading'), false)).toBeUndefined()
    expect(linkEvent(portfolio('/blog/'), article, false)).toBeUndefined()
    expect(linkEvent(article, portfolio('/projects/engentic/#results'), false)).toEqual({
      name: 'project_click',
      data: { source_type: 'article', source_slug: 'example', project: 'engentic' },
    })
    expect(linkEvent(portfolio('/projects/engentic/'), article, false)).toEqual({
      name: 'article_click',
      data: { source_type: 'project', source_slug: 'engentic', article: 'example' },
    })
  })

  it('records career actions without destination contact details', () => {
    expect(linkEvent(portfolio('/about/'), new URL('mailto:private@example.com'), false)).toEqual({
      name: 'contact_click',
      data: { source_type: 'about', source_slug: 'about', channel: 'email' },
    })
    expect(linkEvent(portfolio('/'), portfolio('/static/cv.pdf'), true)).toEqual({
      name: 'cv_download',
      data: { source_type: 'page', source_slug: 'home' },
    })
  })
})
