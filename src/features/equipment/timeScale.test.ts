import { expect, test } from 'vitest'
import { timeTicks, valueTicks } from './timeScale'

test('數值刻度涵蓋所有資料，數值都相同時也有範圍', () => {
  expect(valueTicks([25, 67.8])).toEqual([20, 40, 60, 80])
  expect(valueTicks([0.1, 0.3])).toEqual([0.1, 0.2, 0.3])
  for (const values of [[0], [12, 12], [-5, -5]]) {
    const ticks = valueTicks(values)
    expect(ticks.length).toBeGreaterThan(1)
    expect(ticks[0]).toBeLessThanOrEqual(values[0])
    expect(ticks.at(-1)).toBeGreaterThanOrEqual(values[0])
  }
})

test('24 小時每 6 小時一格，7 天每天一格', () => {
  const to = new Date(2026, 4, 15, 16, 20).getTime()
  const labels = (hours: number) => timeTicks(to - hours * 3_600_000, to).map(({ label }) => label)

  expect(labels(24)).toEqual(['18:00', '00:00', '06:00', '12:00'])
  expect(labels(168)).toEqual(['5/9', '5/10', '5/11', '5/12', '5/13', '5/14', '5/15'])
})
