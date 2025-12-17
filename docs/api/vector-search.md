# Vector Search API

The Vector Search API provides semantic search capabilities for products using vector embeddings and similarity matching.

## Endpoints

### POST /api/products/vector-search

Performs semantic search on products using vector embeddings.

#### Request Body

```json
{
  "query": "string",
  "limit": "number (optional, default: 20)",
  "filters": {
    "category": "string (optional)",
    "price_range": {
      "min": "number (optional)",
      "max": "number (optional)"
    }
  }
}
```

#### Response

```json
{
  "products": [
    {
      "id": "string",
      "name": "string",
      "description": "string",
      "category": "string",
      "price": "number",
      "similarityScore": "number"
    }
  ],
  "total": "number",
  "took": "number (milliseconds)"
}
```

#### Example Request

```bash
curl -X POST http://localhost:3000/api/products/vector-search \
  -H "Content-Type: application/json" \
  -d '{
    "query": "comfortable running shoes for marathon training",
    "limit": 10,
    "filters": {
      "category": "Footwear",
      "price_range": {
        "min": 50,
        "max": 200
      }
    }
  }'
```

## Implementation Details

The vector search service uses:

- Product name and description embeddings
- FAISS (Facebook AI Similarity Search) for efficient similarity matching
- Precomputed vector indexes for fast retrieval
- Optional filtering after vector matching to ensure constraints are met

## Performance Considerations

- Vector search is optimized for sub-second response times
- Results are cached for repeated queries
- Embeddings are updated when product information changes

## Error Handling

- Returns 400 for invalid request parameters
- Returns 500 for internal processing errors
- Includes detailed error messages for debugging