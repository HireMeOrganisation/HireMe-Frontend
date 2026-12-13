import { Stack, Typography } from "@mui/material";

export const ManageUsers = () => {
  return (
    <Stack spacing={1}>
      <Typography variant="h4" component="h1">
        Manage Users
      </Typography>
      <Typography variant="body1" color="text.secondary">
        User management will appear here.
      </Typography>
    </Stack>
  );
};

export default ManageUsers;
