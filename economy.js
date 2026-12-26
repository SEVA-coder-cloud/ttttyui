import {
    dispatchTrade
} from "../sim/economy.js";
import {
    claimLeadership,
    applyPolicy,
    assassinationEvent
} from "../sim/politics.js";
import {
    resolveCombat
} from "../sim/combat.js";
const $ = id => document.getElementById(id);
export function log(state, message) {
    const el = $("event-log"),
        row = document.createElement("div"),
        time = document.createElement("time"),
        span = document.createElement("span");
    time.textContent = `C${String(state.cycle).padStart(3,"0")} ${String(Math.floor(state.seconds/60)%60).padStart(2,"0")}:${String(Math.floor(state.seconds)%60).padStart(2,"0")}`;
    span.textContent = message;
    row.append(time, span);
    el.prepend(row);
    while (el.children.length > 12) el.lastChild.remove();
}
export function bindActions(state, refresh) {
    $("pause-btn").onclick = () => {
        state.paused = !state.paused;
        refresh();
    };
    $("speed-btn").onclick = () => {
        state.speed = state.speed === 1 ? 2 : state.speed === 2 ? 4 : 1;
        refresh();
    };
    $("house-select").onchange = e => {
        state.selectedHouse = e.target.value;
    };
    $("trade-btn").onclick = () => {
        const r = dispatchTrade(state);
        log(state, r.message);
        refresh();
    };
    $("buy-tech").onclick = () => {
        if (state.player.credits >= 12) {
            state.player.credits -= 12;
            state.player.tech++;
            log(state, "TECH PROCUREMENT COMPLETE // +1 technology index.");
        } else log(state, "PROCUREMENT DENIED // insufficient credits.");
        refresh();
    };
    $("stabilize").onclick = () => {
        if (state.player.credits >= 8) {
            state.player.credits -= 8;
            state.market.stability = Math.min(99, state.market.stability + 9);
            state.market.rate = state.market.rate * .96;
            log(state, "EXCHANGE INTERVENTION // rate stabilized.");
        } else log(state, "INTERVENTION DENIED // insufficient credits.");
        refresh();
    };
    $("apply-policy").onclick = () => {
        const p = $("policy-select").value;
        applyPolicy(state, state.selectedHouse, p);
        log(state, `DIRECTIVE APPLIED // ${state.selectedHouse.toUpperCase()} → ${p.toUpperCase()}.`);
        refresh();
    };
    const calc = () => {
        const c = +$("commander-level").value,
            f = +$("force-size").value,
            a = +$("armament").value;
        const power = c * Math.sqrt(f) * a;
        $("battle-score").textContent = `POWER ${power.toFixed(1)}`;
        return {
            commander: c,
            force: f,
            armament: a,
            logistics: state.player.house ? 1.12 : .88
        };
    };
    ["commander-level", "force-size", "armament"].forEach(id => $(id).addEventListener("input", calc));
    calc();
    $("resolve-battle").onclick = () => {
        const attacker = calc(),
            defender = {
                commander: 4,
                force: 155,
                armament: 5,
                logistics: state.market.blockade ? .7 : 1
            };
        const result = resolveCombat(attacker, defender);
        const won = result.winner === "attacker";
        $("battle-result").textContent = `${won?"VICTORY":"DEFEAT"} // YOUR ODDS ${(result.chance*100).toFixed(1)}% · ATTACK ${result.attackPower.toFixed(1)} / DEFENCE ${result.defencePower.toFixed(1)}. ${won?"Your force holds the engagement.":"Your force retreats; political standing is weakened."}`;
        if (!won && state.player.house) {
            const h = state.houses.find(x => x.id === state.player.house);
            h.strength = Math.max(5, h.strength - 7);
            if (h.strength < 20) {
                state.player.house = null;
                state.gameOver = true;
                log(state, "COUP // House leadership lost after military defeat.");
            }
        }
        log(state, won ? "ENGAGEMENT RESOLVED // attacker prevails." : "ENGAGEMENT RESOLVED // defender prevails.");
        refresh();
    };
    $("claim-house").onclick = () => {
        const result = claimLeadership(state, state.selectedHouse);
        log(state, result);
        refresh();
    };
    $("attempt").onclick = () => {
        const result = assassinationEvent(state);
        log(state, result);
        refresh();
    };
    $("net-mode").onchange = e => state.net.mode = e.target.value;
}