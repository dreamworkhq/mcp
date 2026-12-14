# Dreamwork plugin for Claude

Find jobs that fit your resume, prepare an application for a role you pick,
and see which employers need a reply. The Dreamwork plugin gives Claude
three skills and connects them to [Dreamwork](https://www.dreamworkhq.com).

## Get started

Open the [Dreamwork plugin](https://claude.ai/customize/plugins/id/e19f76f1-ad92-493d-b036-6827f261c21a%40anthropic-plugin-directory) in Claude
and select **Add**. Connect Dreamwork if prompted. The plugin runs no local
scripts. It includes the [Dreamwork connector](https://claude.ai/directory/dreamwork),
hosted at `https://mcp.dreamworkhq.com/mcp`. You only need to add one.

You can search public listings as a guest. Sign in to Dreamwork for
personalized matches, application materials and recruiter mail. Choose
which permissions to grant. Your plan determines how many applications
you can prepare and send.

## Try the skills

| Claude Code command | Example request |
| --- | --- |
| `/dreamwork:job-search` | “Find remote senior backend roles posted this week that pay over $180k. Rank them against my resume and flag any gaps.” |
| `/dreamwork:apply` | “Prepare a resume and cover letter for the second role. Show me what would go to the employer. Stop before sending.” |
| `/dreamwork:pipeline` | “Which applications changed this week? Check recruiter replies and tell me which ones need an answer.” |

Search and pipeline reviews are read-only. Preparing materials saves the
job and can use your daily allowance. To send an application, ask Claude
to apply to a specific role. Review the materials and confirm that role
before Claude submits it.

## Troubleshooting

If Claude can only search public listings, check that Dreamwork is connected
and that you signed in to the right account. If a permission is missing,
reconnect and review the requested permissions. If an application shows
as queued, check its status before trying again.

For help, email [Dreamwork support](mailto:support@dreamworkhq.com).

## What it sends, and what needs your say

Each tool call sends Dreamwork the arguments Claude passes: search filters,
text you ask it to save, or a resume file you ask it to upload. Results come
from Dreamwork's listing index and from your own account. The plugin talks to
`mcp.dreamworkhq.com` and no other service.

Nothing reaches an employer or a recruiter on a first call. Applying, answering
an employer's questions, replying to a recruiter, changing Autopilot and
starting checkout each return a summary of what would happen. They run only
after you agree and Claude sends the confirmation back.

## Links

- Tool reference: <https://www.dreamworkhq.com/agents/docs>
- Help: <https://www.dreamworkhq.com/help>
- Privacy: <https://www.dreamworkhq.com/privacy>
- Terms: <https://www.dreamworkhq.com/terms>
- Source: <https://github.com/dreamworkhq/mcp>
