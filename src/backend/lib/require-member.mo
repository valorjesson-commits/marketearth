import AccessControl "mo:caffeineai-authorization/access-control";
import Runtime "mo:core/Runtime";

module {
  public func check(state : AccessControl.AccessControlState, caller : Principal) {
    if (not AccessControl.hasPermission(state, caller, #user)) {
      Runtime.trap("Member role required");
    };
  };
};
