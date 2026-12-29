import type { ReactNode } from 'react'
import type { CoreContent } from 'pliny/utils/contentlayer'
import type { Blog } from 'contentlayer/generated'
import Link from 'next/link'
import './hypomnema.css'

export default function HypomnemaLayout({
  content,
  children,
}: {
  content: CoreContent<Blog>
  children: ReactNode
}) {
  const { date, title, tags } = content

  return (
    <article className="fp-article hypomnema">
      <header className="fp-article-heading">
        <Link href="/blog" className="fp-detail-back">
          ← Back to Blog
        </Link>
        <p className="fp-detail-date">
          <time dateTime={date.slice(0, 10)}>{date.slice(0, 10).replaceAll('-', '.')}</time>
        </p>
        <h1>{title}</h1>
        <div className="fp-detail-tags" aria-label="Post topics">
          {tags?.map((tag) => (
            <span key={tag}>{tag}</span>
          ))}
        </div>
      </header>
      <div data-article-body={content.slug} className="fp-article-content">
        {children}
      </div>
      <nav className="fp-post-pagination" aria-label="Post navigation">
        <Link href="/blog">← All posts</Link>
      </nav>
    </article>
  )
}
