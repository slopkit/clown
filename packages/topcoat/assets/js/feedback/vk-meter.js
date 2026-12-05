import { VkBase } from '@slopkit/core/vk-base.js';
import { escapeHtml } from '@slopkit/core/vk-utils.js';

const styles = `
  :host {
    display: block;
    width: 100%;
    font-family: var(--vk-font-family);
    font-size: var(--vk-font-size-sm);
  }

  .header {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: var(--vk-spacing-md);
    margin-bottom: var(--vk-spacing-xs);
  }

  .header--value-only {
    justify-content: flex-end;
  }

  .label {
    color: var(--vk-color-text);
    font-weight: var(--vk-font-weight-medium);
    letter-spacing: var(--vk-tracking-snug);
    min-width: 0;
  }

  .value {
    flex-shrink: 0;
    font-family: var(--vk-font-display);
    font-size: var(--vk-font-size-sm);
    font-weight: var(--vk-font-weight-semibold);
    font-variant-numeric: tabular-nums;
    color: var(--vk-color-text-secondary);
    letter-spacing: var(--vk-tracking-tight);
  }

  .value strong {
    color: var(--vk-color-text);
    font-weight: var(--vk-font-weight-bold);
  }

  .track-wrap {
    position: relative;
    padding-block: 2px;
  }

  .track {
    width: 100%;
    height: var(--height, 9px);
    background: var(--vk-color-surface-sunken);
    box-shadow: var(--vk-shadow-inner);
    border-radius: var(--vk-radius-full);
    overflow: hidden;
    position: relative;
  }

  .bar {
    height: 100%;
    width: 0%;
    border-radius: var(--vk-radius-full);
    background: linear-gradient(90deg, var(--vk-color-primary), var(--vk-color-primary-hover));
    transition: width var(--vk-transition-slow), background var(--vk-transition-base);
    position: relative;
    overflow: hidden;
  }

  .bar::after {
    content: '';
    position: absolute;
    inset: 0;
    background: linear-gradient(
      180deg,
      color-mix(in srgb, #fff 28%, transparent) 0%,
      transparent 55%,
      color-mix(in srgb, #000 6%, transparent) 100%
    );
    pointer-events: none;
  }

  :host([data-zone="success"]) .bar {
    background: linear-gradient(90deg, var(--vk-color-success), color-mix(in srgb, var(--vk-color-success) 75%, #000 6%));
  }
  :host([data-zone="warning"]) .bar {
    background: linear-gradient(90deg, var(--vk-color-warning), color-mix(in srgb, var(--vk-color-warning) 75%, #000 6%));
  }
  :host([data-zone="danger"]) .bar {
    background: linear-gradient(90deg, var(--vk-color-danger), var(--vk-color-danger-hover));
  }

  :host([variant="primary"]) .bar {
    background: linear-gradient(90deg, var(--vk-color-primary), var(--vk-color-primary-hover));
  }
  :host([variant="success"]) .bar {
    background: linear-gradient(90deg, var(--vk-color-success), color-mix(in srgb, var(--vk-color-success) 75%, #000 6%));
  }
  :host([variant="warning"]) .bar {
    background: linear-gradient(90deg, var(--vk-color-warning), color-mix(in srgb, var(--vk-color-warning) 75%, #000 6%));
  }
  :host([variant="danger"]) .bar {
    background: linear-gradient(90deg, var(--vk-color-danger), var(--vk-color-danger-hover));
  }

  .marker {
    position: absolute;
    top: 0;
    bottom: 0;
    width: 2px;
    margin-left: -1px;
    background: color-mix(in srgb, var(--vk-color-text) 18%, transparent);
    border-radius: 1px;
    pointer-events: none;
    z-index: 1;
  }

  .marker.low { background: color-mix(in srgb, var(--vk-color-warning) 55%, transparent); }
  .marker.high { background: color-mix(in srgb, var(--vk-color-danger) 45%, transparent); }

  :host([size="sm"]) { --height: 5px; }
  :host([size="md"]) { --height: 9px; }
  :host([size="lg"]) { --height: 14px; }

  @media (prefers-reduced-motion: reduce) {
    .bar { transition: none; }
  }
`;

/** @returns {'success' | 'warning' | 'danger'} */
function meterZone(value, low, high, optimum) {
  let category;
  if (optimum < low) {
    if (value <= low) category = 'danger';
    else if (value <= high) category = 'warning';
    else category = 'success';
  } else if (optimum > high) {
    if (value >= high) category = 'danger';
    else if (value >= low) category = 'warning';
    else category = 'success';
  } else if (value <= low || value >= high) {
    category = 'danger';
  } else if (value === optimum) {
    category = 'success';
  } else {
    category = 'warning';
  }
  return category;
}

function pct(value, min, max) {
  const span = max - min;
  if (span <= 0) return 0;
  return Math.min(100, Math.max(0, ((value - min) / span) * 100));
}

/**
 * @vk-component
 * Threshold-aware gauge for quotas, confidence, and KPIs. Colors adapt to low/high/optimum zones.
 * @category feedback
 * @attr value number
 * @attr min number
 * @attr max number
 * @attr low number - Lower threshold (default 25% of range)
 * @attr high number - Upper threshold (default 75% of range)
 * @attr optimum number - Ideal value; drives auto coloring
 * @attr label string
 * @attr variant string values=primary|success|warning|danger - Override auto zone color
 * @attr size string values=sm|md|lg
 * @attr show-markers boolean - Show low/high threshold ticks
 * @slot default - Main content
 * @example <vk-meter label="Quota" value="72" min="0" max="100"></vk-meter>
 */
export class VkMeter extends VkBase {
  static tag = 'vk-meter';
  static observedAttributes = ['label', 'value', 'min', 'max', 'low', 'high', 'optimum', 'variant', 'size', 'show-markers'];

  render() {
    const min = Number(this.getAttribute('min') ?? 0);
    const max = Number(this.getAttribute('max') ?? 100);
    const val = Number(this.getAttribute('value') ?? 0);
    const clamped = Math.min(Math.max(val, min), max);
    const span = max - min;
    const low = Number(this.getAttribute('low') ?? min + span * 0.25);
    const high = Number(this.getAttribute('high') ?? min + span * 0.75);
    const optimum = Number(this.getAttribute('optimum') ?? max);
    const label = this.getAttribute('label') || '';
    const variant = this.getAttribute('variant');
    const showMarkers = this.hasAttribute('show-markers') || this.getAttribute('show-markers') === 'true';

    const zone = variant ? null : meterZone(clamped, low, high, optimum);
    if (zone) {
      this.dataset.zone = zone;
    } else {
      delete this.dataset.zone;
    }

    const fillPct = pct(clamped, min, max);
    const lowPct = pct(low, min, max);
    const highPct = pct(high, min, max);
    const pctLabel = Math.round(fillPct);

    const valueHtml = `<div class="value" part="value"><strong>${clamped}</strong> / ${max} <span aria-hidden="true">(${pctLabel}%)</span></div>`;
    const headerHtml = label
      ? `<div class="header"><div class="label">${escapeHtml(label)}</div>${valueHtml}</div>`
      : `<div class="header header--value-only">${valueHtml}</div>`;

    const markersHtml = showMarkers && span > 0
      ? `<span class="marker low" style="left:${lowPct}%" aria-hidden="true"></span>
         <span class="marker high" style="left:${highPct}%" aria-hidden="true"></span>`
      : '';

    const accessibleName = escapeHtml(label || 'Meter');

    this._shadow.innerHTML = `
      <style>${styles}</style>
      ${headerHtml}
      <div class="track-wrap">
        <div
          class="track"
          part="meter"
          role="meter"
          aria-label="${accessibleName}"
          aria-valuenow="${clamped}"
          aria-valuemin="${min}"
          aria-valuemax="${max}"
        >
          <div class="bar" style="width:${fillPct}%"></div>
        </div>
        ${markersHtml}
      </div>
    `;
  }
}

VkMeter.define();
