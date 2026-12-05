
document.addEventListener("DOMContentLoaded", () => {
  const user = Auth.current();
  const apps = DB.apps;
  const count = (status) => apps.filter((a) => a.status === status).length;
  const hasData = apps.length > 0;
  const firstName = user.name.split(" ")[0];

  const hour = new Date().getHours();
  const part = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  document.getElementById("greeting").textContent = `${part}, ${firstName}`;
  document.getElementById("heroDate").textContent = TODAY.toLocaleDateString("en-MY", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

  const upcoming = apps.filter((a) => a.next && a.next.when && new Date(a.next.when) >= new Date(TODAY.toDateString()))
                      .sort((a, b) => a.next.when.localeCompare(b.next.when));
  const offers = apps.filter((a) => a.status === "Offer");
  const summary = document.getElementById("summary");

  if (!hasData) {
    summary.textContent = "Add the internships you apply for, and this page will map your route from first email to placement.";
    document.getElementById("seeAll").classList.add("d-none");
  } else {
    const first = apps.map((a) => a.applied).sort()[0];
    let text = `You have sent ${apps.length} application${apps.length === 1 ? "" : "s"} since ${fmtDate(first, { month: "long" })}. `;
    text += `${count("Interview")} ${count("Interview") === 1 ? "is" : "are"} at interview stage`;
    const offerDeadline = offers.filter((a) => a.next && a.next.when).map((a) => a.next.when).sort()[0];
    if (offers.length && offerDeadline) {
      text += `, and <mark>${offers.length} offer${offers.length === 1 ? "" : "s"} need${offers.length === 1 ? "s" : ""} your reply by ${fmtDate(offerDeadline, { day: "numeric", month: "long" })}</mark>.`;
    } else if (offers.length) {
      text += `, and <mark>${offers.length} offer${offers.length === 1 ? " is" : "s are"} waiting for your reply</mark>.`;
    } else {
      text += ".";
    }
    summary.innerHTML = text;   
  }

  if (upcoming.length) {
    const n = upcoming[0];
    const days = daysBetween(TODAY.toDateString(), new Date(n.next.when).toDateString());
    document.getElementById("nextUp").innerHTML = `
      <a class="hero-next" href="applications.html?status=${n.status}">
        <span class="when">${days === 0 ? "Today" : days === 1 ? "Tomorrow" : `In ${days} days`}</span>
        <span class="text-truncate">${esc(n.next.what)}, ${esc(companyById(n.company).name)}</span>
      </a>`;
  }

  const STOPS = [
    { key: "Applied",   x: 70,  y: 250 },
    { key: "Interview", x: 210, y: 185 },
    { key: "Offer",     x: 350, y: 128 },
    { key: "Accepted",  x: 490, y: 64, label: "Placed" }
  ];
  const SEG = ["M20,288 C45,268 50,255 70,250", "S170,195 210,185", "S310,140 350,128", "S455,80 490,64", "S535,38 548,30"];
  const furthest = hasData ? Math.max(0, ...STOPS.map((s, i) => (count(s.key) ? i : 0))) : -1;
  const radius = (n) => 15 + Math.min(n, 12) * 1.7;

  const stopsSvg = STOPS.map((s, i) => {
    const n = count(s.key);
    const r = radius(n);
    return `
      <g class="stop" style="animation-delay:${300 + i * 220}ms">
        <circle cx="${s.x}" cy="${s.y}" r="${r}" style="fill:var(--st-${s.key.toLowerCase()})"/>
        <text class="stop-count ${s.key === "Offer" ? "" : "light"}" x="${s.x}" y="${s.y}" font-size="${12 + r * 0.55}">${n}</text>
      </g>
      <text class="stop-label" x="${s.x}" y="${s.y + r + 20}" text-anchor="middle">${s.label || s.key}</text>`;
  }).join("");

  const rejected = count("Rejected");
  const branch = `
    <path class="branch" d="M210,185 Q255,205 292,255"/>
    <g class="stop" style="animation-delay:1100ms">
      <circle cx="292" cy="262" r="${10 + Math.min(rejected, 10)}" style="fill:var(--st-rejected)"/>
      <text class="stop-count light" x="292" y="262" font-size="13">${rejected}</text>
    </g>
    <text class="stop-sub" x="${292 + 18 + Math.min(rejected, 10)}" y="266">Closed</text>`;

  document.getElementById("route").innerHTML = `
    <svg class="route ${hasData ? "" : "empty"}" viewBox="0 0 560 320" aria-hidden="true">
      <path class="track" d="${SEG.join(" ")}"/>
      ${furthest >= 0 ? `<path class="travelled" d="${SEG.slice(0, furthest + 1).join(" ")}"/>` : ""}
      ${branch}
      ${stopsSvg}
    </svg>`;
  document.getElementById("routeCaption").textContent =
    `Route: ${STOPS.map((s) => `${count(s.key)} ${s.label || s.key}`).join(", ")}, ${rejected} closed.`;

  const lastWeek = apps.filter((a) => daysBetween(a.applied, TODAY) <= 7).length;
  const replied = apps.length - count("Applied");
  const replyRate = apps.length ? Math.round((replied / apps.length) * 100) : 0;
  const nextInterview = upcoming.find((a) => a.status === "Interview");
  const paying = apps.filter((a) => ["Offer", "Accepted"].includes(a.status));
  const bestPool = paying.length ? paying : apps;
  const best = bestPool.reduce((b, a) => (companyById(a.company).allowance > (b ? companyById(b.company).allowance : -1) ? a : b), null);

  const KPIS = [
    { icon: "bi-send", tint: "--st-interview", value: apps.length, label: "Applications sent",
      note: hasData ? `${lastWeek} in the last 7 days` : "Add your first one to start" },
    { icon: "bi-reply", tint: "--st-accepted", value: `${replyRate}%`, label: "Reply rate",
      note: hasData ? `${replied} of ${apps.length} companies replied` : "Shows once companies reply" },
    { icon: "bi-calendar-event", tint: "--st-offer", value: count("Interview"), label: "In interviews",
      note: nextInterview ? `Next on ${fmtDate(nextInterview.next.when, { weekday: "short", day: "numeric", month: "short" })}` : "None booked yet" },
    { icon: "bi-cash-coin", tint: "--st-rejected", value: best && companyById(best.company).allowance ? `RM${companyById(best.company).allowance.toLocaleString()}` : "RM0",
      label: paying.length ? "Best allowance offered" : "Best allowance applied for",
      note: best ? esc(companyById(best.company).name) : "Add an allowance to compare" }
  ];
  document.getElementById("kpis").innerHTML = KPIS.map((k) => `
    <div class="kpi">
      <span class="kpi-icon" style="background:color-mix(in srgb, var(${k.tint}) 16%, transparent); color:var(${k.tint})"><i class="bi ${k.icon}" aria-hidden="true"></i></span>
      <span class="kpi-value">${k.value}</span>
      <span class="kpi-label">${k.label}</span>
      <span class="kpi-note">${k.note}</span>
    </div>`).join("");

  if (!hasData) {
    document.getElementById("withData").classList.add("d-none");
    document.getElementById("noData").classList.remove("d-none");
    return;
  }

  document.getElementById("stageTrack").innerHTML = STAGES.filter((s) => count(s.key))
    .map((s, i) => `<span style="flex:${count(s.key)} 1 0; background:var(${s.var}); animation-delay:${i * 80}ms"></span>`).join("");

  document.getElementById("pipeline").innerHTML = STAGES.map((s) => {
    const n = count(s.key);
    const pct = Math.round((n / apps.length) * 100);
    return `
      <a class="stage-card ${n ? "" : "zero"}" href="applications.html?status=${s.key}" style="--c:var(${s.var})"
        aria-label="${n} ${s.key}, ${pct}% of applications: ${s.hint}">
        <span class="stage-card-top">
          <span class="stage-icon" aria-hidden="true"><i class="bi ${s.icon}"></i></span>
          <span class="stage-share">${pct}%</span>
        </span>
        <span class="stage-count">${n}</span>
        <span class="stage-name">${s.key}</span>
        <span class="stage-hint">${s.hint}</span>
        <span class="stage-meter" aria-hidden="true"><i style="width:${pct}%"></i></span>
      </a>`;
  }).join("");

  document.getElementById("activityLegend").innerHTML =
    STAGES.map((s) => `<li style="--c:var(${s.var})"><i></i>${s.key}</li>`).join("");

  document.getElementById("agenda").innerHTML = upcoming.length ? upcoming.map((a) => {
    const d = new Date(a.next.when);
    const inDays = daysBetween(TODAY.toDateString(), d.toDateString());
    const time = d.toLocaleTimeString("en-MY", { hour: "numeric", minute: "2-digit" });
    return `
      <li>
        <div class="agenda-date"><b>${d.getDate()}</b><span>${d.toLocaleDateString("en-MY", { month: "short" })}</span></div>
        <div class="min-w-0">
          <div class="agenda-what">${esc(a.next.what)}</div>
          <div class="agenda-who text-truncate">${esc(companyById(a.company).name)}, ${time}</div>
        </div>
        ${inDays <= 3 ? `<span class="soon">${inDays === 0 ? "Today" : `In ${inDays} day${inDays === 1 ? "" : "s"}`}</span>` : `<span class="pill ${a.status}">${a.status}</span>`}
      </li>`;
  }).join("") : `<li class="d-block text-muted-ink py-4">Nothing booked. When a company replies, edit the application and add the next step with its date.</li>`;

  const weekStart = (iso) => {
    const d = new Date(iso);
    d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
    return d.toISOString().slice(0, 10);
  };
  const weeks = [...new Set(apps.map((a) => weekStart(a.applied)))].sort();
  const sectors = [...new Set(apps.map((a) => companyById(a.company).sector))].sort();
  const fillFor = stageColor;   // one colour per stage, from css/style.css
  let view = "week";
  let charts = [];

  const hexA = (hex, a) => {
    const n = parseInt(hex.slice(1), 16);
    return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
  };
  const softAlpha = () => (Theme.current() === "dark" ? 0.28 : 0.2);
  const peakAlpha = () => (Theme.current() === "dark" ? 0.42 : 0.32);

  const softBars = {
    id: "softBars",
    afterDatasetsDraw(chart, _args, opts) {
      const { ctx } = chart;
      const horizontal = chart.options.indexAxis === "y";
      const topOf = {};                                  // index -> topmost bar element
      chart.data.datasets.forEach((ds, di) => {
        const meta = chart.getDatasetMeta(di);
        if (meta.hidden) return;
        meta.data.forEach((bar, i) => {
          if (!ds.data[i]) return;
          const { x, y, base, width, height } = bar.getProps(["x", "y", "base", "width", "height"]);
          const isTop = opts.isTop(di, i);
          const r = isTop ? opts.radius : 0;
          ctx.save();
          ctx.beginPath();
          if (horizontal) ctx.roundRect(Math.min(base, x), y - height / 2, Math.abs(x - base), height, [0, r, r, 0]);
          else ctx.roundRect(x - width / 2, Math.min(y, base), width, Math.abs(base - y), [r, r, 0, 0]);
          ctx.clip();
          ctx.fillStyle = Array.isArray(ds.capColor) ? ds.capColor[i] : ds.capColor;
          if (horizontal) ctx.fillRect(x - 4, y - height / 2, 4, height);
          else ctx.fillRect(x - width / 2, y, width, 4);
          ctx.restore();
          if (isTop) topOf[i] = { x, y };
        });
      });

      ctx.save();
      ctx.fillStyle = cssVar("--text-2");
      ctx.font = "600 12px 'Public Sans', sans-serif";
      Object.entries(topOf).forEach(([i, p]) => {
        const label = opts.format(opts.total(Number(i)));
        if (horizontal) { ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.fillText(label, p.x + 8, p.y); }
        else { ctx.textAlign = "center"; ctx.textBaseline = "bottom"; ctx.fillText(label, p.x, p.y - 8); }
      });
      ctx.restore();
    }
  };

  function softScales(horizontal) {
    const cat = { grid: { display: false }, border: { display: false }, ticks: { padding: 10, color: cssVar("--muted"), font: { size: 13 } } };
    const val = { beginAtZero: true, grace: "18%", ticks: { display: false, maxTicksLimit: 4 },
                  grid: { color: cssVar("--grid"), drawTicks: false }, border: { display: false } };
    return horizontal ? { x: val, y: cat } : { x: cat, y: val };
  }

  function buildActivity() {
    const keys = view === "week" ? weeks : sectors;
    const keyOf = (a) => (view === "week" ? weekStart(a.applied) : companyById(a.company).sector);
    const matrix = STAGES.map((s) => keys.map((k) => apps.filter((a) => keyOf(a) === k && a.status === s.key).length));
    const totals = keys.map((_, i) => matrix.reduce((sum, row) => sum + row[i], 0));
    // the last stage with a value in a column is the one that gets the rounded top
    const isTop = (di, i) => matrix[di][i] > 0 && matrix.slice(di + 1).every((row) => !row[i]);
    return {
      totals, isTop,
      data: {
        labels: view === "week" ? keys.map((k) => fmtDate(k)) : keys,
        datasets: STAGES.map((s, di) => ({
          label: s.key,
          data: matrix[di],
          backgroundColor: hexA(stageColor(s.key), softAlpha() + 0.06),
          hoverBackgroundColor: hexA(stageColor(s.key), peakAlpha() + 0.08),
          capColor: stageColor(s.key),
          borderRadius: (c) => (isTop(c.datasetIndex, c.dataIndex) ? 16 : 0),
          borderSkipped: "start",
          stack: "all",
          barPercentage: 0.88, categoryPercentage: 0.9, maxBarThickness: 72
        }))
      }
    };
  }

  function drawCharts() {
    charts.forEach((c) => c.destroy());
    Chart.defaults.font.family = "'Public Sans', system-ui, sans-serif";
    Chart.defaults.color = cssVar("--muted");
    Chart.defaults.plugins.legend.labels.usePointStyle = true;
    Chart.defaults.plugins.legend.labels.boxWidth = 8;
    Chart.defaults.plugins.tooltip.backgroundColor = "#0a0f1d";
    Chart.defaults.plugins.tooltip.padding = 12;
    Chart.defaults.plugins.tooltip.cornerRadius = 10;
    Chart.defaults.plugins.tooltip.displayColors = false;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) Chart.defaults.animation = false;

    const act = buildActivity();
    const horizontal = view === "sector";
    const activity = new Chart(document.getElementById("activityChart"), {
      type: "bar",
      data: act.data,
      plugins: [softBars],
      options: {
        maintainAspectRatio: false,
        indexAxis: horizontal ? "y" : "x",
        layout: { padding: { right: horizontal ? 32 : 0 } },
        scales: (() => { const sc = softScales(horizontal); sc.x.stacked = true; sc.y.stacked = true; return sc; })(),
        interaction: { mode: "index", axis: horizontal ? "y" : "x", intersect: false },
        plugins: {
          legend: { display: false },
          softBars: { radius: 16, format: (v) => v, total: (i) => act.totals[i], isTop: act.isTop },
          tooltip: {
            displayColors: true, usePointStyle: true,
            filter: (item) => item.raw > 0,
            callbacks: {
              title: (items) => `${view === "week" ? `Week of ${items[0].label}` : items[0].label}: ${act.totals[items[0].dataIndex]} sent`,
              label: (c) => ` ${c.dataset.label}: ${c.raw}`,
              labelColor: (c) => ({ backgroundColor: c.dataset.capColor, borderColor: c.dataset.capColor })
            }
          }
        },
        onClick: (_, els) => { if (els.length) location.href = `applications.html?status=${STAGES[els[0].datasetIndex].key}`; },
        onHover: (e, els) => { e.native.target.style.cursor = els.length ? "pointer" : "default"; }
      }
    });

    const order = ["Interview", "Offer", "Accepted", "Rejected", "Applied"];
    const reply = new Chart(document.getElementById("replyChart"), {
      type: "doughnut",
      data: {
        labels: order.map((k) => (k === "Applied" ? "No reply yet" : k)),
        datasets: [{
          data: order.map((k) => count(k)),
          backgroundColor: order.map((k) => (k === "Applied" ? hexA(stageColor(k), softAlpha() + 0.1) : stageColor(k))),
          borderWidth: 0, borderRadius: 20, spacing: 4
        }]
      },
      options: {
        maintainAspectRatio: false, cutout: "80%",
        plugins: { legend: { position: "bottom", labels: { padding: 14, pointStyle: "circle" } } }
      },
      plugins: [{
        id: "centerText",
        afterDraw(chart) {
          const { ctx, chartArea: a } = chart;
          const x = (a.left + a.right) / 2, y = (a.top + a.bottom) / 2;
          ctx.save();
          ctx.textAlign = "center";
          ctx.fillStyle = cssVar("--text");
          ctx.font = "700 2.2rem 'Bricolage Grotesque', sans-serif";
          ctx.fillText(`${replyRate}%`, x, y + 6);
          ctx.font = "500 .8rem 'Public Sans', sans-serif";
          ctx.fillStyle = cssVar("--muted");
          ctx.fillText("replied", x, y + 28);
          ctx.restore();
        }
      }]
    });

    const advanced = apps.filter((a) => ["Interview", "Offer", "Accepted"].includes(a.status))
      .sort((a, b) => companyById(b.company).allowance - companyById(a.company).allowance);
    const allowance = new Chart(document.getElementById("allowanceChart"), {
      type: "bar",
      data: {
        labels: advanced.map((a) => companyById(a.company).name.replace(/ (Sdn Bhd|Berhad|Group)$/, "")),
        datasets: [{
          label: "Monthly allowance (RM)",
          data: advanced.map((a) => companyById(a.company).allowance),
          backgroundColor: advanced.map((a) => hexA(fillFor(a.status), softAlpha() + 0.08)),
          hoverBackgroundColor: advanced.map((a) => hexA(fillFor(a.status), peakAlpha() + 0.1)),
          capColor: advanced.map((a) => fillFor(a.status)),
          borderRadius: 12, borderSkipped: "start",
          barPercentage: 0.8, categoryPercentage: 0.9, maxBarThickness: 26
        }]
      },
      plugins: [softBars],
      options: {
        maintainAspectRatio: false,
        indexAxis: "y",
        layout: { padding: { right: 56 } },            // room for the RM label at the bar end
        scales: (() => {
          const sc = softScales(true);

          sc.y.ticks.callback = function (v) {
            const t = this.getLabelForValue(v);
            const max = window.innerWidth < 576 ? 12 : 26;
            return t.length > max ? `${t.slice(0, max - 1)}…` : t;
          };
          return sc;
        })(),
        plugins: {
          legend: { display: false },
          softBars: { radius: 12, format: (v) => `RM${v.toLocaleString()}`, total: (i) => advanced.length ? companyById(advanced[i].company).allowance : 0, isTop: () => true },
          tooltip: { callbacks: { label: (c) => `RM${c.raw} a month, ${advanced[c.dataIndex].status.toLowerCase()}` } }
        }
      }
    });
    charts = [activity, reply, allowance];
  }

  drawCharts();
  document.addEventListener("themechange", drawCharts);

  document.querySelectorAll(".segmented button").forEach((btn) => {
    btn.addEventListener("click", () => {
      view = btn.dataset.view;
      document.querySelectorAll(".segmented button").forEach((b) => b.setAttribute("aria-pressed", b === btn));
      document.getElementById("activityDesc").textContent = view === "week"
        ? "Applications sent each week, coloured by the stage they are at now."
        : "Applications per industry, coloured by the stage they are at now.";
      drawCharts();
    });
  });
});
