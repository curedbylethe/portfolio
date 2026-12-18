import CvDownloadLink from './CvDownloadLink'

export default function Footer() {
  return (
    <footer className="fp-footer">
      <div className="fp-footer-inner flex flex-wrap items-center gap-x-4 gap-y-2">
        <a href="mailto:jahanbani73@gmail.com">@Contact Me</a>
        <CvDownloadLink className="fp-project-button fp-project-button-secondary" />
      </div>
    </footer>
  )
}
