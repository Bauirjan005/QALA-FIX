import { STATUS_LABELS } from '../types'
import type { ReportStatus } from '../types'

const COLORS: Record<ReportStatus, string> = {
  NEW: '#1976d2',
  IN_REVIEW: '#f9a825',
  IN_PROGRESS: '#ef6c00',
  RESOLVED: '#2e7d32',
  REJECTED: '#c62828',
}

export default function StatusBadge({ status }: { status: ReportStatus }) {
  return (
    <span
      style={{
        background: COLORS[status],
        color: status === 'IN_REVIEW' ? '#212121' : 'white',
        borderRadius: 12,
        padding: '2px 10px',
        fontSize: 12,
        whiteSpace: 'nowrap',
      }}
    >
      {STATUS_LABELS[status]}
    </span>
  )
}