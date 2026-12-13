import { Grid, type SxProps } from "@mui/material";

export const CenterGrid = ({ children, sx, container, spacing }: { children?: React.ReactNode; sx?: SxProps; container?: boolean; spacing?: number }) => {
  return (
    <Grid container={container} spacing={spacing} size={12} sx={{ display: "flex", justifyContent: "center", ...sx }}>
      {children}
    </Grid>
  );
};

export default CenterGrid;
