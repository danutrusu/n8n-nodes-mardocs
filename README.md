# n8n-nodes-mardocs

Generate PDFs from Markdown or HTML in n8n. Choose a theme, add your branding, and send the PDF to the next step as a download URL or binary attachment.

## Install

In self-hosted n8n: **Settings → Community nodes → Install**, enter `n8n-nodes-mardocs`. Follow [n8n's community node installation instructions](https://docs.n8n.io/integrations/community-nodes/installation/). This is a community package; n8n Cloud availability and built-in search require n8n verification, which is a separate review.

Create an API key at [mardocs.co/dashboard#keys](https://mardocs.co/dashboard#keys). Store it in a **mardocs API** credential. No card is required for Free (50 successful PDFs/month).

### Install from source before the npm release

Clone this repository, then run `npm ci`, `npm run build` and `npm pack`. Install the resulting `.tgz` in your self-hosted n8n community-node directory (usually `~/.n8n/nodes`), then restart n8n. The source checkout alone is not the compiled package.

## Generate PDF

1. Add **mardocs → Generate PDF** after the node producing your content.
2. Select Markdown or HTML and map **Content**, e.g. `{{ $json.report }}`.
3. Choose **Download URL** or **PDF File** and execute.

**Download URL** returns `url`, `expires_at`, `bytes`, `page_count`, `warnings` and optional layout metadata. Links expire in 24 hours. **PDF File** returns a binary property (`data` by default), ready for an email attachment or storage node.

All 8 themes, 6 font families, cover pages, table of contents with real page numbers, A4/Letter, landscape, language, logo/color/footer and page numbers are configurable under Options. Enable **Layout Metadata** with Download URL output to receive section page numbers and layout warnings.

Charts and Mermaid need no extra fields: include `chart` or `mermaid` fenced blocks in Markdown. Math and callouts are also supported. HTML is sanitized; scripts, iframes and external stylesheets are not executed. [Examples and API reference](https://mardocs.co/docs).

## Failures and credits

Each input item generates one document. Only successful renders use a credit. The node respects n8n's Continue On Fail setting and preserves item pairing. It does not retry automatically: a timed-out render may have completed. Respect API `Retry-After` on rate or capacity errors. Page/document/rate limits depend on your plan.

The node sends content only to `https://mardocs.co/api/v1/render` with your stored credential. It uses n8n's HTTP and binary-data helpers and has no runtime dependencies beyond n8n itself.

## Development

```sh
npm ci
npm test
npm pack --dry-run
```

Theme and font options are generated from the API's preset catalog. [mardocs](https://mardocs.co) · [Privacy](https://mardocs.co/privacy) · [Support](mailto:dan@xdrxlabs.com)
