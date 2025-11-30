# Catalog Validation API

This document describes the API endpoints for validating catalog data before export.

## Endpoints

### `POST /api/validation/catalog`

Validates a catalog against predefined schema rules and business logic.

#### Request Body

```json
{
  "catalog": {
    "products": [
      {
        "id": "string",
        "name": "string",
        "price": number,
        "category": "string",
        "tags": ["string"],
        "inventory": number
      }
    ],
    "schemaVersion": "string"
  }
}
```

#### Response

**Success (200):**
```json
{
  "isValid": true,
  "errors": [],
  "warnings": []
}
```

**Validation Failed (400):**
```json
{
  "isValid": false,
  "errors": [
    {
      "field": "string",
      "message": "string",
      "productId": "string"
    }
  ],
  "warnings": [
    {
      "field": "string",
      "message": "string",
      "productId": "string"
    }
  ]
}
```

#### Validation Rules

- Product name must be between 1-255 characters
- Price must be positive
- Category must exist in system
- Required fields: id, name, price
- Inventory count must be non-negative

## Usage Examples

Validate entire catalog before export:

```javascript
const response = await fetch('/api/validation/catalog', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ catalog })
});

const result = await response.json();
if (result.isValid) {
  // Proceed with export
} else {
  // Handle validation errors
}
```
