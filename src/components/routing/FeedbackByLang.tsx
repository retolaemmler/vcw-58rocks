import { useParams } from "@/lib/router-compat";
import Feedback from "@/pages/Feedback";
import FeedbackDe from "@/pages/FeedbackDe";
import MasterclassEveningFeedback from "@/pages/MasterclassEveningFeedback";
import MasterclassEveningFeedbackDe from "@/pages/MasterclassEveningFeedbackDe";

// Kept apart from LangRouting so the feedback forms load only on their own pages.
export const FeedbackByLang = () => {
  const { lang } = useParams<{ lang: string }>();
  return lang === "de" ? <FeedbackDe /> : <Feedback />;
};

export const EveningFeedbackByLang = () => {
  const { lang } = useParams<{ lang: string }>();
  return lang === "de" ? <MasterclassEveningFeedbackDe /> : <MasterclassEveningFeedback />;
};
