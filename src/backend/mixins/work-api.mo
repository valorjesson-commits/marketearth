import Map "mo:core/Map";
import List "mo:core/List";
import Time "mo:core/Time";
import Runtime "mo:core/Runtime";
import Prim "mo:⛔";
import RequireMember "../lib/require-member";
import AccessControl "mo:caffeineai-authorization/access-control";
import Types "../types/common";

mixin (
  accessControlState : AccessControl.AccessControlState,
  users : Map.Map<Principal, Types.User>,
  workEntries : List.List<Types.WorkEntry>,
  workOwners : Map.Map<Nat, Principal>,
  activity : List.List<Types.ActivityEvent>,
  activityOwners : Map.Map<Nat, Principal>,
  state : Types.State,
) {
  func workEnsureUser(caller : Principal) : Types.User {
    switch (users.get(caller)) {
      case (?u) u;
      case null {
        let u : Types.User = { meCoins = 0; weCoins = 0; stakedMeCoins = 0 };
        users.add(caller, u);
        u;
      };
    };
  };

  func workRecordActivity(caller : Principal, kind : Types.ActivityKind, amount : Nat) {
    activityOwners.add(state.nextActivityId, caller);
    activity.add({
      id = state.nextActivityId;
      kind;
      amount;
      createdAt = Time.now();
    });
    state.nextActivityId += 1;
  };

  func isEdgeSpace(c : Char) : Bool {
    c == ' ' or c == '\09' or c == '\0a' or c == '\0d';
  };

  public shared ({ caller }) func performWork(title : Text, description : Text) : async Types.WorkEntry {
    RequireMember.check(accessControlState, caller);
    if (title.size() > 200 or description.size() > 4000) {
      Runtime.trap("Invalid work title or description length");
    };
    let trimmedTitle = title.trim(#predicate(isEdgeSpace));
    let trimmedDescription = description.trim(#predicate(isEdgeSpace));
    if (trimmedTitle.size() == 0 or trimmedDescription.size() < 20) {
      Runtime.trap("Invalid work title or description length");
    };
    if (workEntries.any(func entry =
      workOwners.get(entry.id) == ?caller and
      entry.title.trim(#predicate(isEdgeSpace)) == trimmedTitle and
      entry.description.trim(#predicate(isEdgeSpace)) == trimmedDescription)) {
      Runtime.trap("Duplicate work submission");
    };
    let user = workEnsureUser(caller);
    let entry : Types.WorkEntry = {
      id = state.nextWorkId;
      title = trimmedTitle;
      description = trimmedDescription;
      coinsEarned = 10;
      createdAt = Time.now();
    };
    state.nextWorkId += 1;
    workEntries.add(entry);
    workOwners.add(entry.id, caller);
    users.add(caller, { user with meCoins = user.meCoins + 10 });
    workRecordActivity(caller, #workEarned, 10);
    entry
  };

  public query ({ caller }) func getWorkHistory() : async [Types.WorkEntry] {
    RequireMember.check(accessControlState, caller);
    if (Prim.isController(caller)) {
      return workEntries.toArray();
    };
    workEntries.toArray().filter(func entry = workOwners.get(entry.id) == ?caller);
  };
};
