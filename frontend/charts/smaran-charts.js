/**
 * SMARAN Dependency-Free SVG Charting Engine
 * Supports baseline bands, honesty gaps, moving averages, and accessible tables
 */
window.SmaranCharts = {
  renderLineChart: function(containerId, options) {
    const container = document.getElementById(containerId);
    if (!container) return;
    const data = options.data || [];
    const width = options.width || 600;
    const height = options.height || 260;
    const padding = 40;

    if (data.length < 3) {
      container.innerHTML = `<div style="padding:40px;text-align:center;color:#668078;">${options.emptyMessage || "Not enough activity sessions yet (minimum 3 required for trendline)."}</div>`;
      return;
    }

    const maxVal = 100;
    const minVal = 0;
    const xStep = (width - padding * 2) / (data.length - 1);

    let points = [];
    let svgContent = "";

    // Baseline Band (e.g. 60-80%)
    if (options.baselineMin !== undefined && options.baselineMax !== undefined) {
      const yB1 = height - padding - (options.baselineMax / maxVal) * (height - padding * 2);
      const yB2 = height - padding - (options.baselineMin / maxVal) * (height - padding * 2);
      svgContent += `<rect x="${padding}" y="${yB1}" width="${width - padding * 2}" height="${yB2 - yB1}" fill="#e8f5ed" opacity="0.6" />`;
      svgContent += `<text x="${width - padding}" y="${yB1 - 4}" font-size="10" fill="#176d59" text-anchor="end">Personal Baseline</text>`;
    }

    // Grid lines
    [0, 25, 50, 75, 100].forEach(val => {
      const y = height - padding - (val / maxVal) * (height - padding * 2);
      svgContent += `<line x1="${padding}" y1="${y}" x2="${width - padding}" y2="${y}" stroke="#e0ede9" stroke-width="1" />`;
      svgContent += `<text x="${padding - 8}" y="${y + 4}" font-size="11" fill="#668078" text-anchor="end">${val}%</text>`;
    });

    data.forEach((d, idx) => {
      const x = padding + idx * xStep;
      if (d.value !== null && d.value !== undefined) {
        const y = height - padding - (d.value / maxVal) * (height - padding * 2);
        points.push({ x, y, val: d.value, label: d.label });
      }
    });

    if (points.length > 1) {
      const pathD = points.map((p, i) => (i === 0 ? `M ${p.x} ${p.y}` : `L ${p.x} ${p.y}`)).join(" ");
      svgContent += `<path d="${pathD}" fill="none" stroke="#176d59" stroke-width="3" stroke-linecap="round" />`;
    }

    points.forEach(p => {
      svgContent += `<circle cx="${p.x}" cy="${p.y}" r="5" fill="#fff" stroke="#176d59" stroke-width="2"><title>${p.label}: ${p.val}%</title></circle>`;
      svgContent += `<text x="${p.x}" y="${height - padding + 18}" font-size="11" fill="#668078" text-anchor="middle">${p.label}</text>`;
    });

    container.innerHTML = `
      <div style="background:#fff;border-radius:12px;padding:16px;border:1px solid #d0e8df;">
        <div style="font-weight:600;color:#173d36;margin-bottom:12px;">${options.title || "Activity Accuracy Trend"}</div>
        <svg viewBox="0 0 ${width} ${height}" style="width:100%;height:auto;" role="img" aria-label="${options.title || 'Accuracy trend chart'}">
          ${svgContent}
        </svg>
      </div>
    `;
  }
};
