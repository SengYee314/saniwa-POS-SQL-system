import crypto from "node:crypto";

const ALGORITHM = "AWS4-HMAC-SHA256";

export const hashPayload = (payload = "") =>
  crypto.createHash("sha256").update(payload, "utf8").digest("hex");

const hmac = (key, value, encoding) =>
  crypto.createHmac("sha256", key).update(value, "utf8").digest(encoding);

const encodeRfc3986 = (value) =>
  encodeURIComponent(value).replace(/[!'()*]/g, (character) =>
    `%${character.charCodeAt(0).toString(16).toUpperCase()}`
  );

const amzDateFromDate = (date) =>
  date.toISOString().replace(/[:-]|\.\d{3}/g, "");

const dateStampFromAmzDate = (amzDate) => amzDate.slice(0, 8);

export const canonicalQueryString = (searchParams) =>
  [...searchParams.entries()]
    .sort(([leftKey, leftValue], [rightKey, rightValue]) =>
      leftKey === rightKey ? leftValue.localeCompare(rightValue) : leftKey.localeCompare(rightKey)
    )
    .map(([key, value]) => `${encodeRfc3986(key)}=${encodeRfc3986(value)}`)
    .join("&");

const canonicalUri = (pathname) =>
  pathname
    .split("/")
    .map((segment) => encodeRfc3986(decodeURIComponent(segment)))
    .join("/");

const getSigningKey = ({ secretKey, dateStamp, region, service }) => {
  const dateKey = hmac(`AWS4${secretKey}`, dateStamp);
  const regionKey = hmac(dateKey, region);
  const serviceKey = hmac(regionKey, service);
  return hmac(serviceKey, "aws4_request");
};

export const signSqlAccountRequest = ({
  method,
  url,
  headers = {},
  body = "",
  accessKey,
  secretKey,
  region,
  service,
  now = new Date()
}) => {
  if (!accessKey || !secretKey) {
    throw new Error("SQL Account access key and secret key are required for signed requests.");
  }

  const requestUrl = new URL(url);
  const amzDate = amzDateFromDate(now);
  const dateStamp = dateStampFromAmzDate(amzDate);
  const payload = typeof body === "string" ? body : JSON.stringify(body ?? "");
  const payloadHash = hashPayload(payload);

  const signingHeaders = {
    ...headers,
    host: requestUrl.host,
    "x-amz-content-sha256": payloadHash,
    "x-amz-date": amzDate
  };

  const normalizedHeaders = Object.fromEntries(
    Object.entries(signingHeaders).map(([key, value]) => [key.toLowerCase(), String(value).trim()])
  );

  const sortedHeaderKeys = Object.keys(normalizedHeaders).sort();
  const canonicalHeaders = sortedHeaderKeys
    .map((key) => `${key}:${normalizedHeaders[key].replace(/\s+/g, " ")}`)
    .join("\n");
  const signedHeaders = sortedHeaderKeys.join(";");

  const canonicalRequest = [
    method.toUpperCase(),
    canonicalUri(requestUrl.pathname || "/"),
    canonicalQueryString(requestUrl.searchParams),
    `${canonicalHeaders}\n`,
    signedHeaders,
    payloadHash
  ].join("\n");

  const credentialScope = `${dateStamp}/${region}/${service}/aws4_request`;
  const stringToSign = [
    ALGORITHM,
    amzDate,
    credentialScope,
    hashPayload(canonicalRequest)
  ].join("\n");

  const signingKey = getSigningKey({ secretKey, dateStamp, region, service });
  const signature = hmac(signingKey, stringToSign, "hex");

  return {
    ...headers,
    Host: requestUrl.host,
    "X-Amz-Content-Sha256": payloadHash,
    "X-Amz-Date": amzDate,
    Authorization: `${ALGORITHM} Credential=${accessKey}/${credentialScope}, SignedHeaders=${signedHeaders}, Signature=${signature}`
  };
};
