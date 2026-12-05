exports.handler = async (event) => {
  if (event.httpMethod !== "GET") {
    return {
      statusCode: 405,
      body: JSON.stringify({ error: "Method not allowed" })
    };
  }

  const token = process.env.PRINTFUL_API_TOKEN;

  if (!token) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: "Printful API token is missing" })
    };
  }

  try {
    const response = await fetch(
      "https://api.printful.com/v2/catalog-products?limit=100andoffset=0&types=T-Shirt&techniques=dtg",
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json"
        }
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return {
        statusCode: response.status,
        body: JSON.stringify({
          error: "Unable to retrieve Printful catalog",
          details: data
        })
      };
    }

    const products = Array.isArray(data.data)
      ? data.data
      : [];

    return {
      statusCode: 200,
      body: JSON.stringify({
        success: true,
        total: products.length,
        products: products.map(product => ({
  id: product.id,
  type: product.type,
  type_name: product.type_name,
 
  title: product.title,
  brand: product.brand,
  model: product.model,
  image: product.image,
  variant_count: product.variant_count,
  is_discontinued: product.is_discontinued
}))
      })
    };
  } catch (error) {
    return {
      statusCode: 500,
      body: JSON.stringify({
        error: "Unable to reach Printful",
        details: error.message
      })
    };
  }
};
