# Vector Search API

The Vector Search API provides semantic search capabilities for finding products based on meaning rather than exact keyword matching. This endpoint uses vector embeddings to find semantically similar products.

## Endpoints

### POST `/api/products/vector-search`

Performs a semantic search across the product catalog using vector embeddings.

#### Request Body

```json
{
  "query": "string",
  "limit": "number (optional, default: 10)",
  "category": "string (optional)"
}
```

#### Response

Returns an array of products ranked by semantic similarity:

```json
{
  "products": [
    {
      "id": "string",
      "name": "string",
      "description": "string",
      "price": number,
      "category": "string",
      "similarity": number
    }
  ],
  "totalResults": number
}
```

#### Example Request

```bash
curl -X POST /api/products/vector-search \
  -H "Content-Type: application/json" \
  -d '{
    "query": "wireless headphones with noise cancellation",
    "limit": 5
  }'
```

## Implementation Details

The vector search service leverages a pre-trained embedding model to convert both queries and product descriptions into high-dimensional vectors. Products are then ranked by cosine similarity to find the most semantically relevant results.