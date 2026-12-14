import { useTranslation } from "react-i18next";
import SpacesList from "../../components/SpacesList.tsx";

export const AllSpaces = () => {
  const { t } = useTranslation();

  return (
    <SpacesList
      mode="all"
      title={t("dashboard.allSpaces")}
      subtitle={t("spaces.allSpaces.subtitle")}
    />
  );
};

export default AllSpaces;
