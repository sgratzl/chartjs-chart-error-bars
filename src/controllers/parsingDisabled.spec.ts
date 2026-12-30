import { registry, LinearScale, CategoryScale } from 'chart.js';
import createChart from '../__tests__/createChart';
import { BarWithErrorBarsController } from './BarWithErrorBarsController';
import { BarWithErrorBar } from '../elements';
import { describe, beforeAll, test, expect } from 'vitest';

describe('parsing disabled', () => {
  beforeAll(() => {
    registry.addControllers(BarWithErrorBarsController);
    registry.addElements(BarWithErrorBar);
    registry.addScales(LinearScale, CategoryScale);
  });

  test('prepares error bar values when parsing is false', async () => {
    const data = [
      { x: 'A', y: 4, yMin: 1, yMax: 6 },
      { x: 'B', y: 2, yMin: 1, yMax: 4 },
    ];
    const create = (parsing: boolean) =>
      createChart({
        type: BarWithErrorBarsController.id as any,
        data: {
          labels: ['A', 'B'],
          datasets: [{ data: data as any }],
        },
        options: { parsing } as any,
      });

    const parsed = create(true);
    const unparsed = create(false);
    await new Promise((resolve) => setTimeout(resolve, 150));

    const props = (chart: typeof parsed) =>
      chart.chart.getDatasetMeta(0).data.map((e: any) => {
        const p = e.getProps(['y', 'yMin', 'yMax']);
        return { y: p.y, yMin: p.yMin, yMax: p.yMax };
      });

    expect((unparsed.chart.scales.y as any).max).toBe((parsed.chart.scales.y as any).max);
    expect(props(unparsed)).toEqual(props(parsed));
    expect(data).toEqual([
      { x: 'A', y: 4, yMin: 1, yMax: 6 },
      { x: 'B', y: 2, yMin: 1, yMax: 4 },
    ]);
  });
});
