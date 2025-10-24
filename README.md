# n8n API Pagination Template

> Never miss data from paginated APIs again. A production-ready n8n workflow template for handling all types of API pagination.

## 🎯 Problem

Most APIs return data in pages. Without proper pagination handling, you'll:
- ❌ Miss 80%+ of your data (only getting page 1)
- ❌ Make bad decisions on incomplete datasets
- ❌ Have automations that fail silently
- ❌ Waste hours debugging "missing" records

## ✅ Solution

This template implements robust pagination logic that:
- ✅ Automatically fetches ALL pages until no data remains
- ✅ Handles 3 common pagination types (offset, page-based, cursor)
- ✅ Includes error handling and rate limiting
- ✅ Works with any REST API

## 🚀 Quick Start

### 1. Import the Workflow

1. Copy the contents of `n8n-pagination-workflow.json`
2. In n8n: **Workflows** → **Import from File** → Paste JSON
3. The workflow is ready to use!

### 2. Configure Your API

Update the **HTTP Request** node:
- **URL**: Your API endpoint
- **Authentication**: Add your API credentials
- **Pagination Type**: Choose from the examples below

### 3. Test & Deploy

- Click **Execute Workflow** 
- Watch it fetch all pages automatically
- Use the data in your automation

## 📚 Pagination Types Supported

### Type 1: Offset/Limit (Most Common)
```
Page 1: /api/items?offset=0&limit=100
Page 2: /api/items?offset=100&limit=100
Page 3: /api/items?offset=200&limit=100
```

**APIs using this**: Stripe, Slack, most REST APIs

### Type 2: Page Number
```
Page 1: /api/items?page=1&per_page=50
Page 2: /api/items?page=2&per_page=50
Page 3: /api/items?page=3&per_page=50
```

**APIs using this**: GitHub, GitLab, WordPress

### Type 3: Cursor-based
```
Page 1: /api/items?cursor=start
Page 2: /api/items?cursor=eyJpZCI6MTIzfQ==
Page 3: /api/items?cursor=eyJpZCI6NDU2fQ==
```

**APIs using this**: Twitter, Facebook, LinkedIn

## 🛠️ How It Works

```
┌─────────────────┐
│  Start Workflow │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Initialize      │  Set page=1, hasMore=true
│ Variables       │
└────────┬────────┘
         │
         ▼
    ┌────────┐
    │  Loop  │◄─────────────┐
    └───┬────┘              │
        │                   │
        ▼                   │
┌─────────────────┐         │
│  HTTP Request   │         │
│  Fetch Page     │         │
└────────┬────────┘         │
         │                  │
         ▼                  │
┌─────────────────┐         │
│ Check Response  │         │
│ Has More Data?  │         │
└────────┬────────┘         │
         │                  │
    ┌────┴────┐             │
    │         │             │
   Yes       No             │
    │         │             │
    │         ▼             │
    │   ┌─────────┐         │
    │   │  Done   │         │
    │   └─────────┘         │
    │                       │
    └─ Increment Page ──────┘
       Loop Back
```

## 📋 Real-World Examples

### Example 1: Fetch All HubSpot Contacts
```javascript
// In the HTTP Request node
URL: https://api.hubapi.com/contacts/v1/lists/all/contacts/all
Query Parameters:
  count: 100
  vidOffset: {{ $json.vidOffset || 0 }}
```

### Example 2: Get All Notion Database Entries
```javascript
// Cursor-based pagination
URL: https://api.notion.com/v1/databases/{{databaseId}}/query
Method: POST
Body: {
  "start_cursor": "{{ $json.next_cursor || undefined }}"
}
```

### Example 3: Retrieve All Airtable Records
```javascript
URL: https://api.airtable.com/v0/{{baseId}}/{{tableName}}
Query Parameters:
  pageSize: 100
  offset: {{ $json.offset || '' }}
```

## 🎓 Template Files

- **`n8n-pagination-workflow.json`** - Main workflow (import this!)
- **`pagination-offset-limit.json`** - Offset/limit pattern
- **`pagination-page-number.json`** - Page number pattern  
- **`pagination-cursor.json`** - Cursor-based pattern
- **`test-api-server.js`** - Local test API to practice with

## 🧪 Test It Locally

Want to practice before using with real APIs?

```bash
# Run the test API server
node test-api-server.js

# Server runs on http://localhost:3000
# Try: http://localhost:3000/api/items?page=1&limit=10
```

The test server returns 250 fake items across multiple pages - perfect for testing!

## ⚠️ Best Practices

1. **Rate Limiting**: Add a "Wait" node between requests (250-500ms)
2. **Error Handling**: Use "Error Trigger" node to catch failures
3. **Max Pages**: Set a safety limit (e.g., max 100 pages) to prevent infinite loops
4. **Logging**: Enable logging to debug pagination issues
5. **Batch Processing**: Process items in batches, not all at once

## 🤝 Common Issues & Solutions

**Issue**: Infinite loop, never stops fetching
- **Solution**: Check your "hasMore" logic - ensure it correctly detects the last page

**Issue**: Rate limited by API
- **Solution**: Add "Wait" node with 500ms delay between requests

**Issue**: Missing the last page
- **Solution**: Some APIs return empty array on last page, others return `hasMore: false` - check API docs

## 📊 Performance Tips

- **Parallel Processing**: For multiple endpoints, use "Split In Batches" node
- **Caching**: Store results in a database to avoid re-fetching
- **Incremental Sync**: Only fetch new/updated records using timestamp filters

## 💡 Use Cases

- 📊 **Data Migration**: Move all records from one platform to another
- 🔄 **Daily Sync**: Keep two systems in sync automatically  
- 📈 **Analytics**: Pull complete datasets for reporting
- 🧹 **Data Cleanup**: Audit and clean all records
- 📧 **Email Lists**: Export all contacts for campaigns

## 🌟 Pro Tips

1. **Test with small page sizes first** (limit=5) to see the loop in action
2. **Log the page number** to track progress in long-running workflows
3. **Store intermediate results** in case the workflow fails mid-pagination
4. **Use webhook triggers** for real-time pagination on incoming data

## 📖 Learn More

- [n8n Pagination Documentation](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.httpRequest/#pagination)
- [n8n Community Forum](https://community.n8n.io/)
- [API Pagination Best Practices](https://specs.openstack.org/openstack/api-wg/guidelines/pagination_filter_sort.html)

## 🤝 Contributing

Found a bug? Have a better pagination pattern? PRs welcome!

## 📝 License

MIT License - use this however you want!

## 👨‍💻 Author

Created by **Firas Jday** - Making automation accessible to everyone.

### 🔗 Connect With Me

- 🌐 **Portfolio**: [jdayfiras.com](https://jdayfiras.com)
- 💼 **LinkedIn**: [linkedin.com/in/jdfyras](https://www.linkedin.com/in/jdfyras/)
- 💻 **Upwork**: [Hire me on Upwork](https://www.upwork.com/freelancers/~01fcbb43333760e680)
- 📧 **Email**: [jdfyras@gmail.com](mailto:jdfyras@gmail.com)
- 📅 **Book a Call**: [Schedule with me](https://calendar.app.google/BU61vnkefESHyMMx8)
- 💬 **WhatsApp**: [+216 29 449 117](https://wa.me/21629449117)

Need help with automation, n8n workflows, or API integrations? Let's connect!

---

**⭐ Star this repo if it saved you hours of debugging!**
