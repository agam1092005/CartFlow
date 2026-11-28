// CartFlow Backend — Split Solver (CommonJS)
const { CATALOG, computeLandedCost } = require('../data/catalog');
const PLATFORM_RULES = require('../data/platformRules');
const PLATFORMS = Object.keys(PLATFORM_RULES);

function computeSubcart(items, platform) {
  const rule = PLATFORM_RULES[platform];
  const priced = []; const oosItems = [];
  for (const item of items) {
    const sku = CATALOG.find(s=>s.id===item.skuId);
    if (!sku) continue;
    if (!sku.stock[platform]) { oosItems.push(item); continue; }
    priced.push({ ...item, unitPrice:sku.prices[platform], lineTotal:sku.prices[platform]*item.qty, emoji:sku.emoji, name:sku.displayName, unit:sku.unit });
  }
  const itemsTotal = priced.reduce((s,i)=>s+i.lineTotal,0);
  const fees = computeLandedCost(itemsTotal, platform);
  return { platform, appName:rule.name, logo:rule.logo, color:rule.color, bgColor:rule.bgColor, textColor:rule.textColor, items:priced, itemsTotal, fees:{handling:fees.handling,smallCart:fees.smallCart,delivery:itemsTotal>=rule.freeDelivery?0:rule.deliveryFee}, total:fees.total, eta:Math.round((rule.eta[0]+rule.eta[1])/2), etaRange:`${rule.eta[0]}–${rule.eta[1]} min`, oosItems };
}

function computeSplitPair(items, app1, app2) {
  const toApp1=[]; const toApp2=[]; const unroutable=[];
  for (const item of items) {
    const sku = CATALOG.find(s=>s.id===item.skuId);
    if (!sku) { unroutable.push(item); continue; }
    const a1=sku.stock[app1]; const a2=sku.stock[app2];
    if (!a1&&!a2) unroutable.push(item);
    else if (a1&&!a2) toApp1.push(item);
    else if (!a1&&a2) toApp2.push(item);
    else { const p1=sku.prices[app1]*item.qty; const p2=sku.prices[app2]*item.qty; (p1<=p2?toApp1:toApp2).push(item); }
  }
  const s1=computeSubcart(toApp1,app1); const s2=computeSubcart(toApp2,app2);
  return { app1,app2,subcarts:[s1,s2],total:s1.total+s2.total,unroutable };
}

function detectThresholdHacks(subcarts) {
  const hacks = [];
  for (const sc of subcarts) {
    if (!sc||sc.items.length===0) continue;
    const rule = PLATFORM_RULES[sc.platform];
    if (!rule) continue;
    const gap = rule.freeDelivery - sc.itemsTotal;
    if (gap>0&&gap<=15) {
      const potentialSaving = sc.fees.smallCart;
      const cheapestAddOn = CATALOG.filter(s=>s.stock[sc.platform]&&s.prices[sc.platform]>=gap&&s.prices[sc.platform]<=gap+25).sort((a,b)=>a.prices[sc.platform]-b.prices[sc.platform])[0];
      hacks.push({ platform:sc.platform, appName:rule.name, logo:rule.logo, color:rule.color, currentTotal:sc.itemsTotal, threshold:rule.freeDelivery, gap:Math.ceil(gap), potentialSaving, suggestion:cheapestAddOn?`Add ${cheapestAddOn.displayName} (₹${cheapestAddOn.prices[sc.platform]}) to waive ₹${potentialSaving} small-cart fee`:`Add ₹${Math.ceil(gap)} more to waive ₹${potentialSaving} small-cart fee`, addOnItem:cheapestAddOn?{id:cheapestAddOn.id,name:cheapestAddOn.displayName,price:cheapestAddOn.prices[sc.platform]}:null });
    }
  }
  return hacks;
}

function optimizeCart(items, threshold=30, mode='cheapest') {
  const validItems = items.filter(i=>i.skuId);
  if (!validItems.length) return { error:'No valid items', items:[] };
  const singleResults = PLATFORMS.map(p=>computeSubcart(validItems,p));
  const sortedSingle = [...singleResults].sort((a,b)=>{
    if (a.oosItems.length !== b.oosItems.length) return a.oosItems.length - b.oosItems.length;
    return mode==='fastest'?a.eta-b.eta:a.total-b.total;
  });
  const bestSingle = sortedSingle[0];
  const splitResults = [];
  for (let i=0;i<PLATFORMS.length;i++) for (let j=i+1;j<PLATFORMS.length;j++) splitResults.push(computeSplitPair(validItems,PLATFORMS[i],PLATFORMS[j]));
  const sortedSplits = [...splitResults].sort((a,b)=>{
    if (a.unroutable.length !== b.unroutable.length) return a.unroutable.length - b.unroutable.length;
    return mode==='fastest'?Math.max(...a.subcarts.map(s=>s.eta))-Math.max(...b.subcarts.map(s=>s.eta)):a.total-b.total;
  });
  const bestSplitRaw = sortedSplits[0];
  const savings = bestSingle.total - bestSplitRaw.total;
  const recommendSplit = savings >= threshold && bestSplitRaw.total > 0;
  const subcartsList = recommendSplit ? bestSplitRaw.subcarts : [bestSingle];
  const thresholdHacks = detectThresholdHacks(subcartsList);
  let spokenVerdict;
  if (recommendSplit) {
    const sc=bestSplitRaw.subcarts; const a1=PLATFORM_RULES[bestSplitRaw.app1].name; const a2=PLATFORM_RULES[bestSplitRaw.app2].name;
    spokenVerdict = `Splitting ${sc[0].items.length} items on ${a1} and ${sc[1].items.length} on ${a2} saves ${Math.round(savings)} rupees after all fees.`;
  } else {
    spokenVerdict = `${PLATFORM_RULES[bestSingle.platform].name} is cheapest at ₹${bestSingle.total} for the full basket.`;
  }
  const allSingleResults = singleResults.map(r=>({...r,isBest:r.platform===bestSingle.platform}));
  return { recommendation:recommendSplit?'split':'single', bestSingle:{...bestSingle,isBest:true}, bestSplit:recommendSplit?{app1:bestSplitRaw.app1,app2:bestSplitRaw.app2,appName1:PLATFORM_RULES[bestSplitRaw.app1].name,appName2:PLATFORM_RULES[bestSplitRaw.app2].name,subcarts:bestSplitRaw.subcarts,total:bestSplitRaw.total,savings:Math.round(savings),unroutable:bestSplitRaw.unroutable}:null, savings:Math.round(savings), thresholdHacks, spokenVerdict, allSingleResults, itemCount:validItems.length };
}

module.exports = { optimizeCart };
