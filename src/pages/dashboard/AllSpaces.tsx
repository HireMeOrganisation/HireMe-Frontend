import { Stack, Typography } from "@mui/material";

export const AllSpaces = () => {
  return (
    <Stack spacing={1}>
      <Typography variant="h4" component="h1">
        All Spaces
      </Typography>
      <Typography variant="body1" color="text.secondary">
        Your spaces will appear here.
      </Typography>
    </Stack>
  );
};

export default AllSpaces;
