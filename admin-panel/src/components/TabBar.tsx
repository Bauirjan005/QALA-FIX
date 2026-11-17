interface Tab<T extends string> {
  id: T
  label: string
}

interface Props<T extends string> {
  tabs: Tab<T>[]
  active: T
  onChange: (id: T) => void
}

export default function TabBar<T extends string>({ tabs, active, onChange }: Props<T>) {
  return (
    <div
      role="tablist"
      style={{ display: 'flex', gap: 4, borderBottom: '1px solid #ddd', margin: '16px 0' }}
    >
      {tabs.map((tab) => {
        const selected = tab.id === active
        return (
          <button
            key={tab.id}
            role="tab"
            aria-selected={selected}
            onClick={() => onChange(tab.id)}
            style={{
              background: 'none',
              borderTop: 'none',
              borderLeft: 'none',
              borderRight: 'none',
              borderBottom: selected ? '3px solid #1976d2' : '3px solid transparent',
              color: selected ? '#1976d2' : '#444',
              fontWeight: selected ? 'bold' : 'normal',
              fontFamily: 'inherit',
              fontSize: 'inherit',
              cursor: 'pointer',
              padding: '8px 16px',
            }}
          >
            {tab.label}
          </button>
        )
      })}
    </div>
  )
}