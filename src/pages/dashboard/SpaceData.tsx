import { Stack, Typography } from "@mui/material";
import { useParams } from "react-router";

export const SpaceData = () => {
  const { spaceId } = useParams();

  return (
    <Stack spacing={1}>
      <Typography variant="h4" component="h1">
        Space Data
      </Typography>
      <Typography variant="body1" color="text.secondary">
        Data for space: {spaceId}
      </Typography>
    </Stack>
  );
};

export default SpaceData;
