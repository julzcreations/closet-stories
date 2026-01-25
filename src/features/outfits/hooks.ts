import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import * as repo from "./repo";

const outfitKeys = {
  all: (userId: string) => ["outfits", userId] as const,
};

export function useOutfits(userId: string | undefined) {
  return useQuery({
    queryKey: outfitKeys.all(userId ?? ""),
    queryFn: () => repo.listOutfits(userId!),
    enabled: !!userId,
  });
}

export function useUpsertOutfit() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (p: {
      userId: string;
      date: string;
      mood?: string | null;
      notes?: string | null;
      itemIds: string[];
    }) => repo.upsertOutfit(p.userId, p),
    onSuccess: (_, v) => {
      qc.invalidateQueries({ queryKey: outfitKeys.all(v.userId) });
      qc.invalidateQueries({ queryKey: ["closet", v.userId] });
    },
  });
}
