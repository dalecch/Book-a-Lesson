import { router } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import { monthGrid, shiftMonth } from "../domain/calendar";
import { useStore } from "../data/store";
import { dayKey, formatDay, formatMonth, formatTime, formatWeekday, personName } from "../domain/format";
import { hkInstant, hkYmd } from "../domain/hk";
import type { Lesson } from "../domain/types";
import { useI18n } from "../i18n/use-i18n";
import { AppText, Pill } from "../ui/components";
import { colors } from "../ui/theme";
import { statusLabel, statusTone } from "./labels";

export function LessonCalendar({
  lessons,
  showName = false,
  selectedYmd,
  onSelectYmd,
}: {
  lessons: Lesson[];
  showName?: boolean;
  selectedYmd?: string;
  onSelectYmd?: (ymd: string) => void;
}) {
  const { data } = useStore();
  const { locale, t } = useI18n();
  const today = hkYmd(new Date());
  const [month, setMonth] = useState(today);
  const [day, setDay] = useState(selectedYmd ?? today);
  const activeDay = selectedYmd ?? day;
  const visible = lessons.filter((lesson) => lesson.status !== "cancelled");
  const marked = new Set(visible.map((lesson) => dayKey(lesson.start)));
  const weeks = monthGrid(month);
  const dayLessons = visible
    .filter((lesson) => dayKey(lesson.start) === activeDay)
    .sort((left, right) => left.start.localeCompare(right.start));

  const choose = (ymd: string) => {
    setDay(ymd);
    onSelectYmd?.(ymd);
  };

  const moveMonth = (delta: number) => {
    const next = shiftMonth(month, delta);
    setMonth(next);
    const cells = monthGrid(next).flat().filter((cell) => cell.inMonth);
    const preferred = cells.find((cell) => marked.has(cell.ymd)) ?? cells[0];
    if (preferred) choose(preferred.ymd);
  };

  return (
    <View style={styles.stack}>
      <View style={styles.header}>
        <Pressable accessibilityRole="button" onPress={() => moveMonth(-1)} style={styles.nav}>
          <AppText weight="bold">‹</AppText>
        </Pressable>
        <AppText weight="bold">{formatMonth(locale, month)}</AppText>
        <Pressable accessibilityRole="button" onPress={() => moveMonth(1)} style={styles.nav}>
          <AppText weight="bold">›</AppText>
        </Pressable>
      </View>
      <View style={styles.weekRow}>
        {[0, 1, 2, 3, 4, 5, 6].map((weekday) => (
          <AppText key={weekday} style={styles.weekday}>
            {formatWeekday(locale, weekday)}
          </AppText>
        ))}
      </View>
      {weeks.map((week) => (
        <View key={week[0]?.ymd} style={styles.weekRow}>
          {week.map((cell) => {
            const selected = cell.ymd === activeDay;
            const hasLesson = marked.has(cell.ymd);
            return (
              <Pressable key={cell.ymd} accessibilityRole="button" onPress={() => choose(cell.ymd)} style={styles.cell}>
                <View style={[styles.day, selected && styles.dayOn, cell.ymd === today && !selected && styles.today]}>
                  <AppText style={{ color: selected ? colors.white : cell.inMonth ? colors.ink : colors.line, fontSize: 15 }}>
                    {Number(cell.ymd.slice(8))}
                  </AppText>
                </View>
                <View style={[styles.dot, hasLesson && styles.dotOn]} />
              </Pressable>
            );
          })}
        </View>
      ))}
      <AppText weight="bold">{formatDay(locale, hkInstant(activeDay, "12:00").toISOString())}</AppText>
      {dayLessons.length === 0 ? <AppText style={styles.quiet}>{t.noLessonsOnDay}</AppText> : null}
      {dayLessons.map((lesson) => {
        const student = data.students.find((item) => item.id === lesson.studentId);
        return (
          <Pressable key={lesson.id} accessibilityRole="button" onPress={() => router.push(`/lesson/${lesson.id}`)}>
            <View style={styles.lesson}>
              <AppText weight="bold">{formatTime(locale, lesson.start)}</AppText>
              {showName && student ? <AppText>{personName(locale, student)}</AppText> : null}
              <Pill label={statusLabel(t, lesson.status)} tone={statusTone(lesson.status)} />
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { gap: 8 },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  nav: { minWidth: 44, minHeight: 44, alignItems: "center", justifyContent: "center" },
  weekRow: { flexDirection: "row" },
  weekday: { width: "14.28%", textAlign: "center", color: colors.inkSoft, fontSize: 12 },
  cell: { width: "14.28%", alignItems: "center", paddingVertical: 2 },
  day: { width: 34, height: 34, borderRadius: 17, alignItems: "center", justifyContent: "center" },
  dayOn: { backgroundColor: colors.teal },
  today: { borderWidth: 1, borderColor: colors.teal },
  dot: { width: 5, height: 5, borderRadius: 3, marginTop: 2, backgroundColor: "transparent" },
  dotOn: { backgroundColor: colors.teal },
  lesson: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  quiet: { color: colors.inkSoft },
});
