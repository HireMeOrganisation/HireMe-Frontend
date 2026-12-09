import { Grid, type SxProps } from "@mui/material";

export const CenterGrid = ({ children, sx, container }: { children?: React.ReactNode; sx?: SxProps; container?: boolean }) => {
  return (
    <Grid container={container} size={12} sx={{ display: "flex", justifyContent: "center", ...sx }}>
      {children}
    </Grid>
  );
};

export default CenterGrid;
