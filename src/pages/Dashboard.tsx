import {
  Button,
  Grid,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Paper,
  Stack,
  type SxProps,
  Typography,
} from "@mui/material";
import * as React from "react";
import CenterGrid from "../components/CenterGrid";
import DashboardSidebar from "../components/DashboardSidebar.tsx";
import { Outlet } from "react-router";

const Text = ({ children }: { children: React.ReactNode }) => (
  <Typography variant="h5" component="h5">
    {children}
  </Typography>
);

const vh = 87;
const CommonSx: SxProps = {
  width: "100%",
  maxHeight: `${vh}vh`,
  height: `${vh}vh`,
  minHeight: `${vh}vh`,
  overflowY: "auto",
};

export const Dashboard = () => {
  return (
    <Grid container spacing={1}>
      <CenterGrid spacing={1} container>
        <Grid size={2}>
          <DashboardSidebar sx={CommonSx} />
        </Grid>
        <Grid size={10}>
          <Paper
            sx={{
              p: 2,
              ...CommonSx,
            }}
            elevation={3}
          >
            <Outlet />
          </Paper>
        </Grid>
      </CenterGrid>
    </Grid>
  );
};

export default Dashboard;
