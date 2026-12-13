import { Stack, Typography } from "@mui/material";

export const MySpaces = () => {
  return (
    <Stack spacing={1}>
      <Typography variant="h4" component="h1">
        Space List
      </Typography>
      <Typography variant="body1" color="text.secondary">
        Your spaces will appear here.
      </Typography>
    </Stack>
  );
};

export default MySpaces;
