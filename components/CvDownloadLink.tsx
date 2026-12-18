import Link from 'next/link'

export default function CvDownloadLink({ className }: { className: string }) {
  return (
    <Link href="/static/Parsa_Jahanbani_CV.pdf" download prefetch={false} className={className}>
      Download CV
    </Link>
  )
}
