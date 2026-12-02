import { createActor } from "@/backend";
import { api } from "@/lib/api";
import { useActor } from "@caffeineai/core-infrastructure";
import { useSessionPrincipal } from "./useSessionPrincipal";
/**
 * React Query hooks for every MarketEarth backend operation.
 * All reads go through useActor(createActor); writes invalidate the
 * affected query keys on success.
 */
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export function useMyProfile() {
  const principal = useSessionPrincipal()?.toText();
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["profile", principal],
    queryFn: async () => {
      if (!actor) return null;
      return api.getMyProfile(actor);
    },
    enabled: !!principal && !!actor && !isFetching,
  });
}

export function useWorkHistory() {
  const principal = useSessionPrincipal()?.toText();
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["workHistory", principal],
    queryFn: async () => {
      if (!actor) return [];
      return api.getWorkHistory(actor);
    },
    enabled: !!principal && !!actor && !isFetching,
  });
}

export function useStakingInfo() {
  const principal = useSessionPrincipal()?.toText();
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["stakingInfo", principal],
    queryFn: async () => {
      if (!actor) return null;
      return api.getStakingInfo(actor);
    },
    enabled: !!principal && !!actor && !isFetching,
  });
}

export function useProposals() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["proposals"],
    queryFn: async () => {
      if (!actor) return [];
      return api.getProposals(actor);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useProposal(id: bigint | null) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["proposal", id?.toString() ?? "none"],
    queryFn: async () => {
      if (!actor || id === null) return null;
      return api.getProposal(actor, id);
    },
    enabled: !!actor && !isFetching && id !== null,
  });
}

export function useMyVotes() {
  const principal = useSessionPrincipal()?.toText();
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["myVotes", principal],
    queryFn: async () => {
      if (!actor) return [];
      return api.getMyVotes(actor);
    },
    enabled: !!principal && !!actor && !isFetching,
  });
}

export function usePerformWork() {
  const principal = useSessionPrincipal()?.toText();
  const { actor, isFetching } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      title,
      description,
    }: { title: string; description: string }) => {
      if (!principal || !actor || isFetching) {
        throw new Error("Signed-in backend is not ready");
      }
      return api.performWork(actor, title, description);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ["workHistory", principal],
      });
      void queryClient.invalidateQueries({
        queryKey: ["stakingInfo", principal],
      });
      void queryClient.invalidateQueries({ queryKey: ["profile", principal] });
    },
  });
}

export function useStakeForWeCoins() {
  const principal = useSessionPrincipal()?.toText();
  const { actor, isFetching } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (amount: bigint) => {
      if (!principal || !actor || isFetching) {
        throw new Error("Signed-in backend is not ready");
      }
      return api.stakeForWeCoins(actor, amount);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ["stakingInfo", principal],
      });
      void queryClient.invalidateQueries({ queryKey: ["profile", principal] });
    },
  });
}

export function useUnstakeWeCoins() {
  const principal = useSessionPrincipal()?.toText();
  const { actor, isFetching } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (amount: bigint) => {
      if (!principal || !actor || isFetching) {
        throw new Error("Signed-in backend is not ready");
      }
      return api.unstakeWeCoins(actor, amount);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ["stakingInfo", principal],
      });
      void queryClient.invalidateQueries({ queryKey: ["profile", principal] });
    },
  });
}

export function useCreateProposal() {
  const principal = useSessionPrincipal()?.toText();
  const { actor, isFetching } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      title,
      description,
    }: { title: string; description: string }) => {
      if (!principal || !actor || isFetching) {
        throw new Error("Signed-in backend is not ready");
      }
      return api.createProposal(actor, title, description);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["proposals"] });
    },
  });
}

export function useVoteOnProposal() {
  const principal = useSessionPrincipal()?.toText();
  const { actor, isFetching } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      proposalId,
      inFavor,
    }: { proposalId: bigint; inFavor: boolean }) => {
      if (!principal || !actor || isFetching) {
        throw new Error("Signed-in backend is not ready");
      }
      return api.voteOnProposal(actor, proposalId, inFavor);
    },
    onSuccess: (_result, { proposalId }) => {
      void queryClient.invalidateQueries({ queryKey: ["proposals"] });
      void queryClient.invalidateQueries({
        queryKey: ["proposal", proposalId.toString()],
      });
      void queryClient.invalidateQueries({ queryKey: ["myVotes", principal] });
      void queryClient.invalidateQueries({
        queryKey: ["stakingInfo", principal],
      });
      void queryClient.invalidateQueries({ queryKey: ["profile", principal] });
    },
  });
}

export function useCloseProposal() {
  const principal = useSessionPrincipal()?.toText();
  const { actor, isFetching } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (proposalId: bigint) => {
      if (!principal || !actor || isFetching) {
        throw new Error("Signed-in backend is not ready");
      }
      return api.closeProposal(actor, proposalId);
    },
    onSuccess: (_result, proposalId) => {
      void queryClient.invalidateQueries({ queryKey: ["proposals"] });
      void queryClient.invalidateQueries({
        queryKey: ["proposal", proposalId.toString()],
      });
    },
  });
}
