import { useState } from "react";
import { View, Text, StyleSheet, ScrollView, Pressable } from "react-native";
import { useRouter } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import { useAuth } from "@/state/auth";
import { useCreateClothingItem } from "@/features/closet/hooks";
import { uploadClothingImageAsync } from "@/lib/storage";
import { getErrorMessage } from "@/lib/errors";
import { Button, Input, Screen } from "@/ui/components";
import { spacing, radius, colors } from "@/lib/theme";
import { CATEGORIES } from "@/types/constants";
import { MOODS, isMoodKey, type MoodKey } from "@/types/moods";

export default function AddItemScreen() {
  const { user } = useAuth();
  const router = useRouter();
  const create = useCreateClothingItem();

  const [imageUri, setImageUri] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [category, setCategory] = useState<string>(CATEGORIES[0]);
  const [color, setColor] = useState("");
  const [moodKeys, setMoodKeys] = useState<MoodKey[]>([]);
  const [error, setError] = useState<string | null>(null);

  function toggleMood(key: string) {
    if (!isMoodKey(key)) return;
    setMoodKeys((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]));
  }

  async function pickImage() {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      setError("Photo access is required to add items.");
      return;
    }
    const r = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!r.canceled) setImageUri(r.assets[0].uri);
  }

  async function handleSave() {
    if (!user?.id) return;
    if (!imageUri) {
      setError("Pick an image first.");
      return;
    }
    setError(null);
    try {
      const path = await uploadClothingImageAsync(imageUri, user.id);
      if (!path) {
        setError("Failed to upload image.");
        return;
      }
      await create.mutateAsync({
        userId: user.id,
        imagePath: path,
        name: name.trim() || null,
        category: category || null,
        color: color.trim() || null,
        moodKeys: moodKeys.length > 0 ? moodKeys : undefined,
      });
      router.back();
    } catch (e) {
      setError(getErrorMessage(e));
    }
  }

  return (
    <Screen scroll>
      <View style={s.headerRow}>
        <Text style={s.title}>Add item</Text>
        <Pressable onPress={() => router.back()} hitSlop={8} style={s.cancelBtn}>
          <Text style={s.cancelText}>Cancel</Text>
        </Pressable>
      </View>

      <Button title={imageUri ? "Change photo" : "Pick photo"} onPress={pickImage} variant="secondary" style={s.photoBtn} />

      <Input label="Name (optional)" value={name} onChangeText={setName} placeholder="e.g. White tee" />
      <View style={s.row}>
        <Text style={s.label}>Category</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.chips}>
          {CATEGORIES.map((c) => (
            <Pressable
              key={c}
              onPress={() => setCategory(c)}
              style={[s.chip, category === c && s.chipActive]}
            >
              <Text style={[s.chipText, category === c && s.chipTextActive]}>{c}</Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>
      <Input label="Color (optional)" value={color} onChangeText={setColor} placeholder="e.g. Navy" />

      <View style={s.row}>
        <Text style={s.label}>Vibe (optional)</Text>
        <Text style={s.helper}>Pick vibes to power future outfit suggestions ✨</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.chips}>
          {MOODS.map((m) => (
            <Pressable
              key={m.key}
              onPress={() => toggleMood(m.key)}
              style={[s.chip, moodKeys.includes(m.key) && s.chipActive]}
            >
              <Text style={[s.chipText, moodKeys.includes(m.key) && s.chipTextActive]}>{m.emoji} {m.label}</Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      {error ? <Text style={s.err}>{error}</Text> : null}

      <Button title="Save" onPress={handleSave} loading={create.isPending} disabled={create.isPending || !imageUri} style={s.save} />
    </Screen>
  );
}

const s = StyleSheet.create({
  headerRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: spacing.md },
  title: { fontSize: 22, fontWeight: "700", color: colors.text },
  cancelBtn: { paddingVertical: spacing.xs, paddingHorizontal: spacing.sm },
  cancelText: { fontSize: 16, color: colors.primary },
  photoBtn: { marginBottom: spacing.md },
  row: { marginBottom: spacing.md },
  label: { fontSize: 14, color: colors.textMuted, marginBottom: spacing.xs },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: spacing.xs, marginBottom: spacing.sm },
  chip: { paddingHorizontal: spacing.sm, paddingVertical: spacing.xs, borderRadius: radius.full, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontSize: 13, color: colors.textMuted },
  chipTextActive: { color: "#fff" },
  helper: { fontSize: 12, color: colors.textMuted, marginBottom: spacing.xs },
  err: { color: colors.error, marginBottom: spacing.sm },
  save: { marginTop: spacing.md },
});
