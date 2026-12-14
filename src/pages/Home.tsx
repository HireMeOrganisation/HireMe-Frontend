import { Box, Button, Link, Stack, Typography } from "@mui/material";
import GitHubIcon from "@mui/icons-material/GitHub";
import { Link as RouterLink } from "react-router";
import cvPipelineImg from "../assets/showcase-cv-pipeline.jpg";
import cvTrackerImg from "../assets/showcase-cv-tracker.jpg";
import spacesMailboxImg from "../assets/showcase-spaces-mailbox.jpg";
import useUserStoreShallow from "../stores/userState.ts";

// In the order you use them: profile, then job, then CV.
const STEPS = [
  {
    title: "Set up your profile once",
    paragraphs: [
      "Import a CV you already have (PDF, TXT, Markdown, HTML or ZIP), then edit it by chatting with the AI. If a rewrite is worse, undo it.",
      "Each candidate gets their own Space with its own forwarding address. Forward employer emails there and they're linked to the matching application.",
    ],
    image: spacesMailboxImg,
    imageAlt: "A candidate Space with the AI profile editor and mailbox",
  },
  {
    title: "Paste in the job",
    paragraphs: [
      "Give it a link, a screenshot from your clipboard or a file. HireMe! reads the listing and fills in the application for you.",
      "Status, salary and recruiter contact stay together, from draft through applied and interviewing to offer.",
    ],
    image: cvTrackerImg,
    imageAlt: "The CV tracker and job listing importer",
  },
  {
    title: "Get a CV written for that employer",
    paragraphs: [
      "A larger model plans what to emphasise and how the page should look. A faster one builds it. You can also use only the fast one while you iterate.",
      "You get an A4 PDF that applicant tracking systems can read, based on your real experience. Every version is kept.",
    ],
    image: cvPipelineImg,
    imageAlt: "The two-model CV generation pipeline",
  },
];

const DETAILS = [
  {
    term: "Your choice of AI",
    text: "OpenAI-compatible APIs (OpenAI, OpenRouter, Ollama, LiteLLM), OpenCode Go in both OpenAI and Anthropic formats, or Antigravity's local agy CLI.",
  },
  {
    term: "Agentic tools",
    text: "OpenCode Go models can page through PDFs, search ZIPs, fetch job links and check their own JSON and CV HTML over several turns.",
  },
  {
    term: "Shared Spaces",
    text: "Owners and Mods can share a Space. Administration (all Spaces, users, Hangfire and app settings) is for Ops only.",
  },
  {
    term: "Background jobs",
    text: "Hangfire, backed by PostgreSQL, runs CV generation and inbox sync. Ops can inspect it in the built-in dashboard.",
  },
  {
    term: "Security",
    text: "API keys and mail credentials never leave the backend. Argon2 hashing, RSA-signed tokens, user bans and optional Turnstile.",
  },
  {
    term: "Settings in the browser",
    text: "Discover and test models, switch between them, set upload limits and turn profile chat on or off.",
  },
];

const MONO =
  'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace';
const CURRENT_YEAR = new Date().getFullYear();

const REPOS = [
  {
    owner: "SneakyAnimeow",
    name: "HireMe-Frontend",
    url: "https://github.com/SneakyAnimeow/HireMe-Frontend",
    text: "The web app you're looking at.",
    stack: "React 19 · TypeScript · Vite · Material UI 9 · Zustand · OpenAPI-TS",
  },
  {
    owner: "SneakyAnimeow",
    name: "HireMe-Backend",
    url: "https://github.com/SneakyAnimeow/HireMe-Backend",
    text: "The API and background workers.",
    stack: ".NET 10 · PostgreSQL · Hangfire · Playwright · MailKit",
  },
];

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
          Fight fire{" "}
          <Box component="span" sx={{ color: "secondary.main" }}>
            with fire.
          </Box>
        </Typography>

        <Box>
          <Typography sx={{ fontSize: "1.15rem", lineHeight: 1.6 }}>
            Employers use software to filter you out. HireMe! writes a CV for
            each job, keeps track of where you applied and collects the replies.
          </Typography>
          <Typography color="text.secondary" sx={{ mt: 1.5, lineHeight: 1.6 }}>
            It's open source, and you run it on your own server.
          </Typography>
          <Button
            component={RouterLink}
            to={isLoggedIn ? "/dashboard" : "/login"}
            variant="contained"
            size="large"
            disableElevation
            sx={{ mt: 3, px: 4, fontWeight: 700, textTransform: "none" }}
          >
            {isLoggedIn ? "Open dashboard" : "Get started"}
          </Button>
        </Box>
      </Box>

      {/* How it works */}
      {STEPS.map((step) => (
        <Box
          key={step.title}
          component="section"
          sx={{ ...section, ...columns }}
        >
          <Box>
            <Typography component="h2" sx={sectionTitle}>
              {step.title}
            </Typography>
            {step.paragraphs.map((paragraph) => (
              <Typography
                key={paragraph}
                color="text.secondary"
                sx={{ mt: 2, lineHeight: 1.7 }}
              >
                {paragraph}
              </Typography>
            ))}
          </Box>

          <Box
            component="img"
            src={step.image}
            alt={step.imageAlt}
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
          Running it yourself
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
            <Box key={detail.term}>
              <Typography component="dt" sx={{ fontWeight: 700 }}>
                {detail.term}
              </Typography>
              <Typography
                component="dd"
                variant="body2"
                color="text.secondary"
                sx={{ m: 0, mt: 0.75, lineHeight: 1.65 }}
              >
                {detail.text}
              </Typography>
            </Box>
          ))}
        </Box>
      </Box>

      {/* Source */}
      <Box component="section" sx={{ ...section, ...columns }}>
        <Box>
          <Typography component="h2" sx={sectionTitle}>
            Source code
          </Typography>
          <Typography color="text.secondary" sx={{ mt: 2, lineHeight: 1.7 }}>
            Both repositories are public on GitHub with setup guides, mail
            routing config and AI provider docs.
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
                  {repo.text}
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
                {repo.stack}
              </Typography>
            </Link>
          ))}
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
          © {CURRENT_YEAR} HireMe! = Open source, self-hosted, AI-assisted CV generation and application tracking.
        </Typography>
        <Link
          component="button"
          type="button"
          color="inherit"
          underline="hover"
          variant="body2"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        >
          Back to top ↑
        </Link>
      </Box>
    </Box>
  );
};

export default Home;
