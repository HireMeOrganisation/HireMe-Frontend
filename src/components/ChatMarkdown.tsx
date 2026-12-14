import { Box, Divider, Typography } from "@mui/material";
import { alpha } from "@mui/material/styles";
import type { ReactNode } from "react";

interface ChatMarkdownProps {
  content: string;
}

const renderInline = (text: string, keyPrefix: string): ReactNode[] => {
  const nodes: ReactNode[] = [];
  // Matches inline `code`, **bold**, __bold__, or *italic*
  const tokenRegex =
    /(`[^`\n]+`|\*\*[^*\n]+?\*\*|__[^_\n]+?__|\*(?!\s)[^*\n]+?(?<!\s)\*)/g;

  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let partIdx = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }

    const token = match[0];
    const key = `${keyPrefix}-${partIdx++}`;

    if (token.startsWith("`") && token.endsWith("`")) {
      nodes.push(
        <Box
          key={key}
          component="code"
          sx={(theme) => ({
            px: 0.65,
            py: 0.15,
            mx: 0.15,
            borderRadius: 0.75,
            fontSize: "0.84em",
            fontFamily:
              'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace',
            bgcolor:
              theme.palette.mode === "dark"
                ? alpha(theme.palette.common.white, 0.1)
                : alpha(theme.palette.common.black, 0.07),
            border: "1px solid",
            borderColor:
              theme.palette.mode === "dark"
                ? alpha(theme.palette.common.white, 0.12)
                : alpha(theme.palette.common.black, 0.08),
          })}
        >
          {token.slice(1, -1)}
        </Box>,
      );
    } else if (
      (token.startsWith("**") && token.endsWith("**")) ||
      (token.startsWith("__") && token.endsWith("__"))
    ) {
      nodes.push(
        <Box
          key={key}
          component="strong"
          sx={{ fontWeight: 600, color: "text.primary" }}
        >
          {token.slice(2, -2)}
        </Box>,
      );
    } else if (token.startsWith("*") && token.endsWith("*")) {
      nodes.push(
        <Box key={key} component="em" sx={{ fontStyle: "italic" }}>
          {token.slice(1, -1)}
        </Box>,
      );
    } else {
      nodes.push(token);
    }

    lastIndex = match.index + token.length;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes;
};

export const ChatMarkdown = ({ content }: ChatMarkdownProps) => {
  const lines = content.replace(/\r\n/g, "\n").split("\n");
  const blocks: ReactNode[] = [];

  let i = 0;
  let blockKey = 0;

  while (i < lines.length) {
    const rawLine = lines[i];
    const trimmed = rawLine.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    // Fenced code block
    if (trimmed.startsWith("```")) {
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i++;
      }
      if (i < lines.length) i++; // consume closing ```

      blocks.push(
        <Box
          key={`b-${blockKey++}`}
          component="pre"
          sx={(theme) => ({
            m: 0,
            p: 1.5,
            borderRadius: 1.5,
            overflowX: "auto",
            fontSize: "0.82rem",
            lineHeight: 1.55,
            fontFamily:
              'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace',
            bgcolor:
              theme.palette.mode === "dark"
                ? alpha(theme.palette.common.black, 0.35)
                : alpha(theme.palette.common.black, 0.05),
            border: "1px solid",
            borderColor: "divider",
          })}
        >
          <code>{codeLines.join("\n")}</code>
        </Box>,
      );
      continue;
    }

    // Horizontal rule
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      blocks.push(<Divider key={`b-${blockKey++}`} sx={{ my: 0.75 }} />);
      i++;
      continue;
    }

    // Headings (# .. ####)
    const headingMatch = /^(#{1,4})\s+(.+)$/.exec(trimmed);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const text = headingMatch[2];
      const fontSize =
        level === 1
          ? "1.08rem"
          : level === 2
            ? "1.0rem"
            : level === 3
              ? "0.95rem"
              : "0.9rem";

      blocks.push(
        <Typography
          key={`b-${blockKey++}`}
          variant="subtitle2"
          sx={{
            fontSize,
            fontWeight: 700,
            lineHeight: 1.4,
            mt: blocks.length > 0 ? 0.75 : 0,
            color: "text.primary",
          }}
        >
          {renderInline(text, `h-${blockKey}`)}
        </Typography>,
      );
      i++;
      continue;
    }

    // Blockquote
    if (trimmed.startsWith("> ")) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith(">")) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ""));
        i++;
      }
      blocks.push(
        <Box
          key={`b-${blockKey++}`}
          sx={(theme) => ({
            pl: 1.5,
            py: 0.5,
            borderLeft: 3,
            borderColor: "secondary.main",
            bgcolor: alpha(theme.palette.secondary.main, 0.06),
            borderRadius: "0 6px 6px 0",
          })}
        >
          <Typography
            variant="body2"
            sx={{
              fontSize: "0.9rem",
              lineHeight: 1.6,
              color: "text.secondary",
            }}
          >
            {quoteLines.map((ql, idx) => (
              <span key={idx}>
                {renderInline(ql, `q-${blockKey}-${idx}`)}
                {idx < quoteLines.length - 1 && <br />}
              </span>
            ))}
          </Typography>
        </Box>,
      );
      continue;
    }

    // Unordered list
    if (/^[-*•]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*•]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*•]\s+/, ""));
        i++;
      }
      blocks.push(
        <Box
          key={`b-${blockKey++}`}
          component="ul"
          sx={{
            m: 0,
            pl: 2.5,
            display: "flex",
            flexDirection: "column",
            gap: 0.55,
            "& li": {
              fontSize: "0.92rem",
              lineHeight: 1.6,
              color: "text.primary",
            },
            "& li::marker": {
              color: "secondary.main",
            },
          }}
        >
          {items.map((item, idx) => (
            <li key={idx}>{renderInline(item, `ul-${blockKey}-${idx}`)}</li>
          ))}
        </Box>,
      );
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ""));
        i++;
      }
      blocks.push(
        <Box
          key={`b-${blockKey++}`}
          component="ol"
          sx={{
            m: 0,
            pl: 2.75,
            display: "flex",
            flexDirection: "column",
            gap: 0.55,
            "& li": {
              fontSize: "0.92rem",
              lineHeight: 1.6,
              color: "text.primary",
            },
            "& li::marker": {
              color: "secondary.main",
              fontWeight: 600,
            },
          }}
        >
          {items.map((item, idx) => (
            <li key={idx}>{renderInline(item, `ol-${blockKey}-${idx}`)}</li>
          ))}
        </Box>,
      );
      continue;
    }

    // Paragraph (collect consecutive plain lines)
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== "" &&
      !lines[i].trim().startsWith("```") &&
      !/^(#{1,4})\s+/.test(lines[i].trim()) &&
      !/^[-*•]\s+/.test(lines[i].trim()) &&
      !/^\d+\.\s+/.test(lines[i].trim()) &&
      !lines[i].trim().startsWith("> ") &&
      !/^(-{3,}|\*{3,}|_{3,})$/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i]);
      i++;
    }

    blocks.push(
      <Typography
        key={`b-${blockKey++}`}
        variant="body2"
        sx={{
          fontSize: "0.925rem",
          lineHeight: 1.65,
          color: "text.primary",
          wordBreak: "break-word",
        }}
      >
        {paraLines.map((pl, idx) => (
          <span key={idx}>
            {renderInline(pl, `p-${blockKey}-${idx}`)}
            {idx < paraLines.length - 1 && <br />}
          </span>
        ))}
      </Typography>,
    );
  }

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 1.1 }}>
      {blocks}
    </Box>
  );
};

export default ChatMarkdown;
