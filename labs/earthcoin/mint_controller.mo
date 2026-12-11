import Principal "mo:base/Principal";
import Array "mo:base/Array";
// Local-only reservation prototype. No ledger calls or mint enable endpoint.
persistent actor class MintController(governance : Principal, controller : Principal, decimals : Nat, genesis : Nat) {
  assert governance != controller;
  assert not Principal.isAnonymous(governance);
  assert not Principal.isAnonymous(controller);
  assert decimals <= 18;
  let cap : Nat = 1_000_000_000 * (10 ** decimals);
  assert genesis <= cap;
  var gross : Nat = genesis;
  var reserved : Nat = 0;
  let enabled : Bool = false;
  type Reservation = { id : Text; recipient : Principal; amount : Nat };
  var pending : [Reservation] = [];
  public query func status() : async { cap : Nat; gross : Nat; reserved : Nat; enabled : Bool } {
    { cap; gross; reserved; enabled }
  };
  public shared ({caller}) func reserve(id : Text, recipient : Principal, amount : Nat) : async {#ok; #err : Text} {
    if (caller != governance) return #err("unauthorized");
    if (not enabled) return #err("issuance disabled");
    if (id == "" or amount == 0 or Principal.isAnonymous(recipient)) return #err("invalid request");
    for (r in pending.vals()) {
      if (r.id == id) {
        if (r.recipient == recipient and r.amount == amount) return #ok;
        return #err("request conflict");
      };
    };
    if (gross + reserved + amount > cap) return #err("cap exceeded");
    pending := Array.append(pending, [{id; recipient; amount}]);
    reserved += amount;
    #ok
  };
}
