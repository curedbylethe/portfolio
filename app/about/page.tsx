import { Authors, allAuthors } from 'contentlayer/generated'
import { MDXLayoutRenderer } from 'pliny/mdx-components'
import CvDownloadLink from '@/components/CvDownloadLink'
import AuthorLayout from '@/layouts/AuthorLayout'
import { genPageMetadata } from 'app/seo'

export const metadata = genPageMetadata({ title: 'About' })

export default function Page() {
  const author = allAuthors.find((p) => p.slug === 'default') as Authors

  return (
    <>
      <AuthorLayout>
        <MDXLayoutRenderer code={author.body.code} components={{ CvDownloadLink }} />
      </AuthorLayout>
    </>
  )
}
