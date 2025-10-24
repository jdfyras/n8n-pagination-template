# Real-World Pagination Examples

This guide shows you exactly how to configure the workflow for popular APIs.

## 📋 Table of Contents

1. [HubSpot - Get All Contacts](#hubspot---get-all-contacts)
2. [Stripe - Get All Customers](#stripe---get-all-customers)
3. [GitHub - Get Repository Issues](#github---get-repository-issues)
4. [Notion - Get Database Entries](#notion---get-database-entries)
5. [Airtable - Get All Records](#airtable---get-all-records)
6. [Slack - Get Channel Messages](#slack---get-channel-messages)
7. [Shopify - Get All Products](#shopify---get-all-products)

---

## HubSpot - Get All Contacts

**Pagination Type**: Offset-based with `vidOffset`

### HTTP Request Node Configuration:
```
URL: https://api.hubapi.com/contacts/v1/lists/all/contacts/all
Method: GET
Authentication: API Key (in query params)

Query Parameters:
  - hapikey: YOUR_API_KEY
  - count: 100
  - vidOffset: {{ $json.vidOffset || 0 }}
```

### Process Response Code:
```javascript
const response = $input.item.json;
const contacts = response.contacts || [];
const allItems = $input.item.json.allItems || [];

const updatedItems = [...allItems, ...contacts];
const hasMore = response['has-more'] || false;
const nextOffset = response['vid-offset'] || 0;

return {
  vidOffset: nextOffset,
  hasMore: hasMore,
  allItems: updatedItems,
  totalCount: updatedItems.length
};
```

---

## Stripe - Get All Customers

**Pagination Type**: Cursor-based with `starting_after`

### HTTP Request Node Configuration:
```
URL: https://api.stripe.com/v1/customers
Method: GET
Authentication: Bearer Token

Headers:
  - Authorization: Bearer sk_test_YOUR_KEY

Query Parameters:
  - limit: 100
  - starting_after: {{ $json.lastCustomerId || '' }}
```

### Process Response Code:
```javascript
const response = $input.item.json;
const customers = response.data || [];
const allItems = $input.item.json.allItems || [];

const updatedItems = [...allItems, ...customers];
const hasMore = response.has_more || false;
const lastCustomerId = customers.length > 0 ? customers[customers.length - 1].id : null;

return {
  lastCustomerId: lastCustomerId,
  hasMore: hasMore,
  allItems: updatedItems,
  totalCount: updatedItems.length
};
```

---

## GitHub - Get Repository Issues

**Pagination Type**: Page number

### HTTP Request Node Configuration:
```
URL: https://api.github.com/repos/OWNER/REPO/issues
Method: GET
Authentication: Bearer Token

Headers:
  - Authorization: token YOUR_GITHUB_TOKEN
  - Accept: application/vnd.github.v3+json

Query Parameters:
  - state: all
  - per_page: 100
  - page: {{ $json.currentPage || 1 }}
```

### Process Response Code:
```javascript
const issues = $input.item.json.body || [];
const allItems = $input.item.json.allItems || [];
const currentPage = $input.item.json.currentPage || 1;
const perPage = 100;

const updatedItems = [...allItems, ...issues];
const hasMore = issues.length === perPage;

return {
  currentPage: currentPage + 1,
  hasMore: hasMore,
  allItems: updatedItems,
  totalCount: updatedItems.length
};
```

---

## Notion - Get Database Entries

**Pagination Type**: Cursor-based

### HTTP Request Node Configuration:
```
URL: https://api.notion.com/v1/databases/YOUR_DATABASE_ID/query
Method: POST
Authentication: Bearer Token

Headers:
  - Authorization: Bearer secret_YOUR_INTEGRATION_TOKEN
  - Notion-Version: 2022-06-28
  - Content-Type: application/json

Body (JSON):
{
  "page_size": 100,
  "start_cursor": "{{ $json.cursor || undefined }}"
}
```

### Process Response Code:
```javascript
const response = $input.item.json.body;
const pages = response.results || [];
const allItems = $input.item.json.allItems || [];

const updatedItems = [...allItems, ...pages];
const hasMore = response.has_more || false;
const nextCursor = response.next_cursor || null;

return {
  cursor: nextCursor,
  hasMore: hasMore,
  allItems: updatedItems,
  totalCount: updatedItems.length
};
```

---

## Airtable - Get All Records

**Pagination Type**: Offset-based with `offset` parameter

### HTTP Request Node Configuration:
```
URL: https://api.airtable.com/v0/YOUR_BASE_ID/YOUR_TABLE_NAME
Method: GET
Authentication: Bearer Token

Headers:
  - Authorization: Bearer YOUR_API_KEY

Query Parameters:
  - pageSize: 100
  - offset: {{ $json.offset || '' }}
```

### Process Response Code:
```javascript
const response = $input.item.json.body;
const records = response.records || [];
const allItems = $input.item.json.allItems || [];

const updatedItems = [...allItems, ...records];
const nextOffset = response.offset || null;
const hasMore = !!nextOffset;

return {
  offset: nextOffset,
  hasMore: hasMore,
  allItems: updatedItems,
  totalCount: updatedItems.length
};
```

---

## Slack - Get Channel Messages

**Pagination Type**: Cursor-based with `cursor`

### HTTP Request Node Configuration:
```
URL: https://slack.com/api/conversations.history
Method: GET
Authentication: Bearer Token

Headers:
  - Authorization: Bearer xoxb-YOUR-TOKEN

Query Parameters:
  - channel: C01234567
  - limit: 200
  - cursor: {{ $json.cursor || '' }}
```

### Process Response Code:
```javascript
const response = $input.item.json.body;
const messages = response.messages || [];
const allItems = $input.item.json.allItems || [];

const updatedItems = [...allItems, ...messages];
const hasMore = response.has_more || false;
const nextCursor = response.response_metadata?.next_cursor || null;

return {
  cursor: nextCursor,
  hasMore: hasMore && !!nextCursor,
  allItems: updatedItems,
  totalCount: updatedItems.length
};
```

---

## Shopify - Get All Products

**Pagination Type**: Page-based with Link header (advanced)

### HTTP Request Node Configuration:
```
URL: https://YOUR_STORE.myshopify.com/admin/api/2024-01/products.json
Method: GET
Authentication: Custom Auth

Headers:
  - X-Shopify-Access-Token: YOUR_ACCESS_TOKEN

Query Parameters:
  - limit: 250
  - page_info: {{ $json.pageInfo || '' }}
```

### Process Response Code:
```javascript
const response = $input.item.json;
const products = response.body.products || [];
const allItems = $input.item.json.allItems || [];

const updatedItems = [...allItems, ...products];

// Shopify uses Link header for pagination
const linkHeader = response.headers.link || '';
const hasNext = linkHeader.includes('rel="next"');

// Extract page_info from Link header
let nextPageInfo = null;
if (hasNext) {
  const match = linkHeader.match(/page_info=([^&>]+)/);
  nextPageInfo = match ? match[1] : null;
}

return {
  pageInfo: nextPageInfo,
  hasMore: hasNext,
  allItems: updatedItems,
  totalCount: updatedItems.length
};
```

---

## 💡 Tips for Each API

### HubSpot
- Max `count`: 100
- Rate limit: 100 requests per 10 seconds
- Use `vidOffset` for contact ID offset

### Stripe
- Max `limit`: 100
- Use `starting_after` with the last item's ID
- They also support `ending_before` for reverse pagination

### GitHub
- Max `per_page`: 100
- Rate limit: 5000 requests/hour (authenticated)
- Check `X-RateLimit-Remaining` header

### Notion
- Max `page_size`: 100
- Rate limit: 3 requests per second
- Cursor expires after some time

### Airtable
- Max `pageSize`: 100
- Rate limit: 5 requests/second
- `offset` is an opaque string

### Slack
- Max `limit`: 1000 (but 200 recommended)
- Rate limit: Tier-based, typically 1/minute
- Messages ordered by timestamp

### Shopify
- Max `limit`: 250
- Rate limit: 2 requests/second (varies by plan)
- Use `page_info` from Link header

---

## 🚨 Common Gotchas

1. **Empty Last Page**: Some APIs return empty array on last page, others don't call at all
2. **Rate Limits**: Always add a "Wait" node (250-500ms) between requests
3. **Timeouts**: Set workflow timeout higher for large datasets
4. **Cursor Expiration**: Some cursors expire - fetch all data in one run
5. **Full Response**: Enable "Full Response" in HTTP node to access headers

---

## 🎯 Quick Start Checklist

- [ ] Copy the appropriate example above
- [ ] Replace placeholder values (API keys, IDs, etc.)
- [ ] Test with a small `limit` first (e.g., 5 items)
- [ ] Watch the workflow execute multiple loops
- [ ] Verify you get all items
- [ ] Increase `limit` to production value
- [ ] Add error handling
- [ ] Add rate limiting delay
- [ ] Deploy!

---

**Need help?** Open an issue or check the [main README](README.md) for more details.
