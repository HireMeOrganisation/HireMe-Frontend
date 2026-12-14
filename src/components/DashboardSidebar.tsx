import {
  Collapse,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Paper,
  Stack,
  type SxProps,
} from "@mui/material";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutlined";
import AdminPanelSettingsIcon from "@mui/icons-material/AdminPanelSettings";
import ExpandLess from "@mui/icons-material/ExpandLess";
import ExpandMore from "@mui/icons-material/ExpandMore";
import GroupIcon from "@mui/icons-material/Group";
import MailIcon from "@mui/icons-material/Mail";
import ScheduleIcon from "@mui/icons-material/Schedule";
import SecurityIcon from "@mui/icons-material/Security";
import SettingsIcon from "@mui/icons-material/Settings";
import SpaceDashboardIcon from "@mui/icons-material/SpaceDashboard";
import StorageIcon from "@mui/icons-material/Storage";
import ViewListIcon from "@mui/icons-material/ViewList";
import WorkspacesIcon from "@mui/icons-material/Workspaces";
import * as React from "react";
import { useEffect, useState } from "react";
import { matchPath, useLocation, useNavigate, useParams } from "react-router";
import { WorkHistory } from "@mui/icons-material";
import useUserStoreShallow from "../stores/userState.ts";
import useSpaceStoreShallow from "../stores/spaceState.ts";
import { useTranslation } from "react-i18next";

interface ItemProps {
  name: string;
  subtitle?: React.ReactNode;
  icon?: React.ReactNode;
  to?: string;
  selected?: boolean;
  show?: boolean;
  clickable?: boolean;
  disabled?: boolean;
  alwaysOpen?: boolean;
  defaultOpen?: boolean;
  onClick?: () => void;
  children?: React.ReactNode;
}

const Item = ({
  name,
  subtitle,
  icon,
  to,
  selected,
  show = true,
  clickable = true,
  disabled = false,
  alwaysOpen = false,
  defaultOpen = false,
  onClick,
  children,
}: ItemProps) => {
  const [open, setOpen] = useState(defaultOpen);
  const { pathname } = useLocation();
  const navigate = useNavigate();

  if (!show) return null;

  const isSelected =
    selected ??
    (to ? Boolean(matchPath({ path: to, end: true }, pathname)) : false);
  const hasChildren = React.Children.toArray(children).length > 0;
  const isOpen = alwaysOpen || open;
  const canToggle = hasChildren && clickable && !alwaysOpen && !disabled;

  const handleClick = () => {
    if (disabled) return;
    if (canToggle) {
      setOpen((prev) => !prev);
    }
    if (to) {
      navigate(to);
    }
    onClick?.();
  };

  const disabledSx = disabled
    ? {
        opacity: (theme: {
          palette: { action: { disabledOpacity: number } };
        }) => theme.palette.action.disabledOpacity,
        pointerEvents: "none",
        userSelect: "none",
      }
    : undefined;

  const content = (
    <>
      {icon && (
        <ListItemIcon sx={isSelected ? { color: "inherit" } : undefined}>
          {icon}
        </ListItemIcon>
      )}
      <ListItemText
        primary={name}
        secondary={subtitle}
        slotProps={{
          primary: {
            sx: isSelected ? { fontWeight: 600 } : undefined,
          },
          secondary: {
            variant: "caption",
            noWrap: true,
            sx: {
              display: "block",
              ...(isSelected ? { color: "inherit", opacity: 0.85 } : {}),
            },
          },
        }}
      />
      {canToggle && (isOpen ? <ExpandLess /> : <ExpandMore />)}
    </>
  );

  return (
    <Paper elevation={disabled ? 1 : 3} sx={{ overflow: "hidden" }}>
      {clickable ? (
        <ListItem disablePadding disableGutters>
          <ListItemButton
            selected={isSelected}
            aria-current={isSelected ? "page" : undefined}
            disabled={disabled}
            onClick={handleClick}
            sx={{
              "&.Mui-selected": {
                bgcolor: "primary.main",
                color: "primary.contrastText",
                "&:hover": {
                  bgcolor: "primary.dark",
                },
              },
            }}
          >
            {content}
          </ListItemButton>
        </ListItem>
      ) : (
        <ListItem aria-disabled={disabled || undefined} sx={disabledSx}>
          {content}
        </ListItem>
      )}

      {hasChildren && (
        <Collapse in={isOpen} timeout="auto" unmountOnExit>
          <Stack
            spacing={1}
            sx={{ pl: 2, pr: 1, pb: 1, pt: 0.5, ...disabledSx }}
          >
            {children}
          </Stack>
        </Collapse>
      )}
    </Paper>
  );
};

export const DashboardSidebar = ({ sx }: { sx?: SxProps }) => {
  const { t } = useTranslation();
  const { spaceId } = useParams();
  const hasSelectedSpace = Boolean(spaceId);
  const [isOp] = useUserStoreShallow((state) => [state.isOp]);
  const [currentSpace, fetchCurrentSpace, clearCurrentSpace] =
    useSpaceStoreShallow((state) => [
      state.currentSpace,
      state.fetchCurrentSpace,
      state.clearCurrentSpace,
    ]);

  useEffect(() => {
    if (!spaceId) {
      clearCurrentSpace();
      return;
    }
    if (currentSpace?.id !== spaceId) {
      void fetchCurrentSpace(spaceId);
    }
  }, [spaceId, currentSpace?.id, fetchCurrentSpace, clearCurrentSpace]);

  const currentSpaceSubtitle = hasSelectedSpace
    ? currentSpace?.id === spaceId
      ? (currentSpace?.name ?? spaceId)
      : t("dashboard.loadingSpace")
    : t("dashboard.noSpaceSelected");

  return (
    <Paper
      sx={{
        pt: 2,
        pb: 2,
        ...sx,
      }}
      elevation={3}
    >
      <Stack spacing={1}>
        <Item
          name={t("dashboard.currentSpace")}
          subtitle={currentSpaceSubtitle}
          icon={<SpaceDashboardIcon />}
          clickable={false}
          alwaysOpen={hasSelectedSpace}
          disabled={!hasSelectedSpace}
        >
          <Item
            name={t("dashboard.cvTracker")}
            icon={<WorkHistory />}
            to={spaceId ? `/dashboard/space/${spaceId}/cv-tracker` : undefined}
          />
          <Item
            name={t("dashboard.data")}
            icon={<StorageIcon />}
            to={spaceId ? `/dashboard/space/${spaceId}/data` : undefined}
          />
          <Item
            name={t("dashboard.mailbox")}
            icon={<MailIcon />}
            to={spaceId ? `/dashboard/space/${spaceId}/mailbox` : undefined}
          />
          <Item
            name={t("dashboard.access")}
            icon={<SecurityIcon />}
            to={spaceId ? `/dashboard/space/${spaceId}/access` : undefined}
          />
        </Item>

        <Item
          name={t("dashboard.spaces")}
          icon={<WorkspacesIcon />}
          clickable={false}
          alwaysOpen={true}
        >
          <Item
            name={t("dashboard.mySpaces")}
            icon={<ViewListIcon />}
            to="/dashboard/my-spaces"
          />
          <Item
            name={t("dashboard.createNewSpace")}
            icon={<AddCircleOutlineIcon />}
            to="/dashboard/spaces/new"
          />
        </Item>

        <Item
          name={t("dashboard.administration")}
          icon={<AdminPanelSettingsIcon />}
          clickable={false}
          alwaysOpen={true}
          show={isOp}
        >
          <Item
            name={t("dashboard.allSpaces")}
            icon={<ViewListIcon />}
            to="/dashboard/all-spaces"
          />
          <Item
            name={t("dashboard.manageUsers")}
            icon={<GroupIcon />}
            to="/dashboard/users"
          />
          <Item
            name={t("dashboard.hangfire")}
            icon={<ScheduleIcon />}
            to="/dashboard/hangfire"
          />
          <Item
            name={t("dashboard.appConfiguration")}
            icon={<SettingsIcon />}
            to="/dashboard/app-configuration"
          />
        </Item>
      </Stack>
    </Paper>
  );
};

export default DashboardSidebar;
