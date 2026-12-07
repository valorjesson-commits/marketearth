// Synthetic pre-upgrade state for the local experiment. No live balances.
persistent actor {
  var buyerWhole : Nat = 0;
  var sellerWhole : Nat = 0;
  var treasuryWhole : Nat = 0;
  var stakedWhole : Nat = 0;
  public func loadFixture() : async () { buyerWhole := 110; sellerWhole := 7; treasuryWhole := 1; stakedWhole := 10 };
  public query func legacyBalances() : async (Nat, Nat, Nat, Nat) {
    (buyerWhole, sellerWhole, treasuryWhole, stakedWhole)
  };
}
