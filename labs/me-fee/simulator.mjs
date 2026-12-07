// Local, in-memory example only. Not wired to MarketEarth, any wallet or ICP.
const BPS_DENOMINATOR = 10_000n;

function amount(value, name) {
  if (typeof value !== 'bigint' || value < 0n) {
    throw new TypeError(name + ' must be a nonnegative bigint in atomic units');
  }
  return value;
}

export function quote(gross, bps) {
  amount(gross, 'gross');
  amount(bps, 'bps');
  if (gross === 0n || bps >= BPS_DENOMINATOR) throw new RangeError('invalid payment terms');
  const fee = gross * bps / BPS_DENOMINATOR;
  return Object.freeze({ gross, fee, sellerReceives: gross - fee, bps });
}

export function createTestCheckout(openingBalances, treasury, feeBps) {
  const balances = new Map(openingBalances);
  for (const balance of balances.values()) amount(balance, 'balance');
  quote(1n, feeBps);
  if (typeof treasury !== 'string' || !treasury || !balances.has(treasury)) {
    throw new Error('test treasury account required');
  }
  const receipts = new Map();
  const balanceOf = (account) => balances.get(account) ?? 0n;
  function settle({ order, buyer, seller, gross, acceptedFee }) {
    if (typeof order !== 'string' || order.length === 0 ||
        !balances.has(buyer) || !balances.has(seller) ||
        buyer === seller || buyer === treasury || seller === treasury) {
      throw new Error('invalid order or accounts');
    }
    const prior = receipts.get(order);
    if (prior) {
      if (prior.buyer !== buyer || prior.seller !== seller ||
          prior.gross !== gross || prior.fee !== acceptedFee) throw new Error('order terms conflict');
      return prior;
    }
    const terms = quote(gross, feeBps);
    if (acceptedFee !== terms.fee) throw new Error('accepted fee does not match quote');
    if (balanceOf(buyer) < gross) throw new Error('insufficient test balance');

    // No await or external calls: a rejected order never reaches these changes.
    const receipt = Object.freeze({ order, buyer, seller, ...terms });
    balances.set(buyer, balanceOf(buyer) - gross);
    balances.set(seller, balanceOf(seller) + terms.sellerReceives);
    balances.set(treasury, balanceOf(treasury) + terms.fee);
    receipts.set(order, receipt);
    return receipt;
  }

  return Object.freeze({ balanceOf, settle, quote: (gross) => quote(gross, feeBps) });
}
