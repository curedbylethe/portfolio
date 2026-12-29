import Link from 'next/link'

export default function CvDownloadLink({
  className = '',
  children,
}: {
  className?: string
  children?: React.ReactNode
}) {
  return (
    <Link
      data-cv-download
      href="/static/Parsa_Jahanbani_CV.pdf"
      download
      prefetch={false}
      className={className}
    >
      {children ?? 'Download CV'}
    </Link>
  )
}
