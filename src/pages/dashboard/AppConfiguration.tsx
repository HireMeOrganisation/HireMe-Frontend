import { Stack, Typography } from "@mui/material";

export const AppConfiguration = () => {
  return (
    <Stack spacing={1}>
      <Typography variant="h4" component="h1">
        App Configuration
      </Typography>
      <Typography variant="body1" color="text.secondary">
        Application configuration settings will appear here.
      </Typography>
    </Stack>
  );
};

export default AppConfiguration;
