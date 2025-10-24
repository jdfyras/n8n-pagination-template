#!/usr/bin/env node

/**
 * Test API Server for Pagination Practice
 * 
 * Run this to get a local API that returns paginated data.
 * Perfect for testing your n8n pagination workflows!
 * 
 * Usage: node test-api-server.js
 * Then use: http://localhost:3000/api/items?page=1&limit=10
 */

const http = require('http');
const url = require('url');

const PORT = 3000;
const TOTAL_ITEMS = 250;

// Generate fake data
const generateItems = (count) => {
  const items = [];
  for (let i = 1; i <= count; i++) {
    items.push({
      id: i,
      name: `Item ${i}`,
      description: `This is test item number ${i}`,
      price: Math.floor(Math.random() * 1000) + 10,
      category: ['Electronics', 'Books', 'Clothing', 'Food', 'Toys'][Math.floor(Math.random() * 5)],
      inStock: Math.random() > 0.3,
      createdAt: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString()
    });
  }
  return items;
};

const ALL_ITEMS = generateItems(TOTAL_ITEMS);

const server = http.createServer((req, res) => {
  const parsedUrl = url.parse(req.url, true);
  const pathname = parsedUrl.pathname;
  const query = parsedUrl.query;

  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Content-Type', 'application/json');

  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  // Health check endpoint
  if (pathname === '/health') {
    res.writeHead(200);
    res.end(JSON.stringify({ status: 'ok', totalItems: TOTAL_ITEMS }));
    return;
  }

  // Paginated items endpoint
  if (pathname === '/api/items') {
    // Support both page-based and offset-based pagination
    const page = parseInt(query.page) || 1;
    const limit = parseInt(query.limit) || 20;
    const offset = parseInt(query.offset) || (page - 1) * limit;

    const startIndex = offset;
    const endIndex = Math.min(offset + limit, TOTAL_ITEMS);
    const items = ALL_ITEMS.slice(startIndex, endIndex);

    const hasMore = endIndex < TOTAL_ITEMS;
    const totalPages = Math.ceil(TOTAL_ITEMS / limit);
    const currentPage = Math.floor(offset / limit) + 1;

    const response = {
      success: true,
      data: items,
      pagination: {
        total: TOTAL_ITEMS,
        count: items.length,
        per_page: limit,
        current_page: currentPage,
        total_pages: totalPages,
        has_more: hasMore,
        next_offset: hasMore ? endIndex : null,
        next_page: hasMore ? currentPage + 1 : null
      }
    };

    // Simulate API delay
    setTimeout(() => {
      res.writeHead(200);
      res.end(JSON.stringify(response, null, 2));
      console.log(`📄 Served page ${currentPage} (${items.length} items) - Offset: ${offset}`);
    }, 100);
    return;
  }

  // Cursor-based pagination endpoint
  if (pathname === '/api/items-cursor') {
    const limit = parseInt(query.limit) || 20;
    const cursor = query.cursor ? parseInt(Buffer.from(query.cursor, 'base64').toString()) : 0;

    const startIndex = cursor;
    const endIndex = Math.min(cursor + limit, TOTAL_ITEMS);
    const items = ALL_ITEMS.slice(startIndex, endIndex);

    const hasMore = endIndex < TOTAL_ITEMS;
    const nextCursor = hasMore ? Buffer.from(endIndex.toString()).toString('base64') : null;

    const response = {
      success: true,
      results: items,
      has_more: hasMore,
      next_cursor: nextCursor,
      total_count: TOTAL_ITEMS
    };

    setTimeout(() => {
      res.writeHead(200);
      res.end(JSON.stringify(response, null, 2));
      console.log(`🔗 Cursor pagination: ${items.length} items (cursor: ${cursor})`);
    }, 100);
    return;
  }

  // 404 for unknown routes
  res.writeHead(404);
  res.end(JSON.stringify({ error: 'Not found' }));
});

server.listen(PORT, () => {
  console.log('');
  console.log('🚀 Test API Server Running!');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log(`📍 URL: http://localhost:${PORT}`);
  console.log(`📊 Total Items: ${TOTAL_ITEMS}`);
  console.log('');
  console.log('📚 Available Endpoints:');
  console.log('  1. Page-based:   GET /api/items?page=1&limit=20');
  console.log('  2. Offset-based: GET /api/items?offset=0&limit=20');
  console.log('  3. Cursor-based: GET /api/items-cursor?limit=20&cursor=...');
  console.log('  4. Health check: GET /health');
  console.log('');
  console.log('💡 Try it:');
  console.log(`   curl "http://localhost:${PORT}/api/items?page=1&limit=10"`);
  console.log('');
  console.log('🛑 Press Ctrl+C to stop');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('');
});
