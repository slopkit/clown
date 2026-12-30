export const HISTORY_SIZE = 40;
export const PEAK_FLOOR = 0.05;
export const TICK_MS = 33;
export const SCROLL_DURATION_MS = 500;

export const SCALE_FACTORS = {
  megabits: 1_000_000,
  megabytes: 1_000_000,
  raw: 1,
};

export function resolveScale(scale) {
  if (typeof scale === "number" && Number.isFinite(scale) && scale > 0) {
    return scale;
  }
  return SCALE_FACTORS[scale] || SCALE_FACTORS.raw;
}

export function scaleSample(value, scale) {
  const numeric = Number(value);
  if (!Number.isFinite(numeric) || numeric <= 0) {
    return 0;
  }
  return numeric / resolveScale(scale);
}

export function cssColor(name, fallback) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;
}

export function withAlpha(color, alpha) {
  if (color.startsWith("#")) {
    const hex = color.slice(1);
    const full = hex.length === 3
      ? hex.split("").map((c) => c + c).join("")
      : hex.padEnd(6, "0").slice(0, 6);
    const r = Number.parseInt(full.slice(0, 2), 16);
    const g = Number.parseInt(full.slice(2, 4), 16);
    const b = Number.parseInt(full.slice(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  if (color.startsWith("rgb(")) {
    return color.replace("rgb(", "rgba(").replace(")", `, ${alpha})`);
  }

  return color;
}

function chartMetrics(width, height) {
  return {
    width,
    height,
    step: width / (HISTORY_SIZE - 1),
  };
}

function valueToY(value, peak, height) {
  return height - (value / peak) * height * 0.9;
}

function scrollPoints(values, incomingValue, scrollProgress, metrics, peak) {
  if (values.length < 2) {
    return [];
  }

  const { height, step } = metrics;
  const points = [];

  for (let i = 0; i < values.length; i++) {
    const x = (i - scrollProgress) * step;
    let value = values[i];
    if (i === values.length - 1) {
      value = values[i] + (incomingValue - values[i]) * scrollProgress;
    }
    points.push({ x, y: valueToY(value, peak, height) });
  }

  if (scrollProgress > 0) {
    points.push({
      x: (values.length - scrollProgress) * step,
      y: valueToY(incomingValue, peak, height),
    });
  }

  return points;
}

function traceSeries(ctx, points, height) {
  ctx.moveTo(points[0].x, height);
  ctx.lineTo(points[0].x, points[0].y);
  for (let i = 1; i < points.length; i++) {
    ctx.lineTo(points[i].x, points[i].y);
  }
  ctx.lineTo(points[points.length - 1].x, height);
  ctx.closePath();
}

function drawSeries(ctx, points, height, fillTop, fillBottom) {
  if (points.length < 2) {
    return;
  }

  const gradient = ctx.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, fillTop);
  gradient.addColorStop(1, fillBottom);

  ctx.beginPath();
  traceSeries(ctx, points, height);
  ctx.fillStyle = gradient;
  ctx.fill();
}

export function seriesPeak(values, incomingValue) {
  return Math.max(...values, incomingValue, PEAK_FLOOR);
}

export function createDualSeriesHistory(primaryRaw, secondaryRaw, scale) {
  const history = { primary: [], secondary: [] };
  const primary = scaleSample(primaryRaw, scale);
  const secondary = scaleSample(secondaryRaw, scale);

  for (let i = 0; i < HISTORY_SIZE; i++) {
    const primaryWave = 0.78 + 0.14 * Math.sin(i / 3.1) + 0.08 * Math.sin(i / 1.4);
    const secondaryWave = 0.74 + 0.16 * Math.sin(i / 4.2 + 0.6) + 0.06 * Math.sin(i / 1.8);
    history.primary.push(Number((primary * primaryWave).toFixed(4)));
    history.secondary.push(Number((secondary * secondaryWave).toFixed(4)));
  }

  return history;
}

/** @type {WeakMap<HTMLCanvasElement, { cssW: number, cssH: number, bufW: number, bufH: number, dpr: number }>} */
const canvasSurfaceState = new WeakMap();

function syncCanvasSurface(canvas, width, height, dpr) {
  const bufW = Math.round(width * dpr);
  const bufH = Math.round(height * dpr);
  const prev = canvasSurfaceState.get(canvas);
  const sizeChanged = !prev
    || prev.cssW !== width
    || prev.cssH !== height
    || prev.bufW !== bufW
    || prev.bufH !== bufH
    || prev.dpr !== dpr;

  if (!sizeChanged) {
    return;
  }

  // Assigning canvas.width/height reallocates the GPU/CPU backing store; only do it on real changes.
  canvas.width = bufW;
  canvas.height = bufH;
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  canvasSurfaceState.set(canvas, { cssW: width, cssH: height, bufW, bufH, dpr });
}

export function drawDualSeriesSparkline(canvas, host, history, incoming, scrollProgress, peak, series) {
  if (!canvas || !host || history.primary.length < 2) {
    return;
  }

  const width = Math.max(host.clientWidth, 1);
  const height = Math.max(host.clientHeight, 1);
  const dpr = window.devicePixelRatio || 1;

  syncCanvasSurface(canvas, width, height, dpr);

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return;
  }

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, width, height);

  const metrics = chartMetrics(width, height);

  for (const config of series) {
    const points = scrollPoints(
      history[config.key],
      incoming[config.key],
      scrollProgress,
      metrics,
      peak,
    );
    const color = cssColor(config.cssVar, config.fallback);
    drawSeries(
      ctx,
      points,
      height,
      withAlpha(color, config.fillTopAlpha),
      withAlpha(color, config.fillBottomAlpha),
    );
  }
}
