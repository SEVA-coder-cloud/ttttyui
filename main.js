export function claimLeadership(state, houseId) {
  const houses = state?.houses ?? [];
  const player = state?.player;
  const house = houses.find((h) => h.id === houseId);

  if (!house) return "UNKNOWN HOUSE";
  if (!player?.alive) return "MESSIAH STATUS LOST";
  if (player.house === houseId) return "YOU ALREADY HOLD THIS HOUSE";

  const credits = Number(player.credits ?? 0);
  const tech = Number(player.tech ?? 0);
  const strength = Number(house.strength ?? 0);

  const odds = Math.max(
    0.18,
    Math.min(0.82, 0.48 + (credits - 40) / 250 + tech * 0.035 + (100 - strength) * 0.002)
  );

  if (Math.random() < odds) {
    house.leader = "PLAYER MESSIAH";
    house.strength = Math.min(100, strength + 4);
    player.house = houseId;
    return `SUCCESS // ${house.name} recognizes your claim. You are now its head.`;
  }

  house.strength = Math.min(100, strength + 2);
  return `FAILED // ${house.name} rejects the succession claim. Influence pressure rises.`;
}

export function applyPolicy(state, houseId, policy) {
  const houses = state?.houses ?? [];
  const house = houses.find((h) => h.id === houseId);
  if (!house) return false;

  house.policy = policy;

  if (state?.market && typeof state.market.stability === "number") {
    if (policy === "sanctions") {
      state.market.stability = Math.max(20, state.market.stability - 4);
    } else if (policy === "embargo") {
      state.market.stability = Math.max(20, state.market.stability - 8);
    }
  }

  return true;
}

export function assassinationEvent(state) {
  const player = state?.player;
  if (!player?.alive) return "NO MESSIAH // event ignored.";

  const danger = player.house ? 0.12 : 0.2;
  if (Math.random() < danger) {
    player.alive = false;
    state.gameOver = true;
    return "SUCCESSION ALERT // the Messiah is dead. Campaign defeat.";
  }

  if (state?.market && typeof state.market.stability === "number") {
    state.market.stability = Math.max(20, state.market.stability - 5);
  }

  return "SECURITY REPORT // assassination attempt foiled. Political stability reduced.";
}

export function resolveDefeat(state, houseId) {
  const houses = state?.houses ?? [];
  const house = houses.find((x) => x.id === houseId);
  if (!house || !state?.player) return;

  if (state.player.house === houseId) {
    state.player.house = null;
    state.gameOver = true;
  }
}