import Principal "mo:base/Principal";
import Time "mo:base/Time";
import Blob "mo:base/Blob";
import Array "mo:base/Array";

persistent actor class TimeRegistry(observer : Principal) {
  public type Receipt = { sequence : Nat; commitment : Blob; observedAtNs : Int };
  public type Result = { #ok : Receipt; #err : Text };
  var receipts : [Receipt] = [];
  public shared ({caller}) func record(commitment : Blob) : async Result {
    if (Principal.isAnonymous(caller) or caller != observer) { return #err("unauthorized") };
    if (commitment.size() != 32) { return #err("expected 32-byte commitment") };
    for (r in receipts.vals()) {
      if (r.commitment == commitment) { return #ok(r) };
    };
    if (receipts.size() >= 10000) { return #err("prototype capacity reached") };
    let r : Receipt = { sequence = receipts.size(); commitment; observedAtNs = Time.now() };
    receipts := Array.append(receipts, [r]);
    #ok(r)
  };
  public query func get(sequence : Nat) : async ?Receipt {
    if (sequence >= receipts.size()) { null } else { ?receipts[sequence] }
  };
  public query func count() : async Nat { receipts.size() };
};
