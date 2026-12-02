import Map "mo:core/Map";

module {
  // Existing records do not carry owner metadata. Do not guess their owners.
  type OldActor = {};
  type NewActor = {
    workOwners : Map.Map<Nat, Principal>;
    activityOwners : Map.Map<Nat, Principal>;
  };

  public func migration(_old : OldActor) : NewActor {
    { workOwners = Map.empty(); activityOwners = Map.empty() };
  };
};
