import {
  Box,
  Button,
  IconButton,
  Slider,
  Stack,
  Tooltip,
  Typography,
} from "@mui/material";
import RotateLeftIcon from "@mui/icons-material/RotateLeft";
import RotateRightIcon from "@mui/icons-material/RotateRight";
import ZoomInIcon from "@mui/icons-material/ZoomIn";
import ZoomOutIcon from "@mui/icons-material/ZoomOut";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import * as React from "react";
import AvatarEditor, { type AvatarEditorRef } from "react-avatar-editor";
import { useTranslation } from "react-i18next";

export interface AvatarCropperHandle {
  getCroppedBlob: () => Promise<Blob | null>;
}

interface AvatarCropperProps {
  image: File;
  size?: number;
}

const MIN_SCALE = 0.5;
const MAX_SCALE = 4;

export const AvatarCropper = React.forwardRef<
  AvatarCropperHandle,
  AvatarCropperProps
>(({ image, size = 200 }, ref) => {
  const { t } = useTranslation();
  const editorRef = React.useRef<AvatarEditorRef>(null);
  const [scale, setScale] = React.useState(1);
  const [rotate, setRotate] = React.useState(0);
  const wrapperRef = React.useRef<HTMLDivElement>(null);

  // Native listener so preventDefault works (React's onWheel is passive)
  React.useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      setScale((s) =>
        Math.min(
          MAX_SCALE,
          Math.max(MIN_SCALE, s * Math.exp(-e.deltaY * 0.001)),
        ),
      );
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  React.useImperativeHandle(ref, () => ({
    getCroppedBlob: () =>
      new Promise<Blob | null>((resolve) => {
        const canvas = editorRef.current?.getImageScaledToCanvas();
        if (!canvas) return resolve(null);
        canvas.toBlob((blob: Blob | null) => resolve(blob), "image/png");
      }),
  }));

  const reset = () => {
    setScale(1);
    setRotate(0);
  };

  // Keep rotation within the slider's [-180, 180] range
  const rotateBy = (deg: number) =>
    setRotate((r) => {
      const n = (((r + deg + 180) % 360) + 360) % 360;
      return n - 180;
    });

  return (
    <Stack spacing={1} sx={{ alignItems: "center" }}>
      <Box
        ref={wrapperRef}
        sx={{ borderRadius: 1, overflow: "hidden", lineHeight: 0 }}
      >
        <AvatarEditor
          ref={editorRef}
          showGrid={true}
          image={image}
          width={size}
          height={size}
          border={5}
          color={[255, 255, 255, 0.6]}
          scale={scale}
          rotate={rotate}
          enableWheelZoom={true}
          style={{ width: size + 20, height: size + 20, cursor: "grab" }}
        />
      </Box>
      <Typography variant="caption" color="text.secondary">
        {t("settings.avatar.dragHint")}
      </Typography>

      <Stack
        direction="row"
        spacing={1}
        sx={{ alignItems: "center", width: "100%" }}
      >
        <ZoomOutIcon fontSize="small" />
        <Slider
          size="small"
          aria-label={t("settings.avatar.zoom")}
          min={MIN_SCALE}
          max={MAX_SCALE}
          step={0.01}
          value={scale}
          onChange={(_, v) => setScale(v)}
        />
        <ZoomInIcon fontSize="small" />
      </Stack>

      <Stack
        direction="row"
        spacing={1}
        sx={{ alignItems: "center", width: "100%" }}
      >
        <Tooltip title={t("settings.avatar.rotateLeft")}>
          <IconButton size="small" onClick={() => rotateBy(-90)}>
            <RotateLeftIcon />
          </IconButton>
        </Tooltip>
        <Slider
          size="small"
          aria-label={t("settings.avatar.rotation")}
          min={-180}
          max={180}
          step={1}
          value={rotate}
          valueLabelDisplay="auto"
          valueLabelFormat={(v) => `${v}°`}
          onChange={(_, v) => setRotate(v)}
        />
        <Tooltip title={t("settings.avatar.rotateRight")}>
          <IconButton size="small" onClick={() => rotateBy(90)}>
            <RotateRightIcon />
          </IconButton>
        </Tooltip>
      </Stack>

      <Button size="small" startIcon={<RestartAltIcon />} onClick={reset}>
        {t("settings.avatar.reset")}
      </Button>
    </Stack>
  );
});

export default AvatarCropper;
