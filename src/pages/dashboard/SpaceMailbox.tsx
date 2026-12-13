import { Stack, Typography } from "@mui/material";
import { useParams } from "react-router";

export const SpaceMailbox = () => {
  const { spaceId } = useParams();

  return (
    <Stack spacing={1}>
      <Typography variant="h4" component="h1">
        Space Mailbox
      </Typography>
      <Typography variant="body1" color="text.secondary">
        Mailbox for space: {spaceId}
      </Typography>
    </Stack>
  );
};

export default SpaceMailbox;
