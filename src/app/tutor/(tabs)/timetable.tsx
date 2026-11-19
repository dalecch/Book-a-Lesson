import { useStore } from "../../../data/store";
import { LessonCalendar } from "../../../features/month-calendar";
import { Screen } from "../../../features/shell";
import { useI18n } from "../../../i18n/use-i18n";

export default function TimetableScreen() {
  const { data } = useStore();
  const { t } = useI18n();
  return (
    <Screen title={t.tabSchedule}>
      <LessonCalendar lessons={data.lessons} showName />
    </Screen>
  );
}
