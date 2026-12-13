import { Stack, Typography } from "@mui/material";
import { useParams } from "react-router";

export const SpaceAccess = () => {
  const { spaceId } = useParams();

  return (
    <Stack spacing={1}>
      <Typography variant="h4" component="h1">
        Space Access
      </Typography>
      <Typography variant="body1" color="text.secondary">
        Access settings for space: {spaceId}
      </Typography>
    </Stack>
  );
};

export default SpaceAccess;
