exports.handler = async (event) => {
  if (event.httpMethod !== "GET") {
    return {
      statusCode: 405,
      body: JSON.stringify({
        error: "Method not allowed"
      })
    };
  }

  const token = process.env.PRINTFUL_API_TOKEN;

  if (!token) {
    return {
      statusCode: 500,
      body: JSON.stringify({
        error: "Printful API key is missing"
      })
    };
  }

  try {
  const response = await fetch(
      "https://api.printful.com/store/products?limit=1",
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json"
        }
      }
    );

    if (!response.ok) {
      return {
        statusCode: 502,
        body: JSON.stringify({
          error: "Printful connection failed",
          status: response.status
        })
      };
    }

    const data = await response.json();

    return {
      statusCode: 200,
      body: JSON.stringify({
        success: true,
        message: "Printful connection successful",
        productsFound: Array.isArray(data.result)
          ? data.result.length
          : 0
      })
    };
  } catch (error) {
    return {
      statusCode: 500,
      body: JSON.stringify({
        error: "Unable to reach Printful"
      })
    };
  }
};
