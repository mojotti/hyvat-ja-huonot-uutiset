# Hyvät ja Huonot Uutiset - AWS CDK Project

This project deploys an architecture that:

- Fetches (stubbed) Finnish news headlines & descriptions.
- Translates them into English using AWS Translate.
- Performs sentiment analysis using AWS Comprehend.
- Stores results in DynamoDB with TTL (24h).
- Exposes an HTTP API (API Gateway HTTP API) to retrieve stored items.
- Schedules a Lambda (EventBridge rule) every 15 minutes to ingest and process news.
- Hosts a React static frontend via S3 + CloudFront.

## Resources

- DynamoDB Table: `hyvat-ja-huonot-uutiset-news-table`
- News Processor Lambda: `hyvat-ja-huonot-uutiset-news-processor`
- API Lambda: `hyvat-ja-huonot-uutiset-api`
- HTTP API: `hyvat-ja-huonot-uutiset-http-api`
- S3 Bucket (frontend): `hyvat-ja-huonot-uutiset-frontend-bucket`

## Getting Started

Install dependencies:

```bash
npm install
```

Synthesize the CloudFormation template:

```bash
npm run synth
```

Deploy:

```bash
npm run deploy
```

Destroy (cleanup):

```bash
npm run destroy
```

## Frontend

To build the React app (after setting `VITE_API_URL` to the deployed API endpoint):

```bash
cd frontend
npm install
VITE_API_URL="https://your-api.execute-api.region.amazonaws.com" npm run build
```

Then sync `frontend/dist` contents to the created S3 bucket (or extend CDK to do this automatically).

## Environment Variables

- `TABLE_NAME` (auto-set by CDK in Lambdas)
- `VITE_API_URL` (build-time var for frontend)

## Notes

- The news source is stubbed; integrate a real API by replacing `fetchFinnishNews()` in `lambda/news-processor.ts`.
- Permissions for Translate & Comprehend are broad (`*`); scope down to specific ARNs if needed.
- TTL is set to 24 hours from processing time.
