import { Stack, Typography } from "@mui/material";

export const CreateSpace = () => {
  return (
    <Stack spacing={1}>
      <Typography variant="h4" component="h1">
        Create New Space
      </Typography>
      <Typography variant="body1" color="text.secondary">
        Create a new space here.
      </Typography>
    </Stack>
  );
};

export default CreateSpace;
