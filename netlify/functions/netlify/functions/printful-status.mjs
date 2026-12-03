export default async () => {
  const configured = Boolean(process.env.PRINTFUL_TOKEN);

  return new Response(
    JSON.stringify({
      status: "Tee Culture connection is ready",
      printfulConfigured: configured
    }),
    {
      status: 200,
      headers: {
        "Content-Type": "application/json"
      }
    }
  );
};
