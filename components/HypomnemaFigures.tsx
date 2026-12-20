import type { ReactNode } from 'react'

export function HypomnemaBranchDiagram() {
  return (
    <div
      className="branch-diagram"
      role="img"
      aria-label="An independent source history with commits s1, s2, s3, and an independent orphan archive history with a root, a1 and a2. There are no parent links between the two histories."
    >
      <div className="lane">
        <div className="lane-title">
          main<small>Source commits</small>
        </div>
        <div className="nodes">
          <span className="node">s1</span>
          <i className="connector" />
          <span className="node">s2</span>
          <i className="connector" />
          <span className="node">s3</span>
        </div>
      </div>
      <div className="lane">
        <div className="lane-title">
          forge-history<small>Observed forge records</small>
        </div>
        <div className="nodes">
          <span className="node">root</span>
          <i className="connector" />
          <span className="node">a1</span>
          <i className="connector" />
          <span className="node last">a2</span>
        </div>
      </div>
    </div>
  )
}

export function HypomnemaWorkflow({ children }: { children: ReactNode }) {
  return <ol className="workflow-list">{children}</ol>
}

export function HypomnemaValidationTable({ children }: { children: ReactNode }) {
  return (
    <div className="table-wrap">
      <table className="data-table">{children}</table>
    </div>
  )
}

export function HypomnemaResearchLink({ file, children }: { file: string; children: ReactNode }) {
  return <a href={`${process.env.BASE_PATH || ''}/static/${file}`}>{children}</a>
}
