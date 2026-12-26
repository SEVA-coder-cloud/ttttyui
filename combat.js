import {
    BODIES,
    orbitPosition,
    timeToWindow
} from "../sim/orbits.js";
import {
    canTrade
} from "../sim/economy.js";
const $ = id => document.getElementById(id);
export function render(state) {
    $("date-readout").textContent = `CYCLE ${String(state.cycle).padStart(3,"0")} · ${String(Math.floor(state.seconds/60)%60).padStart(2,"0")}:${String(Math.floor(state.seconds)%60).padStart(2,"0")}`;
    $("speed-readout").textContent = `${state.speed}× REALTIME`;
    $("speed-btn").textContent = `SPEED ${state.speed}×`;
    $("pause-btn").textContent = state.paused ? "▶ RESUME" : "Ⅱ PAUSE";
    const open = state.world.tradeOpen;
    $("window-chip").textContent = `TRADE WINDOW: ${open?"OPEN":"CLOSED"}`;
    $("window-status").textContent = open ? (canTrade(state) ? "WINDOW OPEN // ROUTE AVAILABLE" : "WINDOW OPEN // RESTRICTED") : "WINDOW CLOSED // ALIGNMENT PENDING";
    const remaining = timeToWindow(state);
    $("countdown").textContent = open ? "ACTIVE" : `${String(Math.floor(remaining/60)).padStart(2,"0")}:${String(Math.floor(remaining)%60).padStart(2,"0")}`;
    $("trade-btn").disabled = !canTrade(state);
    $("houses-list").innerHTML = state.houses.map(h => `<div class="house-row"><i class="house-color" style="background:${h.color}"></i><div><span class="house-name">${h.name}</span><span class="house-role">${h.role}</span></div><div class="house-leader">${h.leader}<small>INFLUENCE ${h.strength} · ${h.policy.toUpperCase()}</small></div></div>`).join("");
    $("player-status").textContent = state.player.alive ? (state.player.house ? `MESSIAH / ${state.houses.find(h=>h.id===state.player.house)?.name}` : "UNALIGNED // CLAIM A HOUSE") : "MESSIAH LOST // CAMPAIGN ENDED";
    $("player-detail").textContent = `${state.player.credits} CR · ${state.player.tech} TECH · ${state.player.alive?"ACTIVE":"DECEASED"}`;
    $("rate-value").textContent = state.market.rate.toFixed(3);
    const delta = (state.market.rate - state.market.previousRate) * 100;
    $("rate-delta").textContent = `${delta>=0?"+":""}${delta.toFixed(2)}%`;
    $("stability").textContent = `${Math.round(state.market.stability)}%`;
    $("trade-access").textContent = canTrade(state) ? "OPEN" : "RESTRICTED";
    $("blockade").textContent = state.market.blockade ? "ACTIVE" : "NONE";
    $("house-select").innerHTML = state.houses.map(h => `<option value="${h.id}" ${h.id===state.selectedHouse?"selected":""}>${h.name}</option>`).join("");
    $("footer-state").textContent = state.gameOver ? "CAMPAIGN TERMINATED" : "SIMULATION NOMINAL";
    drawMap(state);
}
export function drawMap(state) {
    const canvas = $("system-map"),
        ctx = canvas.getContext("2d"),
        rect = canvas.getBoundingClientRect(),
        dpr = window.devicePixelRatio || 1;
    if (canvas.width !== Math.round(rect.width * dpr) || canvas.height !== Math.round(rect.height * dpr)) {
        canvas.width = Math.round(rect.width * dpr);
        canvas.height = Math.round(rect.height * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const w = rect.width,
        h = rect.height,
        cx = w / 2,
        cy = h / 2,
        scale = Math.min(w / 590, h / 570, 1);
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = "#2d4442";
    ctx.lineWidth = 1;
    ctx.setLineDash([2, 6]);
    for (const b of BODIES) {
        ctx.beginPath();
        ctx.ellipse(cx, cy, b.orbit * scale, b.orbit * .56 * scale, 0, 0, Math.PI * 2);
        ctx.stroke();
    }
    ctx.setLineDash([]);
    // TODO: ART/STYLE — replace geometric placeholders with pixel-art planet sprites.
    ctx.fillStyle = "#e6a35f";
    ctx.fillRect(cx - 4, cy - 4, 8, 8);
    for (const b of BODIES) {
        const p = orbitPosition(b, state.seconds, cx, cy, scale);
        ctx.fillStyle = b.color;
        ctx.fillRect(Math.round(p.x - b.r * 10), Math.round(p.y - b.r * 10), Math.max(4, b.r * 20), Math.max(4, b.r * 20));
        ctx.fillStyle = "#829b92";
        ctx.font = "8px monospace";
        ctx.fillText(b.name, p.x + 8, p.y - 8);
    }
    const nodeA = {
        x: cx + Math.cos(state.seconds / 67) * 290 * scale,
        y: cy + Math.sin(state.seconds / 67) * 160 * scale
    };
    ctx.fillStyle = "#e6a35f";
    ctx.fillRect(nodeA.x - 3, nodeA.y - 3, 6, 6);
    ctx.fillStyle = "#9eb1a8";
    ctx.fillText("ORBITAL NODE", nodeA.x + 8, nodeA.y + 3);
    ctx.strokeStyle = state.world.tradeOpen ? "#c8f169" : "#53635e";
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(nodeA.x, nodeA.y);
    ctx.stroke();
    ctx.setLineDash([]);
}