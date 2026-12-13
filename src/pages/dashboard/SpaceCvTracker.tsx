import { Stack, Typography } from "@mui/material";
import { useParams } from "react-router";

export const SpaceCvTracker = () => {
  const { spaceId } = useParams();

  return (
    <Stack spacing={1}>
      <Typography variant="h4" component="h1">
        Space CV Tracker
      </Typography>
      <Typography variant="body1" color="text.secondary">
        CV Tracker for space: {spaceId}
      </Typography>
    </Stack>
  );
};

export default SpaceCvTracker;
