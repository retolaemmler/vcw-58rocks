import { useTranslation } from "react-i18next";

const eveningKeys = [
  { time: "17:00", key: "welcome" },
  { time: "17:30", key: "session1" },
  { time: "20:00", key: "presentations" },
];

const fullDayMorningKeys = [
  { time: "09:00", key: "team.welcome" },
  { time: "10:00", key: "team.session1" },
  { time: "12:00", key: "team.lunch" },
];

const fullDayAfternoonKeys = [
  { time: "13:00", key: "team.nextLevel" },
  { time: "13:30", key: "team.session2" },
  { time: "15:30", key: "team.presentations" },
  { time: "16:15", key: "team.future" },
  { time: "16:30", key: "team.qa" },
];

interface AgendaItemProps {
  time: string;
  title: string;
  description: string;
  isLast?: boolean;
}

const AgendaItem = ({ time, title, description, isLast }: AgendaItemProps) => (
  <div className={`grid grid-cols-[4rem_minmax(0,1fr)] sm:grid-cols-[5rem_minmax(0,1fr)] gap-4 py-5 ${!isLast ? "border-b border-border/70" : ""}`}>
    <div className="font-display text-sm font-semibold text-primary tabular-nums pt-1">{time}</div>
    <div>
      <h3 className="font-display font-semibold text-base sm:text-lg mb-1">{title}</h3>
      <p className="text-sm text-muted-foreground leading-relaxed">{description}</p>
    </div>
  </div>
);

interface AgendaSectionProps {
  activeTab?: "you" | "company";
}

const AgendaSection = ({ activeTab = "you" }: AgendaSectionProps) => {
  const { t } = useTranslation();
  const isCompany = activeTab === "company";

  return (
    <section id="agenda" className="py-14 sm:py-16 px-4 sm:px-6 bg-background">
      <div className="max-w-5xl mx-auto">
        <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-center mb-8">
          {t("agenda.titlePre")}<span className="text-primary">{t("agenda.titleHighlight")}</span>{t("agenda.titlePost")}
        </h2>
        {isCompany ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12">
            <div>
              <h3 className="font-display font-bold text-xl mb-6 text-center md:text-left">
                {t("agenda.teamMorning")}
              </h3>
              <div>
                {fullDayMorningKeys.map((item, i) => (
                  <AgendaItem
                    key={item.time}
                    time={item.time}
                    title={t(`agenda.items.${item.key}.title`)}
                    description={t(`agenda.items.${item.key}.description`)}
                    isLast={i === fullDayMorningKeys.length - 1}
                  />
                ))}
              </div>
            </div>
            <div>
              <h3 className="font-display font-bold text-xl mb-6 text-center md:text-left">
                {t("agenda.teamAfternoon")}
              </h3>
              <div>
                {fullDayAfternoonKeys.map((item, i) => (
                  <AgendaItem
                    key={item.time}
                    time={item.time}
                    title={t(`agenda.items.${item.key}.title`)}
                    description={t(`agenda.items.${item.key}.description`)}
                    isLast={i === fullDayAfternoonKeys.length - 1}
                  />
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="max-w-2xl mx-auto border-t border-border/70">
            {t("agenda.morning") && (
              <h3 className="font-display font-bold text-xl mb-6 text-center">
                {t("agenda.morning")}
              </h3>
            )}
            <div>
              {eveningKeys.map((item, i) => (
                <AgendaItem
                  key={item.time}
                  time={item.time}
                  title={t(`agenda.items.${item.key}.title`)}
                  description={t(`agenda.items.${item.key}.description`)}
                  isLast={i === eveningKeys.length - 1}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default AgendaSection;
