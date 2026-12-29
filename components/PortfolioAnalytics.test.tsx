import { act, fireEvent, render, waitFor } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import PortfolioAnalytics from './PortfolioAnalytics'

const route = vi.hoisted(() => ({ pathname: '/', ready: undefined as (() => void) | undefined }))

vi.mock('next/navigation', () => ({ usePathname: () => route.pathname }))
vi.mock('next/script', () => ({
  default: ({ onReady }: { onReady: () => void }) => {
    route.ready = onReady
    return null
  },
}))

afterEach(() => {
  vi.unstubAllGlobals()
  delete window.umami
  delete window.portfolioBeforeSend
})

it('preserves committed pageviews and clicks while the tracker loads', async () => {
  const origin = 'https://curedbylethe.github.io'
  const src = 'https://cloud.umami.is/script.js'
  const page = () => (
    <>
      <PortfolioAnalytics id="test-site" src={src} />
      <a href="mailto:private@example.com" onClick={(event) => event.preventDefault()}>
        Contact
      </a>
    </>
  )
  const payloads: object[] = []
  vi.stubGlobal('location', new URL(origin + '/portfolio/?utm_source=linkedin&token=private'))

  const view = render(page())
  await waitFor(() => expect(route.ready).toBeDefined())

  route.pathname = '/blog/'
  vi.stubGlobal('location', new URL(origin + '/portfolio/blog/'))
  view.rerender(page())

  route.pathname = '/blog/example/'
  vi.stubGlobal('location', new URL(origin + '/portfolio/blog/example/'))
  view.rerender(page())
  fireEvent.click(view.getByText('Contact'))

  window.umami = {
    async track(prepare) {
      payloads.push(prepare({ url: '', referrer: '', title: '' }))
    },
  }
  act(() => route.ready?.())

  expect(payloads).toEqual([
    expect.objectContaining({ url: origin + '/portfolio/?utm_source=linkedin' }),
    expect.objectContaining({ url: origin + '/portfolio/blog/' }),
    expect.objectContaining({ url: origin + '/portfolio/blog/example/' }),
    expect.objectContaining({
      name: 'contact_click',
      url: origin + '/portfolio/blog/example/',
      data: { source_type: 'article', source_slug: 'example', channel: 'email' },
    }),
  ])
})
