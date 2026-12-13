import { Stack, Typography } from "@mui/material";

export const Hangfire = () => {
  return (
    <Stack spacing={1}>
      <Typography variant="h4" component="h1">
        Hangfire
      </Typography>
      <Typography variant="body1" color="text.secondary">
        Background job dashboard will appear here.
      </Typography>
    </Stack>
  );
};

export default Hangfire;
