const assert = require('node:assert/strict');
const fs = require('node:fs');
const mo = require('motoko');
const { PocketIc, PocketIcServer } = require('@dfinity/pic');
const version2 = fs.readFileSync('checkout.mo', 'utf8');
mo.write('legacy.mo', fs.readFileSync('legacy.mo', 'utf8'));
mo.write('checkout.mo', version2);
mo.write('checkout-v3.mo', version2.replace('version() : async Nat { 2 }', 'version() : async Nat { 3 }'));
const compile = file => {
  const issues = mo.check(file).filter(x=>x.severity === 1);
  assert.deepEqual(issues, []);
  return new Uint8Array(mo.wasm(file, 'ic').wasm);
};
const legacy = ({IDL:i})=>i.Service({loadFixture:i.Func([],[],[]),legacyBalances:i.Func([], [i.Nat,i.Nat,i.Nat,i.Nat],['query'])});
const checkout = ({IDL:i})=>{
  const r=i.Record({order:i.Nat,price:i.Nat,fee:i.Nat,total:i.Nat});
  return i.Service({
    version:i.Func([], [i.Nat],['query']),
    balances:i.Func([], [i.Record({buyer:i.Nat,seller:i.Nat,treasury:i.Nat,stake:i.Nat})],['query']),
    receipt:i.Func([], [i.Opt(r)],['query']),
    feeQuote:i.Func([i.Nat], [i.Nat],['query']),
    settle:i.Func([i.Nat,i.Nat,i.Nat], [i.Record({result:i.Variant({ok:r,err:i.Text}),instructions:i.Nat64})],[]),
  });
};
(async()=>{
  const {formatCoins}=await import('../../../src/frontend/src/lib/format.ts');
  const {parseAmount}=await import('../../../src/frontend/src/lib/stakingAmount.ts');
  assert.equal(parseAmount('0.05'),5n);
  const wasms = ['legacy.mo','checkout.mo','checkout-v3.mo'].map(compile);
  console.log("compiled");
  const endpoint = process.env.LOCAL_POCKETIC;
  assert(!endpoint || /^http:\/\/127\.0\.0\.1:[1-9][0-9]{0,4}$/.test(endpoint), 'PocketIC must be local');
  const server = endpoint ? null : await PocketIcServer.start({showRuntimeLogs:true,showCanisterLogs:true});
  let pic;
  try{
    pic = await PocketIc.create(endpoint ?? server.getUrl());
    const {actor,canisterId}=await pic.setupCanister({wasm:wasms[0],idlFactory:legacy});
    await actor.loadFixture();
    assert.deepEqual(await actor.legacyBalances(),[11_000n,700n,100n,10n]);
    const upgradeModeOptions = {skip_pre_upgrade:[],wasm_memory_persistence:[{keep:null}]};
    await pic.upgradeCanister({canisterId,wasm:wasms[1],upgradeModeOptions});
    const lab=pic.createActor({canisterId,idlFactory:checkout});
    assert.equal(await lab.version(),2n);
    const original={buyer:11_000n,seller:700n,treasury:100n,stake:10n};
    assert.deepEqual(await lab.balances(),original);
    assert.equal(formatCoins((await lab.balances()).stake),'0.10');
    assert.equal(formatCoins(original.buyer),'110.00');
    assert.equal(await lab.feeQuote(199n),0n);
    assert.equal(await lab.feeQuote(200n),1n);
    assert.deepEqual((await lab.settle(1n,10_000n,49n)).result,{err:'fee mismatch'});
    assert.deepEqual((await lab.settle(1n,11_000n,55n)).result,{err:'insufficient balance'});
    assert.deepEqual(await lab.receipt(),[]);
    assert.deepEqual(await lab.balances(),original);
    const settled=await lab.settle(1n,10_000n,50n);
    const balances={buyer:950n,seller:10_700n,treasury:150n,stake:10n};
    const receipt={order:1n,price:10_000n,fee:50n,total:10_050n};
    assert.deepEqual(settled.result,{ok:receipt});
    assert.equal(formatCoins(settled.result.ok.total),'100.50');
    assert.deepEqual(await lab.balances(),balances);
    const retry=await lab.settle(1n,10_000n,50n);
    assert.deepEqual(retry.result,settled.result);
    assert.deepEqual((await lab.settle(1n,10_001n,50n)).result,{err:'order terms conflict'});
    await pic.upgradeCanister({canisterId,wasm:wasms[2],upgradeModeOptions});
    assert.equal(await lab.version(),3n);
    const after=await lab.settle(1n,10_000n,50n);
    assert.deepEqual(after.result,settled.result);
    assert.deepEqual(await lab.receipt(),[receipt]);
    assert.deepEqual(await lab.balances(),balances);
    console.log('Passed: unscaled app units and display, fee rounding, rejected payments, settlement, persistent receipt and replay.');
    console.log('Measured code-region instructions:',{settle:String(settled.instructions),retry:String(retry.instructions),retryAfterUpgrade:String(after.instructions)});
  }finally{
    if (pic) await pic.tearDown();
    if (server) await server.stop();
  }
})().catch(e=>{ console.error(e); process.exitCode=1; });
