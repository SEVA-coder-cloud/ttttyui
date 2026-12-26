export function updateMarket(state,dt){
 const pressure=state.houses.filter(h=>h.policy==="sanctions").length*.00035+ (state.market.blockade ? .0012 : 0);
 const noise=Math.sin(state.seconds/53)*.0008+Math.cos(state.seconds/31)*.0005;
 state.market.previousRate=state.market.rate;
 state.market.rate=Math.max(.55,Math.min(1.8,state.market.rate+(noise+pressure)*dt));
 state.market.stability=Math.max(20,Math.min(99,state.market.stability+(state.market.blockade?-0.012:0.004)*dt));
}
export function canTrade(state){return state.world.tradeOpen&&!state.market.blockade&&state.houses.every(h=>h.policy!=="embargo");}
export function dispatchTrade(state){
 if(!canTrade(state))return {ok:false,message:"TRADE DENIED // window, sanctions or blockade restrict the route."};
 const cost=Math.round(12*state.market.rate);
 if(state.player.credits<cost)return {ok:false,message:`INSUFFICIENT CREDITS // required ${cost} CR.`};
 state.player.credits-=cost;state.market.stability=Math.min(99,state.market.stability+2);
 return {ok:true,message:`MERCHANT DISPATCHED // −${cost} CR // cargo contract registered.`};
}
