import { useState, useMemo } from "react";
import { View, Text, StyleSheet, ScrollView, Pressable } from "react-native";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "@/state/auth";
import { useCreateClothingItem } from "@/features/closet/hooks";
import { uploadClothingImageAsync } from "@/lib/storage";
import { getErrorMessage } from "@/lib/errors";
import { Button, Input, Screen, Tag } from "@/ui/components";
import { useTheme } from "@/lib/theme";
import { CATEGORIES } from "@/types/constants";
import { MOODS, isMoodKey, type MoodKey } from "@/types/moods";

export default function AddItemScreen() {
  const theme = useTheme();
  const { user } = useAuth();
  const router = useRouter();
  const create = useCreateClothingItem();

  const [imageUri, setImageUri] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [category, setCategory] = useState<string>(CATEGORIES[0]);
  const [moodKeys, setMoodKeys] = useState<MoodKey[]>([]);
  const [error, setError] = useState<string | null>(null);

  const s = useMemo(
    () =>
      StyleSheet.create({
        headerRow: { flexDirection: "row" as const, alignItems: "center" as const, justifyContent: "space-between" as const, marginBottom: theme.spacing.md },
        title: { ...theme.typography.heading, color: theme.colors.text.primary },
        cancelBtn: { paddingVertical: theme.spacing.xs, paddingHorizontal: theme.spacing.sm },
        cancelText: { fontSize: 16, color: theme.colors.espresso },
        photoFrame: {
          ...theme.components.photoFrame,
          alignSelf: "stretch" as const,
          height: 200,
          overflow: "hidden" as const,
          marginBottom: theme.spacing.md,
          alignItems: "center" as const,
          justifyContent: "center" as const,
          backgroundColor: theme.colors.surface.base,
        },
        photoImg: {
          ...StyleSheet.absoluteFillObject,
          borderRadius: theme.radius.md,
        },
        photoPlaceholder: {
          flex: 1,
          alignSelf: "stretch" as const,
          alignItems: "center" as const,
          justifyContent: "center" as const,
        },
        photoIcon: { marginBottom: theme.spacing.xs },
        photoLabel: { fontSize: 16, color: theme.colors.text.secondary },
        row: { marginBottom: theme.spacing.md },
        label: { ...theme.typography.label, color: theme.colors.text.secondary, marginBottom: theme.spacing.xs },
        chips: { flexDirection: "row" as const, flexWrap: "wrap" as const, gap: theme.spacing.xs, marginBottom: theme.spacing.sm },
        helper: { fontSize: 12, color: theme.colors.text.secondary, marginBottom: theme.spacing.xs },
        err: { color: theme.colors.error, marginBottom: theme.spacing.sm },
        save: { marginTop: theme.spacing.md },
      }),
    [theme]
  );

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

      <Pressable onPress={pickImage} style={s.photoFrame}>
        {imageUri ? (
          <Image source={{ uri: imageUri }} style={s.photoImg} contentFit="cover" />
        ) : (
          <View style={s.photoPlaceholder}>
            <Ionicons name="images-outline" size={40} color={theme.colors.text.secondary} style={s.photoIcon} />
            <Text style={s.photoLabel}>Add Photo</Text>
          </View>
        )}
      </Pressable>

      <Input label="Name (optional)" value={name} onChangeText={setName} placeholder="e.g. White tee" />
      <View style={s.row}>
        <Text style={s.label}>Category</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.chips} contentContainerStyle={{ flexDirection: "row", gap: theme.spacing.xs }}>
          {CATEGORIES.map((c) => (
            <Tag key={c} label={c} active={category === c} onPress={() => setCategory(c)} />
          ))}
        </ScrollView>
      </View>

      <View style={s.row}>
        <Text style={s.label}>Vibe (optional)</Text>
        <Text style={s.helper}>Optional—improves outfit ideas.</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.chips} contentContainerStyle={{ flexDirection: "row", gap: theme.spacing.xs }}>
          {MOODS.map((m) => (
            <Tag key={m.key} label={m.label} active={moodKeys.includes(m.key)} onPress={() => toggleMood(m.key)} />
          ))}
        </ScrollView>
      </View>

      {error ? <Text style={s.err}>{error}</Text> : null}

      <Button title="Save" onPress={handleSave} loading={create.isPending} disabled={create.isPending || !imageUri} style={s.save} />
    </Screen>
  );
}
