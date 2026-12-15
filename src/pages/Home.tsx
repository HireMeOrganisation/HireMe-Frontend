import { Box, Button, Link, Stack, Typography } from "@mui/material";
import GitHubIcon from "@mui/icons-material/GitHub";
import { Link as RouterLink } from "react-router";
import cvPipelineImg from "../assets/showcase-cv-pipeline.jpg";
import cvTrackerImg from "../assets/showcase-cv-tracker.jpg";
import spacesMailboxImg from "../assets/showcase-spaces-mailbox.jpg";
import useUserStoreShallow from "../stores/userState.ts";
import { Trans, useTranslation } from "react-i18next";

// In the order you use them: profile, then job, then CV.
const STEPS = [
  {
    titleKey: "home.steps.profile.title",
    paragraphKeys: [
      "home.steps.profile.paragraph1",
      "home.steps.profile.paragraph2",
    ],
    image: spacesMailboxImg,
    imageAltKey: "home.steps.profile.imageAlt",
  },
  {
    titleKey: "home.steps.job.title",
    paragraphKeys: ["home.steps.job.paragraph1", "home.steps.job.paragraph2"],
    image: cvTrackerImg,
    imageAltKey: "home.steps.job.imageAlt",
  },
  {
    titleKey: "home.steps.cv.title",
    paragraphKeys: ["home.steps.cv.paragraph1", "home.steps.cv.paragraph2"],
    image: cvPipelineImg,
    imageAltKey: "home.steps.cv.imageAlt",
  },
] as const;

const DETAILS = [
  {
    termKey: "home.details.ai.term",
    textKey: "home.details.ai.text",
  },
  {
    termKey: "home.details.agentic.term",
    textKey: "home.details.agentic.text",
  },
  {
    termKey: "home.details.sharedSpaces.term",
    textKey: "home.details.sharedSpaces.text",
  },
  {
    termKey: "home.details.backgroundJobs.term",
    textKey: "home.details.backgroundJobs.text",
  },
  {
    termKey: "home.details.security.term",
    textKey: "home.details.security.text",
  },
  {
    termKey: "home.details.browserSettings.term",
    textKey: "home.details.browserSettings.text",
  },
] as const;

const MONO =
  'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace';
const CURRENT_YEAR = new Date().getFullYear();

const ORG_NAME = "HireMeOrganisation";
const ORG_URL = `https://github.com/${ORG_NAME}`;
const AGPL_URL = "https://www.gnu.org/licenses/agpl-3.0.html";
const LICENSE_URL = `${ORG_URL}/HireMe-Frontend/blob/master/LICENSE`;

const REPOS = [
  {
    owner: ORG_NAME,
    name: "HireMe-Frontend",
    url: `${ORG_URL}/HireMe-Frontend`,
    textKey: "home.source.frontend.text",
    stackKey: "home.source.frontend.stack",
  },
  {
    owner: ORG_NAME,
    name: "HireMe-Backend",
    url: `${ORG_URL}/HireMe-Backend`,
    textKey: "home.source.backend.text",
    stackKey: "home.source.backend.stack",
  },
] as const;

// Shared two-column layout, so every section lines up on the same edges.
const columns = {
  display: "grid",
  gridTemplateColumns: {
    xs: "minmax(0, 1fr)",
    md: "minmax(0, 4fr) minmax(0, 8fr)",
  },
  columnGap: 7,
  rowGap: 3,
};

const section = {
  borderTop: 1,
  borderColor: "divider",
  py: { xs: 5, md: 8 },
};

const sectionTitle = {
  fontSize: { xs: "1.6rem", md: "1.9rem" },
  fontWeight: 700,
  lineHeight: 1.15,
  letterSpacing: "-0.02em",
  textWrap: "balance",
};

export const Home = () => {
  const [isLoggedIn] = useUserStoreShallow((state) => [state.isLoggedIn]);
  const { t } = useTranslation();

  return (
    <Box sx={{ maxWidth: 1200, mx: "auto", pb: 4 }}>
      {/* Hero */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "minmax(0, 1fr)",
            md: "minmax(0, 7fr) minmax(0, 5fr)",
          },
          columnGap: 7,
          rowGap: 3,
          alignItems: "end",
          pt: { xs: 4, md: 9 },
          pb: { xs: 5, md: 8 },
        }}
      >
        <Typography
          component="h1"
          sx={{
            fontSize: "clamp(3rem, 8.5vw, 6rem)",
            fontWeight: 800,
            lineHeight: 0.98,
            letterSpacing: "-0.045em",
            textWrap: "balance",
          }}
        >
          {t("home.hero.titleLine1")}{" "}
          <Box component="span" sx={{ color: "secondary.main" }}>
            {t("home.hero.titleAccent")}
          </Box>
        </Typography>

        <Box>
          <Typography sx={{ fontSize: "1.15rem", lineHeight: 1.6 }}>
            {t("home.hero.subtitle")}
          </Typography>
          <Typography color="text.secondary" sx={{ mt: 1.5, lineHeight: 1.6 }}>
            {t("home.hero.selfHosted")}
          </Typography>
          <Button
            component={RouterLink}
            to={isLoggedIn ? "/dashboard" : "/login"}
            variant="contained"
            size="large"
            disableElevation
            sx={{ mt: 3, px: 4, fontWeight: 700, textTransform: "none" }}
          >
            {isLoggedIn
              ? t("home.hero.openDashboard")
              : t("home.hero.getStarted")}
          </Button>
        </Box>
      </Box>

      {/* How it works */}
      {STEPS.map((step) => (
        <Box
          key={step.titleKey}
          component="section"
          sx={{ ...section, ...columns }}
        >
          <Box>
            <Typography component="h2" sx={sectionTitle}>
              {t(step.titleKey)}
            </Typography>
            {step.paragraphKeys.map((paragraphKey) => (
              <Typography
                key={paragraphKey}
                color="text.secondary"
                sx={{ mt: 2, lineHeight: 1.7 }}
              >
                {t(paragraphKey)}
              </Typography>
            ))}
          </Box>

          <Box
            component="img"
            src={step.image}
            alt={t(step.imageAltKey)}
            loading="lazy"
            sx={{
              width: "100%",
              display: "block",
              aspectRatio: "16 / 9",
              objectFit: "cover",
              border: 1,
              borderColor: "divider",
              borderRadius: "6px",
              bgcolor: "#0E1120",
            }}
          />
        </Box>
      ))}

      {/* Details */}
      <Box component="section" sx={{ ...section, ...columns }}>
        <Typography component="h2" sx={sectionTitle}>
          {t("home.details.title")}
        </Typography>
        <Box
          component="dl"
          sx={{
            m: 0,
            display: "grid",
            gridTemplateColumns: {
              xs: "minmax(0, 1fr)",
              sm: "repeat(2, minmax(0, 1fr))",
            },
            columnGap: 5,
            rowGap: 4,
          }}
        >
          {DETAILS.map((detail) => (
            <Box key={detail.termKey}>
              <Typography component="dt" sx={{ fontWeight: 700 }}>
                {t(detail.termKey)}
              </Typography>
              <Typography
                component="dd"
                variant="body2"
                color="text.secondary"
                sx={{ m: 0, mt: 0.75, lineHeight: 1.65 }}
              >
                {t(detail.textKey)}
              </Typography>
            </Box>
          ))}
        </Box>
      </Box>

      {/* Source */}
      <Box component="section" sx={{ ...section, ...columns }}>
        <Box>
          <Typography component="h2" sx={sectionTitle}>
            {t("home.source.title")}
          </Typography>
          <Typography color="text.secondary" sx={{ mt: 2, lineHeight: 1.7 }}>
            <Trans
              i18nKey="home.source.description"
              components={{
                orgLink: (
                  <Link
                    href={ORG_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    color="text.primary"
                    underline="hover"
                    sx={{ fontWeight: 600 }}
                  />
                ),
              }}
            />
          </Typography>
        </Box>

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "minmax(0, 1fr)",
              sm: "repeat(2, minmax(0, 1fr))",
            },
            gap: 2.5,
          }}
        >
          {REPOS.map((repo) => (
            <Link
              key={repo.name}
              href={repo.url}
              target="_blank"
              rel="noopener noreferrer"
              underline="none"
              color="inherit"
              sx={{
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                gap: 2.5,
                p: 2.5,
                border: 1,
                borderColor: "divider",
                borderRadius: "6px",
                bgcolor: "background.paper",
                transition: "border-color 0.15s ease",
                "&:hover": {
                  borderColor: "secondary.main",
                },
              }}
            >
              <Box>
                <Stack
                  direction="row"
                  spacing={1}
                  sx={{
                    alignItems: "center",
                    justifyContent: "space-between",
                    color: "text.secondary",
                    mb: 1.25,
                  }}
                >
                  <Stack
                    direction="row"
                    spacing={0.75}
                    sx={{ alignItems: "center" }}
                  >
                    <GitHubIcon sx={{ fontSize: 17 }} />
                    <Typography sx={{ fontFamily: MONO, fontSize: "0.78rem" }}>
                      {repo.owner}
                    </Typography>
                  </Stack>
                  <Typography sx={{ fontSize: "0.95rem" }}>↗</Typography>
                </Stack>

                <Typography sx={{ fontSize: "1.2rem", fontWeight: 700 }}>
                  {repo.name}
                </Typography>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ mt: 0.75, lineHeight: 1.6 }}
                >
                  {t(repo.textKey)}
                </Typography>
              </Box>

              <Typography
                sx={{
                  pt: 1.5,
                  borderTop: 1,
                  borderColor: "divider",
                  fontFamily: MONO,
                  fontSize: "0.75rem",
                  lineHeight: 1.55,
                  color: "text.secondary",
                }}
              >
                {t(repo.stackKey)}
              </Typography>
            </Link>
          ))}
        </Box>
      </Box>

      {/* License */}
      <Box component="section" sx={{ ...section, ...columns }}>
        <Box>
          <Typography component="h2" sx={sectionTitle}>
            {t("home.license.title")}
          </Typography>
          <Typography color="text.secondary" sx={{ mt: 2, lineHeight: 1.7 }}>
            {t("home.license.description")}
          </Typography>
        </Box>

        <Box
          sx={{
            p: 2.5,
            border: 1,
            borderColor: "divider",
            borderRadius: "6px",
            bgcolor: "background.paper",
          }}
        >
          <Typography sx={{ fontSize: "1.05rem", fontWeight: 700 }}>
            {t("home.license.name")}
          </Typography>
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ mt: 1, lineHeight: 1.65 }}
          >
            {t("home.license.summary")}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>
            {t("home.license.copyright", { year: CURRENT_YEAR })}
          </Typography>
          <Stack
            direction="row"
            spacing={2.5}
            sx={{ mt: 2, flexWrap: "wrap", rowGap: 1 }}
          >
            <Link
              href={AGPL_URL}
              target="_blank"
              rel="noopener noreferrer"
              underline="hover"
              sx={{ fontWeight: 600 }}
            >
              {t("home.license.read")} ↗
            </Link>
            <Link
              href={LICENSE_URL}
              target="_blank"
              rel="noopener noreferrer"
              underline="hover"
              sx={{ fontWeight: 600 }}
            >
              {t("home.license.viewFile")} ↗
            </Link>
          </Stack>
        </Box>
      </Box>

      {/* Footer */}
      <Box
        component="footer"
        sx={{
          borderTop: 1,
          borderColor: "divider",
          pt: 3,
          px: 1,
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 2,
          color: "text.secondary",
        }}
      >
        <Typography variant="body2">
          {t("home.footer", { year: CURRENT_YEAR })}
        </Typography>
        <Link
          component="button"
          type="button"
          color="inherit"
          underline="hover"
          variant="body2"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        >
          {t("home.backToTop")}
        </Link>
      </Box>
    </Box>
  );
};

export default Home;
