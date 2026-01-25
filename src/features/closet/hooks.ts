import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import * as repo from "./repo";

const closetKeys = {
  all: (userId: string) => ["closet", userId] as const,
  list: (userId: string, category?: string | null) =>
    ["closet", userId, category ?? "all"] as const,
  item: (id: string, userId: string) => ["closet", "item", id, userId] as const,
};

export function useClosetItems(userId: string | undefined, category?: string | null) {
  return useQuery({
    queryKey: closetKeys.list(userId ?? "", category),
    queryFn: () => repo.listClothingItems(userId!, category),
    enabled: !!userId,
  });
}

export function useClothingItem(id: string | undefined, userId: string | undefined) {
  return useQuery({
    queryKey: closetKeys.item(id ?? "", userId ?? ""),
    queryFn: () => repo.getClothingItem(id!, userId!),
    enabled: !!id && !!userId,
  });
}

export function useCreateClothingItem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (p: {
      userId: string;
      imagePath: string;
      name?: string | null;
      category?: string | null;
      color?: string | null;
      moodKeys?: import("@/types/moods").MoodKey[];
    }) => repo.createClothingItem(p.userId, p),
    onSuccess: (_, v) => {
      qc.invalidateQueries({ queryKey: closetKeys.all(v.userId) });
    },
  });
}

export function useUpdateClothingItem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (p: {
      itemId: string;
      userId: string;
      name?: string | null;
      category?: string | null;
      color?: string | null;
      moodKeys?: import("@/types/moods").MoodKey[];
    }) => repo.updateClothingItem(p.itemId, p.userId, p),
    onSuccess: (_, v) => {
      qc.invalidateQueries({ queryKey: closetKeys.all(v.userId) });
      qc.invalidateQueries({ queryKey: closetKeys.item(v.itemId, v.userId) });
    },
  });
}

export function useUpdateClothingItemMoods() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (p: {
      itemId: string;
      userId: string;
      moodKeys: import("@/types/moods").MoodKey[];
    }) => repo.updateClothingItemMoods(p.itemId, p.userId, p.moodKeys),
    onSuccess: (_, v) => {
      qc.invalidateQueries({ queryKey: closetKeys.all(v.userId) });
      qc.invalidateQueries({ queryKey: closetKeys.item(v.itemId, v.userId) });
    },
  });
}

export function useDeleteClothingItem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (p: { id: string; userId: string; imagePath: string | null }) =>
      repo.deleteClothingItem(p.id, p.userId, p.imagePath),
    onSuccess: (_, v) => {
      qc.invalidateQueries({ queryKey: closetKeys.all(v.userId) });
      qc.invalidateQueries({ queryKey: ["outfits", v.userId] });
    },
  });
}
