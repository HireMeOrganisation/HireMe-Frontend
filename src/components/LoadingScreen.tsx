import { Backdrop, LinearProgress, Stack } from "@mui/material";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

function GradientLinearProgress({
  visible = true,
  decorative = false,
}: {
  visible?: boolean;
  decorative?: boolean;
}) {
  const { t } = useTranslation();
  return (
    <LinearProgress
      aria-label={decorative ? undefined : t("common.loading")}
      aria-hidden={decorative || undefined}
      sx={{
        bgcolor: "rgba(0, 0, 0, 0.1)",
        "& .MuiLinearProgress-bar": {
          background: "linear-gradient(90deg, #1E275C 0%, #9B842E 100%)",
          opacity: visible ? 1 : 0,
          transition: "opacity 0.4s ease",
        },
      }}
    />
  );
}

const randomBetween = (min: number, max: number) =>
  Math.floor(Math.random() * (max - min + 1) + min);

const toBitArray = (num: number, bits = 3) =>
  num.toString(2).padStart(bits, "0").split("").map(Number);

const newSeed = () => randomBetween(1, 7);

export const LoadingScreen = () => {
  const [rngTable, setRngTable] = useState(() => toBitArray(newSeed()));

  useEffect(() => {
    const interval = setInterval(() => {
      setRngTable(toBitArray(newSeed()));
    }, 1500);
    return () => clearInterval(interval);
  }, []);

  return (
    <Backdrop
      open
      sx={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        // color: (theme) => theme.palette.primary.main,
        // backgroundColor: (theme) => theme.palette.background.default,
        // opacity: 0.9,
        zIndex: (theme) => theme.zIndex.modal + 1,
      }}
    >
      <Stack sx={{ width: "80%" }} spacing={1}>
        <GradientLinearProgress visible={!!rngTable[0]} />
        <GradientLinearProgress visible={!!rngTable[1]} decorative />
        <GradientLinearProgress visible={!!rngTable[2]} decorative />
      </Stack>
    </Backdrop>
  );
};
