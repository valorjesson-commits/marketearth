import { useInternetIdentity } from "@caffeineai/core-infrastructure";

export function useSessionPrincipal() {
  const { identity, isAuthenticated } = useInternetIdentity();
  return isAuthenticated ? identity?.getPrincipal() : undefined;
}
