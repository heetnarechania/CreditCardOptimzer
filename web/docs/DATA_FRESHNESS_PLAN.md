# Canadian Credit Card Data Freshness Plan

## Objective
Keep card information and benefits current with an API-first strategy and controlled scraping fallback.

## Source Strategy
- Tier 1: Official APIs and structured partner feeds
- Tier 2: trusted aggregators with explicit terms
- Tier 3 fallback: dedicated scraping service where legally allowed

## Architecture
1. Ingestion scheduler triggers source jobs.
2. API connectors fetch canonical datasets first.
3. Scraper service runs only for missing/unavailable fields.
4. Normalizer maps provider fields into CardProduct/RewardRule schema.
5. Validation engine applies business checks and confidence scoring.
6. Admin review queue approves high-impact changes before publish.
7. Publish step versions records and updates active catalog.

## Reliability Scoring
score = freshness(30) + parse_success(25) + availability(20) + source_trust(15) + validation_pass(10)

Routing:
- 80-100: auto publish candidate
- 60-79: manual review required
- below 60: hold and escalate

## Refresh Cadence
- hourly: offers and promotional changes
- daily: card terms and benefits updates
- weekly: low-volatility metadata
- immediate rerun on anomaly or failed validation

## Compliance Guardrails
- enforce robots and terms checks per source
- do not scrape authenticated or private content
- record legal review status and ownership per source
- maintain audit logs for every catalog publish

## Separate Scraping Service (when needed)
- isolated worker service with job queue
- per-domain rate limits and retries
- HTML snapshot storage for traceability
- parser versioning to handle site layout changes

## Admin Workflow
- change detection summary
- side-by-side diff from current published values
- approver notes and publish action
- rollback to prior version if errors are detected
