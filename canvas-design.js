const palette = {
  ink: "#201d28",
  paper: "#fffdf7",
  purple: "#7258d4",
  blue: "#3e78e5",
  green: "#36a878",
  gold: "#e5aa3d",
  rose: "#e66d84",
  white: "#ffffff",
};

function scaleCanvas(canvas) {
  const ratio = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  const width = Math.max(1, Math.round(rect.width * ratio));
  const height = Math.max(1, Math.round(rect.height * ratio));

  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }

  const ctx = canvas.getContext("2d");
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  return { ctx, width: rect.width, height: rect.height };
}

function roundedRect(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
}

function drawMark(ctx, x, y, size) {
  const unit = size / 72;
  ctx.save();
  ctx.translate(x, y);

  roundedRect(ctx, unit, unit, 70 * unit, 70 * unit, 18 * unit);
  ctx.fillStyle = palette.ink;
  ctx.fill();

  ctx.strokeStyle = palette.gold;
  ctx.lineWidth = 4 * unit;
  ctx.beginPath();
  ctx.arc(36 * unit, 36 * unit, 21 * unit, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = palette.white;
  ctx.lineWidth = 3 * unit;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(36 * unit, 36 * unit);
  ctx.lineTo(36 * unit, 21 * unit);
  ctx.moveTo(36 * unit, 36 * unit);
  ctx.lineTo(49 * unit, 42 * unit);
  ctx.stroke();

  ctx.fillStyle = palette.green;
  ctx.beginPath();
  ctx.arc(36 * unit, 36 * unit, 5 * unit, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = palette.white;
  ctx.font = `${11 * unit}px Inter, system-ui, sans-serif`;
  ctx.fillText("life", 24 * unit, 63 * unit);
  ctx.restore();
}

function drawBrandLogo() {
  const canvas = document.getElementById("brand-canvas");
  if (!canvas) return;
  const { ctx, width, height } = scaleCanvas(canvas);
  ctx.clearRect(0, 0, width, height);
  drawMark(ctx, 0, 0, Math.min(width, height));
}

function drawLifePanel() {
  const canvas = document.getElementById("life-canvas");
  if (!canvas) return;
  const { ctx, width, height } = scaleCanvas(canvas);
  ctx.clearRect(0, 0, width, height);

  const gradient = ctx.createLinearGradient(0, 0, width, height);
  gradient.addColorStop(0, "#fffdf7");
  gradient.addColorStop(0.5, "#f0ebff");
  gradient.addColorStop(1, "#edf7f1");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  for (let i = 0; i < 8; i += 1) {
    ctx.strokeStyle = `rgba(114, 88, 212, ${0.08 + i * 0.015})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    const y = 72 + i * 30;
    ctx.moveTo(24, y);
    ctx.bezierCurveTo(width * 0.28, y - 34, width * 0.52, y + 42, width - 30, y - 18);
    ctx.stroke();
  }

  drawMark(ctx, 30, 28, 84);
  ctx.font = "900 40px Inter, system-ui, sans-serif";
  ctx.fillStyle = palette.ink;
  ctx.fillText("Life Stats", 128, 62);
  ctx.font = "750 15px Inter, system-ui, sans-serif";
  ctx.fillStyle = "#625f6e";
  ctx.fillText("Your birthdate in numbers and facts", 132, 90);

  const centerX = width * 0.63;
  const centerY = height * 0.52;
  ctx.strokeStyle = "rgba(32, 29, 40, 0.12)";
  ctx.lineWidth = 18;
  ctx.beginPath();
  ctx.arc(centerX, centerY, 92, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = palette.purple;
  ctx.beginPath();
  ctx.arc(centerX, centerY, 92, -Math.PI / 2, Math.PI * 1.22);
  ctx.stroke();

  ctx.fillStyle = palette.ink;
  ctx.font = "900 58px Inter, system-ui, sans-serif";
  ctx.fillText("365", centerX - 60, centerY + 8);
  ctx.font = "850 15px Inter, system-ui, sans-serif";
  ctx.fillText("days per orbit", centerX - 52, centerY + 34);

  const cards = [
    ["heartbeats", palette.rose, 42, height - 74],
    ["breaths", palette.green, 178, height - 74],
    ["blinks", palette.blue, 292, height - 74],
    ["sleep", palette.gold, 398, height - 74],
  ];

  cards.forEach(([label, color, x, y]) => {
    roundedRect(ctx, x, y, 108, 34, 17);
    ctx.fillStyle = "rgba(255, 255, 255, 0.72)";
    ctx.fill();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.font = "850 13px Inter, system-ui, sans-serif";
    ctx.fillStyle = palette.ink;
    ctx.fillText(label, x + 16, y + 22);
  });
}

function formatNumber(value) {
  return new Intl.NumberFormat("en-US").format(Math.max(0, Math.floor(value)));
}

function calculateStats(event) {
  event.preventDefault();

  const month = Number(document.getElementById("birth-month").value);
  const day = Number(document.getElementById("birth-day").value);
  const year = Number(document.getElementById("birth-year").value);
  const note = document.getElementById("form-note");
  const birthdate = new Date(year, month, day);
  const now = new Date();

  if (
    Number.isNaN(month) ||
    !day ||
    !year ||
    birthdate.getMonth() !== month ||
    birthdate.getDate() !== day ||
    birthdate.getFullYear() !== year ||
    birthdate > now
  ) {
    note.textContent = "Please enter a valid birthdate in the past.";
    return;
  }

  const days = (now - birthdate) / 86400000;
  const minutes = days * 24 * 60;
  const stats = {
    days: days,
    heartbeats: minutes * 75,
    breaths: minutes * 16,
    blinks: days * 15000,
    sleep: days * 8,
    years: days / 365.2425,
  };

  document.querySelector("[data-stat='days']").textContent = formatNumber(stats.days);
  document.querySelector("[data-stat='heartbeats']").textContent = formatNumber(stats.heartbeats);
  document.querySelector("[data-stat='breaths']").textContent = formatNumber(stats.breaths);
  document.querySelector("[data-stat='blinks']").textContent = formatNumber(stats.blinks);
  document.querySelector("[data-stat='sleep']").textContent = formatNumber(stats.sleep);
  document.querySelector("[data-stat='years']").textContent = stats.years.toFixed(2);
  note.textContent = "Stats updated. Estimates use simple daily and per-minute averages.";
}

function installCanvasFavicon() {
  const canvas = document.createElement("canvas");
  canvas.width = 72;
  canvas.height = 72;
  const ctx = canvas.getContext("2d");
  drawMark(ctx, 0, 0, 72);

  const link = document.querySelector("link[rel='icon']") || document.createElement("link");
  link.rel = "icon";
  link.type = "image/png";
  link.href = canvas.toDataURL("image/png");
  document.head.appendChild(link);
}

function drawAll() {
  drawBrandLogo();
  drawLifePanel();
}

window.addEventListener("load", () => {
  drawAll();
  installCanvasFavicon();
  document.getElementById("birth-form").addEventListener("submit", calculateStats);
});
window.addEventListener("resize", drawAll);
