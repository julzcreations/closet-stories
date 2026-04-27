# Closet Stories Agent Rules

## Project overview

Closet Stories is an existing app. Build only small, safe features on top of existing patterns.

## Allowed work

- UI features
- styling and layout improvements
- small bug fixes
- validation tweaks
- analytics hooks
- simple state updates
- tests
- maintenance fixes to non-release CI workflows (e.g. the Supabase keep-alive)

## Forbidden work

- auth/session logic
- payment/subscription logic
- deployment config (EAS build/submit, app.json release fields)
- release/signing CI workflows
- secrets
- app signing/release config
- destructive file moves unless required

## Branch rules

- Never commit directly to main
- One Trello card per branch
- Branch format: ai/<short-card-name>

## Definition of done

Before finishing:

- run lint if available
- run tests if available
- run build if available
- summarize what changed
- provide a QA checklist
- stop if requirements are unclear
