import { TIME_RANGE_LABELS, TIME_RANGES, type TimeRange } from './types'

export function RangePicker({ value, onChange }: { value: TimeRange; onChange: (range: TimeRange) => void }) {
  return (
    <fieldset className="range-picker">
      <legend>統計範圍</legend>
      {TIME_RANGES.map((range) => (
        <label key={range}>
          <input type="radio" name="range" checked={range === value} onChange={() => onChange(range)} />
          {TIME_RANGE_LABELS[range]}
        </label>
      ))}
    </fieldset>
  )
}
