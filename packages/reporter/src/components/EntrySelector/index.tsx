type EntrySelectorProps = {
    entries: string[]
    onSelect: (id: string) => void
  }
  
  export function EntrySelector({ entries, onSelect }: EntrySelectorProps) {
    return (
      <select onChange={(e) => onSelect(e.target.value)}>
        <option value="">请选择入口</option>
        {entries.map(id => (
          <option key={id} value={id}>
            {id}
          </option>
        ))}
      </select>
    )
  }
  