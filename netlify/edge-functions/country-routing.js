export default async (request, context) => {
  const url = new URL(request.url);
  const countryCode = context.geo?.country?.code;
  const normalizedCountry = countryCode?.toUpperCase();

  const rootPath = url.pathname === "/" || url.pathname === "";
  if (rootPath) {
    const languageRoute =
      normalizedCountry === "IN"
        ? "/hi/"
        : normalizedCountry === "ES"
          ? "/es/"
          : normalizedCountry === "FR"
            ? "/fr/"
            : "/";

    if (languageRoute !== "/") {
      return Response.redirect(`${url.origin}${languageRoute}${url.search}`, 302);
    }
  }

  const response = await context.next();
  const contentType = response.headers.get("content-type") || "";
  if (!contentType.includes("text/html")) {
    return response;
  }

  const body = await response.text();
  const contactMarkup =
    normalizedCountry && normalizedCountry !== "IN"
      ? '<a href="tel:+918252594072" dir="ltr" aria-label="Phone +91 82525 94072">+91 82525 94072</a>'
      : "";

  const headers = new Headers(response.headers);
  return new Response(body.replaceAll("<!--GEO_CONTACT-->", contactMarkup), {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
};
