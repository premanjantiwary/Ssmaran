/**
 * SMARAN Dependency-Free SVG Charting Engine
 * Supports baseline bands, honesty gaps (null for no-activity days),
 * accessible data-table toggles, and UTF-8 BOM CSV exports.
 */
window.SmaranCharts = {
  _esc: function(v) {
    return String(v == null ? "" : v)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  },

  renderLineChart: function(containerId, options) {
    const container = document.getElementById(containerId);
    if (!container) return;
    const data = options.data || [];
    const width = options.width || 620;
    const height = options.height || 260;
    const padding = 42;
    const activePoints = data.filter(d => d.value !== null && d.value !== undefined);

    if (activePoints.length < (options.minPoints || 1)) {
      container.innerHTML = `<div style="padding:32px;text-align:center;color:#4a6b63;font-size:16px;">${this._esc(options.emptyMessage || "Not enough activity sessions yet.")}</div>`;
      return;
    }

    const maxVal = options.maxVal || 100;
    const xStep = data.length > 1 ? (width - padding * 2) / (data.length - 1) : 0;

    let points = [];
    let svgContent = "";

    // Optional Personal Baseline Band
    if (options.baselineMin !== undefined && options.baselineMax !== undefined) {
      const yB1 = height - padding - (options.baselineMax / maxVal) * (height - padding * 2);
      const yB2 = height - padding - (options.baselineMin / maxVal) * (height - padding * 2);
      svgContent += `<rect x="${padding}" y="${yB1}" width="${width - padding * 2}" height="${Math.max(2, yB2 - yB1)}" fill="#e8f5ed" opacity="0.7" />`;
      svgContent += `<text x="${width - padding}" y="${yB1 - 4}" font-size="11" fill="#176d59" text-anchor="end">Personal Baseline</text>`;
    }

    // Grid lines
    [0, 25, 50, 75, 100].forEach(val => {
      const y = height - padding - (val / maxVal) * (height - padding * 2);
      svgContent += `<line x1="${padding}" y1="${y}" x2="${width - padding}" y2="${y}" stroke="#e0ede9" stroke-width="1" />`;
      svgContent += `<text x="${padding - 8}" y="${y + 4}" font-size="11" fill="#4a6b63" text-anchor="end">${val}%</text>`;
    });

    // Plot active days only; show subtle muted dot on axis for inactive days (never 0%)
    data.forEach((d, idx) => {
      const x = padding + idx * xStep;
      if (d.value !== null && d.value !== undefined) {
        const y = height - padding - (d.value / maxVal) * (height - padding * 2);
        points.push({ x, y, val: d.value, label: d.label });
      } else {
        svgContent += `<circle cx="${x}" cy="${height - padding}" r="2.5" fill="#c9ddd4"><title>${this._esc(d.label)}: No activity</title></circle>`;
      }
      if (data.length <= 16 || idx % 3 === 0 || idx === data.length - 1) {
        svgContent += `<text x="${x}" y="${height - padding + 18}" font-size="11" fill="#4a6b63" text-anchor="middle">${this._esc(d.label)}</text>`;
      }
    });

    if (points.length >= 3) {
      const pathD = points.map((p, i) => (i === 0 ? `M ${p.x} ${p.y}` : `L ${p.x} ${p.y}`)).join(" ");
      svgContent += `<path d="${pathD}" fill="none" stroke="#176d59" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />`;
    } else if (points.length === 2) {
      svgContent += `<path d="M ${points[0].x} ${points[0].y} L ${points[1].x} ${points[1].y}" fill="none" stroke="#176d59" stroke-width="2" stroke-dasharray="5,4" />`;
    }

    points.forEach(p => {
      svgContent += `<circle cx="${p.x}" cy="${p.y}" r="5.5" fill="#fff" stroke="#176d59" stroke-width="2.5" tabindex="0"><title>${this._esc(p.label)}: ${p.val}%</title></circle>`;
    });

    const tableRows = data.map(d =>
      `<tr><td style="padding:6px 10px;border-bottom:1px solid #e6efe9;">${this._esc(d.label)}</td><td style="padding:6px 10px;border-bottom:1px solid #e6efe9;">${d.value !== null && d.value !== undefined ? d.value + "%" : "No activity"}</td></tr>`
    ).join("");

    const tableId = `${containerId}-tbl`;
    const toggleId = `${containerId}-tgl`;
    const title = this._esc(options.title || "Activity Accuracy");

    container.innerHTML = `
      <div style="background:#fff;border-radius:12px;padding:16px;border:1px solid #d0e8df;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
          <div style="font-weight:700;color:#173d36;font-size:16px;">${title}</div>
          <button id="${toggleId}" type="button" style="padding:6px 12px;border-radius:8px;border:1px solid #c9ddd4;background:#f4f8f5;color:#173d36;font-size:14px;cursor:pointer;">View as table</button>
        </div>
        <svg viewBox="0 0 ${width} ${height}" style="width:100%;height:auto;" role="img" aria-label="${title}">
          ${svgContent}
        </svg>
        <div id="${tableId}" style="display:none;margin-top:10px;overflow-x:auto;">
          <table style="width:100%;border-collapse:collapse;font-size:14px;color:#173d36;">
            <thead><tr><th style="text-align:left;padding:6px 10px;border-bottom:2px solid #c9ddd4;">Date</th><th style="text-align:left;padding:6px 10px;border-bottom:2px solid #c9ddd4;">Accuracy</th></tr></thead>
            <tbody>${tableRows}</tbody>
          </table>
        </div>
      </div>
    `;

    const btn = document.getElementById(toggleId);
    const tbl = document.getElementById(tableId);
    if (btn && tbl) {
      btn.addEventListener("click", () => {
        const open = tbl.style.display === "block";
        tbl.style.display = open ? "none" : "block";
        btn.textContent = open ? "View as table" : "Hide table";
      });
    }
  },

  renderBarChart: function(containerId, options) {
    const container = document.getElementById(containerId);
    if (!container) return;
    const data = options.data || [];
    const width = options.width || 620;
    const height = options.height || 200;
    const padding = 36;
    const maxVal = Math.max(1, ...data.map(d => Number(d.value) || 0));
    const barSlot = data.length ? (width - padding * 2) / data.length : 20;
    const barW = Math.max(8, Math.min(28, barSlot * 0.65));

    let bars = "";
    data.forEach((d, i) => {
      const val = Number(d.value) || 0;
      const barH = val > 0 ? Math.max(4, (val / maxVal) * (height - padding * 2)) : 0;
      const x = padding + i * barSlot + (barSlot - barW) / 2;
      const y = height - padding - barH;
      if (barH > 0) {
        bars += `<rect x="${x}" y="${y}" width="${barW}" height="${barH}" rx="4" fill="#176d59"><title>${this._esc(d.label)}: ${val}</title></rect>`;
      } else {
        bars += `<line x1="${x}" y1="${height - padding}" x2="${x + barW}" y2="${height - padding}" stroke="#c9ddd4" stroke-width="2" />`;
      }
      if (data.length <= 14 || i % 2 === 0) {
        bars += `<text x="${x + barW / 2}" y="${height - padding + 16}" font-size="11" fill="#4a6b63" text-anchor="middle">${this._esc(d.label)}</text>`;
      }
    });

    const title = this._esc(options.title || "Sessions per day");
    container.innerHTML = `
      <div style="background:#fff;border-radius:12px;padding:16px;border:1px solid #d0e8df;margin-top:12px;">
        <div style="font-weight:700;color:#173d36;font-size:16px;margin-bottom:8px;">${title}</div>
        <svg viewBox="0 0 ${width} ${height}" style="width:100%;height:auto;" role="img" aria-label="${title}">${bars}</svg>
      </div>
    `;
  },

  exportCsvWithBom: function(filename, headers, rows) {
    const escCell = v => `"${String(v == null ? "" : v).replace(/"/g, '""')}"`;
    const lines = [headers.map(escCell).join(","), ...rows.map(r => r.map(escCell).join(","))];
    const blob = new Blob(["\uFEFF" + lines.join("\n")], { type: "text/csv;charset=utf-8" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    link.click();
    URL.revokeObjectURL(link.href);
  }
};
