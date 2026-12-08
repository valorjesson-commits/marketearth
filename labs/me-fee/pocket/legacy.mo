// Synthetic pre-upgrade state for the local experiment. No live balances.
persistent actor {
  var buyerUnits : Nat = 0;
  var sellerUnits : Nat = 0;
  var treasuryUnits : Nat = 0;
  var stakedUnits : Nat = 0;
  public func loadFixture() : async () { buyerUnits := 11_000; sellerUnits := 700; treasuryUnits := 100; stakedUnits := 10 };
  public query func legacyBalances() : async (Nat, Nat, Nat, Nat) {
    (buyerUnits, sellerUnits, treasuryUnits, stakedUnits)
  };
}
