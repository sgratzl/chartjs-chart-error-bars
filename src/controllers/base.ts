import type { Scale } from 'chart.js';

export interface IErrorBarXDataPoint {
  /**
   * the actual value
   */
  x: number;
  /**
   * the minimal absolute error bar value
   */
  xMin: number | number[];
  /**
   * the maximal absolute error bar value
   */
  xMax: number | number[];
}

export interface IErrorBarYDataPoint {
  /**
   * the actual value
   */
  y: number;
  /**
   * the minimal absolute error bar value
   */
  yMin: number | number[];
  /**
   * the maximal absolute error bar value
   */
  yMax: number | number[];
}

export interface IErrorBarRDataPoint {
  /**
   * the actual value
   */
  r: number;
  /**
   * the minimal absolute error bar value
   */
  rMin: number | number[];
  /**
   * the maximal absolute error bar value
   */
  rMax: number | number[];
}

export interface IErrorBarXYDataPoint extends IErrorBarXDataPoint, IErrorBarYDataPoint {}

export function getMinMax(
  scale: Scale,
  superMethod: (scale: Scale) => { min: number; max: number }
): { min: number; max: number } {
  const { axis } = scale;

  scale.axis = `${axis}MinMin`;
  const { min } = superMethod(scale);

  scale.axis = `${axis}MaxMax`;
  const { max } = superMethod(scale);

  scale.axis = axis;
  return { min, max };
}

function computeExtrema(v: number, vm: number | number[], op: (...args: number[]) => number) {
  if (Array.isArray(vm)) {
    return op(v, ...vm);
  }
  if (typeof vm === 'number') {
    return op(v, vm);
  }
  return v;
}

export function parseErrorNumberData(parsed: any[], scale: Scale, data: any[], start: number, count: number): void {
  const axis = typeof scale === 'string' ? scale : scale.axis;
  const vMin = `${axis}Min`;
  const vMax = `${axis}Max`;
  const vMinMin = `${axis}MinMin`;
  const vMaxMax = `${axis}MaxMax`;
  for (let i = 0; i < count; i += 1) {
    const index = i + start;
    const p = parsed[i];
    p[vMin] = typeof data[index] === 'object' ? data[index][vMin] : null;
    p[vMax] = typeof data[index] === 'object' ? data[index][vMax] : null;
    p[vMinMin] = computeExtrema(p[axis], p[vMin], Math.min);
    p[vMaxMax] = computeExtrema(p[axis], p[vMax], Math.max);
  }
}

export function parseErrorLabelData(parsed: any[], scale: Scale, start: number, count: number): void {
  const { axis } = scale;
  const labels = scale.getLabels();
  for (let i = 0; i < count; i += 1) {
    const index = i + start;
    const p = parsed[i];
    p[axis] = scale.parse(labels[index], index);
  }
}

/**
 * When `parsing` is disabled, Chart.js uses the raw data array as `meta._parsed`
 * and never calls `parseObjectData`/`parsePrimitiveData`, so the error bar values
 * are not prepared. Copy the parsed array and the affected range so the raw data is not mutated, then
 * let the caller run its error data parsing on the copies.
 */
export function prepareUnparsedErrorData(
  meta: { _parsed: any[] },
  start: number,
  count: number
): Record<string, unknown>[] {
  meta._parsed = meta._parsed.slice();
  const parsed: Record<string, unknown>[] = [];
  for (let i = 0; i < count; i += 1) {
    const item = meta._parsed[i + start];
    const copy = item !== null && typeof item === 'object' ? { ...item } : item;
    meta._parsed[i + start] = copy;
    parsed.push(copy);
  }
  return parsed;
}
