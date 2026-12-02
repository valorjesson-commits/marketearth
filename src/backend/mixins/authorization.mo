import AccessControl "mo:caffeineai-authorization/access-control";
import Challenges "mo:identity-attributes/Internal/Challenges";
import Verify "mo:identity-attributes/Internal/Verify";
import Result "mo:core/Result";
import Runtime "mo:core/Runtime";

mixin (state : AccessControl.AccessControlState) {
  transient let challenges = Challenges.empty();

  // Preserve stored roles; only a controller may bootstrap the first admin.
  func register(caller : Principal) {
    if (caller.isAnonymous()) { Runtime.trap("Authentication required") };
    switch (state.userRoles.get(caller)) {
      case null {
        if (not state.adminAssigned and caller.isController()) {
          state.userRoles.add(caller, #admin);
          state.adminAssigned := true;
        } else {
          state.userRoles.add(caller, #user);
        };
      };
      case (?_) {};
    };
  };

  public shared func _internet_identity_sign_in_start() : async Blob {
    await Challenges.issue<system>(challenges)
  };

  public shared ({ caller }) func _internet_identity_sign_in_finish() : async Result.Result<(), Verify.Error> {
    switch (Verify.verify<system>(challenges)) {
      case (#err e) #err(e);
      case (#ok _) {
        register(caller);
        #ok(())
      };
    }
  };

  public shared ({ caller }) func _initialize_access_control() : async () {
    register(caller);
  };

  public query ({ caller }) func getCallerUserRole() : async AccessControl.UserRole {
    AccessControl.getUserRole(state, caller);
  };

  public shared ({ caller }) func assignCallerUserRole(user : Principal, role : AccessControl.UserRole) : async () {
    AccessControl.assignRole(state, caller, user, role);
  };

  public query ({ caller }) func isCallerAdmin() : async Bool {
    AccessControl.isAdmin(state, caller);
  };
};
