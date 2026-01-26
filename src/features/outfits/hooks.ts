import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import * as repo from "./repo";

const outfitKeys = {
  all: (userId: string) => ["outfits", userId] as const,
  one: (id: string, userId: string) => ["outfits", "one", id, userId] as const,
};

export function useOutfits(userId: string | undefined) {
  return useQuery({
    queryKey: outfitKeys.all(userId ?? ""),
    queryFn: () => repo.listOutfits(userId!),
    enabled: !!userId,
  });
}

export function useOutfit(id: string | undefined, userId: string | undefined) {
  return useQuery({
    queryKey: outfitKeys.one(id ?? "", userId ?? ""),
    queryFn: () => repo.getOutfit(id!, userId!),
    enabled: !!id && !!userId,
  });
}

export function useUpdateOutfit() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (p: {
      id: string;
      userId: string;
      date: string;
      mood?: string | null;
      notes?: string | null;
      itemIds: string[];
    }) => repo.updateOutfit(p.id, p.userId, p),
    onSuccess: (_, v) => {
      qc.invalidateQueries({ queryKey: outfitKeys.all(v.userId) });
      qc.invalidateQueries({ queryKey: outfitKeys.one(v.id, v.userId) });
      qc.invalidateQueries({ queryKey: ["closet", v.userId] });
    },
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

export function useDeleteOutfit() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (p: { id: string; userId: string }) => repo.deleteOutfit(p.id, p.userId),
    onSuccess: (_, v) => {
      qc.invalidateQueries({ queryKey: outfitKeys.all(v.userId) });
    },
  });
}
