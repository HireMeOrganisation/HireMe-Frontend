import { useTranslation } from "react-i18next";
import SpacesList from "../../components/SpacesList.tsx";

export const MySpaces = () => {
  const { t } = useTranslation();

  return (
    <SpacesList
      mode="my"
      title={t("dashboard.mySpaces")}
      subtitle={t("spaces.mySpaces.subtitle")}
    />
  );
};

export default MySpaces;
