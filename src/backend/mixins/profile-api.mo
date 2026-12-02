import Map "mo:core/Map";
import RequireMember "../lib/require-member";
import AccessControl "mo:caffeineai-authorization/access-control";
import Types "../types/common";

mixin (
  accessControlState : AccessControl.AccessControlState,
  users : Map.Map<Principal, Types.User>,
) {
  public query ({ caller }) func getMyProfile() : async ?Types.User {
    RequireMember.check(accessControlState, caller);
    users.get(caller);
  };
};
