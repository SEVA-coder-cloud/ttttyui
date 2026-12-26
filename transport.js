export const BODIES = [{
        name: "МЕРКУРИЙ",
        r: .16,
        orbit: 55,
        period: 18,
        color: "#9b9c8c",
        phase: .2
    },
    {
        name: "ВЕНЕРА",
        r: .22,
        orbit: 86,
        period: 31,
        color: "#d9a66e",
        phase: 1.8
    },
    {
        name: "ЗЕМЛЯ",
        r: .25,
        orbit: 120,
        period: 48,
        color: "#6bd2c7",
        phase: 2.6
    },
    {
        name: "МАРС",
        r: .19,
        orbit: 155,
        period: 72,
        color: "#d87975",
        phase: 4.1
    },
    {
        name: "ЮПИТЕР",
        r: .42,
        orbit: 205,
        period: 128,
        color: "#c59d76",
        phase: 5.2
    },
    {
        name: "САТУРН",
        r: .36,
        orbit: 255,
        period: 190,
        color: "#d7c28d",
        phase: 3.2
    }
];
export function updateOrbits(state, dt) {
    state.world.tradePhase = (state.world.tradePhase + dt) % state.world.tradePeriod;
    state.world.tradeOpen = state.world.tradePhase < state.world.tradeDuration;
}
export function orbitPosition(body, seconds, cx, cy, scale = 1) {
    const a = body.phase + seconds / body.period * Math.PI * 2;
    return {
        x: cx + Math.cos(a) * body.orbit * scale,
        y: cy + Math.sin(a) * body.orbit * .56 * scale
    };
}
export function timeToWindow(state) {
    return state.world.tradeOpen ? 0 : state.world.tradePeriod - state.world.tradePhase;
}