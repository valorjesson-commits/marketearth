// Single fixed test order in a disposable canister. Not a marketplace ledger.
import Prim "mo:⛔";

persistent actor {
  var buyerWhole : Nat = 0;
  var sellerWhole : Nat = 0;
  var treasuryWhole : Nat = 0;
  var stakedWhole : Nat = 0;
  type Balances = { buyer : Nat; seller : Nat; treasury : Nat; stake : Nat };
  type Receipt = { order : Nat; price : Nat; fee : Nat; total : Nat };
  type Settlement = { balances : Balances; receipt : Receipt };
  var settled : ?Settlement = null;
  let precision : Nat = 100;
  let testRateBps : Nat = 50;
  func current() : Balances {
    switch (settled) {
      case (?s) s.balances;
      case null {
        { buyer = buyerWhole * precision; seller = sellerWhole * precision;
          treasury = treasuryWhole * precision; stake = stakedWhole * precision }
      };
    }
  };
  public query func balances() : async Balances { current() };
  public query func receipt() : async ?Receipt {
    switch (settled) { case (?s) ?s.receipt; case null null }
  };
  public query func version() : async Nat { 2 };
  func feeFor(price : Nat) : Nat { price * testRateBps / 10_000 };
  public query func feeQuote(price : Nat) : async Nat { feeFor(price) };
  public func settle(order : Nat, price : Nat, acceptedFee : Nat) : async {
    result : { #ok : Receipt; #err : Text };
    instructions : Nat64;
  } {
    let start = Prim.performanceCounter(0);
    let result : { #ok : Receipt; #err : Text } = do {
      if (order != 1 or price == 0) { #err("invalid test order") }
      else switch (settled) {
        case (?s) {
          if (s.receipt.price == price and s.receipt.fee == acceptedFee) { #ok(s.receipt) }
          else { #err("order terms conflict") };
        };
        case null {
          let fee = feeFor(price);
          let total = price + fee;
          let b = current();
          if (fee != acceptedFee) { #err("fee mismatch") }
          else if (b.buyer < total) { #err("insufficient balance") }
          else {
            let r = { order; price; fee; total };
            settled := ?{
              receipt = r;
              balances = { buyer = b.buyer - total; seller = b.seller + price;
                           treasury = b.treasury + fee; stake = b.stake };
            };
            #ok(r);
          };
        };
      };
    };
    { result; instructions = Prim.performanceCounter(0) - start }
  };
}
