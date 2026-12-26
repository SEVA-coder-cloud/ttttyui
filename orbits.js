import {
    createState
} from "./core/state.js";
import {
    updateOrbits
} from "./sim/orbits.js";
import {
    updateMarket
} from "./sim/economy.js";
import {
    createTransport
} from "./net/transport.js";
import {
    render
} from "./ui/render.js";
import {
    bindActions,
    log
} from "./ui/actions.js";
const state = createState();
let transport = createTransport("local");
const refresh = () => render(state);
bindActions(state, refresh);
$("connect-btn").onclick = async () => {
    const mode = $("net-mode").value,
        address = $("host-address").value.trim();
    transport.close();
    transport = createTransport(mode, address);
    $("net-status").textContent = "CONNECTING...";
    try {
        const result = await transport.connect();
        state.net = {
            mode,
            connected: !!result.ok
        };
        $("net-status").textContent = `${result.ok?"CONNECTED":"SCAFFOLD"} · ${result.detail}`;
        log(state, result.detail);
    } catch (error) {
        state.net.connected = false;
        $("net-status").textContent = `CONNECTION ERROR · ${error.message}`;
        log(state, error.message);
    }
    refresh();
};

function $(id) {
    return document.getElementById(id);
}
let last = performance.now(),
    accumulator = 0;

function frame(now) {
    const elapsed = Math.min(.25, (now - last) / 1000);
    last = now;
    if (!state.paused && !state.gameOver) {
        const dt = elapsed * state.speed;
        state.seconds += dt;
        state.cycle = 1 + Math.floor(state.seconds / 1800);
        updateOrbits(state, dt);
        updateMarket(state, dt);
        accumulator += elapsed;
        if (accumulator > .2) {
            refresh();
            accumulator = 0;
        }
    }
    requestAnimationFrame(frame);
}
window.addEventListener("resize", refresh);
refresh();
requestAnimationFrame(frame);
log(state, "Simulation initialized. Only human players can occupy Messiah seats.");