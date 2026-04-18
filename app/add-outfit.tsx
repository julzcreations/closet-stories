import { useState, useMemo, useEffect } from "react";
import { View, Text, StyleSheet, Pressable, ScrollView, Platform, Modal, KeyboardAvoidingView } from "react-native";
import { Image } from "expo-image";
import DateTimePicker from "@react-native-community/datetimepicker";
import { useRouter, useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "@/state/auth";
import { useClosetItems } from "@/features/closet/hooks";
import { useUpsertOutfit, useUpdateOutfit, useOutfit } from "@/features/outfits/hooks";
import { Input, Button, Tag, Card } from "@/ui/components";
import { getErrorMessage } from "@/lib/errors";
import { useTheme } from "@/lib/theme";
import { MOODS } from "@/types/moods";

function todayDate() {
  return new Date().toISOString().slice(0, 10);
}

function formatDateLabel(ymd: string) {
  try {
    return new Date(ymd + "T12:00:00").toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return ymd;
  }
}

export default function AddOutfitScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { editId } = useLocalSearchParams<{ editId?: string }>();
  const { user } = useAuth();
  const router = useRouter();
  const { data: items = [], isLoading: itemsLoading } = useClosetItems(user?.id, null);
  const { data: editOutfit } = useOutfit(editId, user?.id);
  const upsert = useUpsertOutfit();
  const update = useUpdateOutfit();

  const [date, setDate] = useState(todayDate());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [mood, setMood] = useState<string | null>(null);
  const [notes, setNotes] = useState("");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (editOutfit) {
      setDate(editOutfit.date);
      setMood(editOutfit.mood || null);
      setNotes(editOutfit.notes || "");
      const ids = editOutfit.itemIds ?? [];
      setSelected(new Set(ids));
    }
  }, [editOutfit]);

  const firstSelected = items.find((i) => selected.has(i.id));
  const isEdit = !!editId;
  const mutate = isEdit ? update : upsert;

  const s = useMemo(
    () =>
      StyleSheet.create({
        container: { flex: 1, backgroundColor: theme.colors.background.primary },
        content: { padding: theme.spacing.md, paddingBottom: theme.spacing.xxl },
        headerRow: {
          flexDirection: "row" as const,
          alignItems: "center" as const,
          justifyContent: "space-between" as const,
          marginBottom: theme.spacing.md,
        },
        backBtn: { paddingVertical: theme.spacing.xs, paddingHorizontal: theme.spacing.sm },
        backText: { fontSize: 16, color: theme.colors.espresso },
        title: { ...theme.typography.heading, color: theme.colors.text.primary, flex: 1, textAlign: "center" as const },
        headerSpacer: { width: 80 },
        dateRow: { marginBottom: theme.spacing.md },
        dateLabel: { ...theme.typography.label, color: theme.colors.text.secondary, marginBottom: theme.spacing.xs },
        dateTouch: {
          backgroundColor: theme.colors.surface.base,
          borderWidth: 1,
          borderColor: theme.colors.border.default,
          borderRadius: theme.radius.md,
          paddingVertical: theme.spacing.md,
          paddingHorizontal: theme.spacing.md,
        },
        dateText: { fontSize: 16, color: theme.colors.text.primary },
        photoFrame: {
          ...theme.components.photoFrame,
          alignSelf: "stretch" as const,
          height: 200,
          marginBottom: theme.spacing.md,
          alignItems: "center" as const,
          justifyContent: "center" as const,
          backgroundColor: theme.colors.surface.base,
          overflow: "hidden" as const,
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
        photoLabel: { fontSize: 16, color: theme.colors.text.secondary },
        selectLabel: { ...theme.typography.label, color: theme.colors.text.secondary, marginBottom: theme.spacing.sm },
        itemGrid: { flexDirection: "row" as const, flexWrap: "wrap" as const, gap: theme.spacing.sm, marginBottom: theme.spacing.md },
        item: { width: 80, alignItems: "center" as const, borderRadius: theme.radius.md, borderWidth: 2, borderColor: "transparent" as const, padding: 2 },
        itemSelected: { borderColor: theme.colors.primary },
        itemImg: { width: 72, height: 72, borderRadius: theme.radius.sm },
        itemPlaceholder: { width: 72, height: 72, borderRadius: theme.radius.sm, backgroundColor: theme.colors.surface.elevated },
        itemLabel: { fontSize: 11, color: theme.colors.text.primary, marginTop: 2, textAlign: "center" as const },
        notesCard: { marginBottom: theme.spacing.md },
        notesPrompt: { ...theme.typography.label, color: theme.colors.text.secondary, marginBottom: theme.spacing.sm },
        moodRow: { flexDirection: "row" as const, flexWrap: "wrap" as const, gap: theme.spacing.xs, marginBottom: theme.spacing.sm },
        muted: { color: theme.colors.text.secondary, marginBottom: theme.spacing.md },
        err: { color: theme.colors.error, marginBottom: theme.spacing.sm },
        save: { marginTop: theme.spacing.sm },
      }),
    [theme]
  );

  function toggle(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  async function handleSave() {
    if (!user?.id) return;
    setError(null);
    try {
      if (isEdit && editId) {
        await update.mutateAsync({
          id: editId,
          userId: user.id,
          date,
          mood: mood || null,
          notes: notes.trim() || null,
          itemIds: Array.from(selected),
        });
      } else {
        await upsert.mutateAsync({
          userId: user.id,
          date,
          mood: mood || null,
          notes: notes.trim() || null,
          itemIds: Array.from(selected),
        });
      }
      router.back();
    } catch (e) {
      setError(getErrorMessage(e));
    }
  }

  return (
    <KeyboardAvoidingView style={s.container} behavior="padding" keyboardVerticalOffset={0}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[s.content, { paddingTop: insets.top + theme.spacing.sm, paddingBottom: 320 }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
      <View style={s.headerRow}>
        <Pressable onPress={() => router.back()} hitSlop={8} style={s.backBtn}>
          <Text style={s.backText}>Back</Text>
        </Pressable>
        <Text style={s.title}>{isEdit ? "Edit entry" : "New Entry"}</Text>
        <View style={s.headerSpacer} />
      </View>

      <View style={s.dateRow}>
        <Text style={s.dateLabel}>Date</Text>
        <Pressable style={s.dateTouch} onPress={() => setShowDatePicker(true)}>
          <Text style={s.dateText}>{formatDateLabel(date)}</Text>
        </Pressable>
      </View>

      {showDatePicker && Platform.OS === "android" && (
        <DateTimePicker
          value={new Date(date + "T12:00:00")}
          mode="date"
          display="default"
          onChange={(_, d) => {
            if (d) setDate(d.toISOString().slice(0, 10));
            setShowDatePicker(false);
          }}
          positiveButton={{ textColor: theme.colors.brown700 }}
        />
      )}
      {showDatePicker && Platform.OS === "ios" && (
        <Modal transparent animationType="slide">
          <Pressable style={{ flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(0,0,0,0.4)" }} onPress={() => setShowDatePicker(false)}>
            <Pressable style={{ backgroundColor: theme.colors.surface.base, padding: theme.spacing.md }} onPress={(e) => e.stopPropagation()}>
              <DateTimePicker
                value={new Date(date + "T12:00:00")}
                mode="date"
                display="spinner"
                onChange={(_, d) => { if (d) setDate(d.toISOString().slice(0, 10)); }}
                accentColor={theme.colors.brown700}
                textColor={theme.colors.brown700}
              />
              <Button title="Done" onPress={() => setShowDatePicker(false)} />
            </Pressable>
          </Pressable>
        </Modal>
      )}

      <Pressable style={s.photoFrame} onPress={() => {}}>
        {firstSelected?.imageUrl ? (
          <Image source={{ uri: firstSelected.imageUrl }} style={s.photoImg} contentFit="cover" />
        ) : (
          <View style={s.photoPlaceholder}>
            <Text style={s.photoLabel}>Add Photo</Text>
          </View>
        )}
      </Pressable>

      <Text style={s.selectLabel}>Select from your closet</Text>
      {itemsLoading ? (
        <Text style={s.muted}>Loading…</Text>
      ) : items.length === 0 ? (
        <Text style={s.muted}>Add clothing items in Closet first.</Text>
      ) : (
        <View style={s.itemGrid}>
          {items.map((it) => (
            <Pressable
              key={it.id}
              onPress={() => toggle(it.id)}
              style={[s.item, selected.has(it.id) && s.itemSelected]}
            >
              {it.imageUrl ? (
                <Image source={{ uri: it.imageUrl }} style={s.itemImg} contentFit="cover" />
              ) : (
                <View style={s.itemPlaceholder} />
              )}
              <Text style={s.itemLabel} numberOfLines={1}>{it.name || it.category || "Item"}</Text>
            </Pressable>
          ))}
        </View>
      )}

      <Card style={s.notesCard}>
        <Text style={s.notesPrompt}>How did this look make you feel?</Text>
        <Input
          value={notes}
          onChangeText={setNotes}
          placeholder="e.g. Coffee with Sarah"
          multiline
          returnKeyType="done"
          onSubmitEditing={handleSave}
        />
        <View style={s.moodRow}>
          {MOODS.map((m) => (
            <Tag key={m.key} label={m.label} active={mood === m.key} onPress={() => setMood(mood === m.key ? null : m.key)} />
          ))}
        </View>
      </Card>

      {error ? <Text style={s.err}>{error}</Text> : null}

      <Button title="Save to Archive" onPress={handleSave} loading={mutate.isPending} disabled={mutate.isPending} style={s.save} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
