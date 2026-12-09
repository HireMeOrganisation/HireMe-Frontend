import { Button, Grid, Stack, Typography } from "@mui/material";
import * as React from "react";
import CenterGrid from "../components/CenterGrid";
import useUserStoreShallow from "../stores/userState.ts";

const Text = ({ children }: { children: React.ReactNode }) => (
  <Typography variant="h5" component="h5">
    {children}
  </Typography>
);

export const Home = () => {
  const [isLoggedIn] = useUserStoreShallow((state) => [state.isLoggedIn]);

  return (
    <Grid container spacing={1}>
      <CenterGrid>
        <Typography variant="h3" component="h3">
          Welcome to Hire Me!
        </Typography>
      </CenterGrid>
      <CenterGrid sx={{ textAlign: "center" }}>
        <Stack spacing={0}>
          <Text>
            Getting a job was supposed to be easy, at least that's what we were
            told, "in the future there'll be a massive shortage of developers",
            yet what do we see?
          </Text>
          <Text>
            Inhumane application processes, constant fighting against the
            filtering algorithms, and a lack of transparency in the hiring
            process.
          </Text>
          <Text>
            Hire Me! is here to fight fire with fire, if they can automate
            hiring us, we can automate getting through their algorithms.
          </Text>
        </Stack>
      </CenterGrid>
      <CenterGrid sx={{ mt: 2 }}>
        <Button variant="contained" color="primary" href={isLoggedIn ? "/dashboard" : "/login"}>
          Get Started
        </Button>
      </CenterGrid>
    </Grid>
  );
};

export default Home;
