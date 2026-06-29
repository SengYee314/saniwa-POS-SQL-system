import assert from "node:assert/strict";
import test from "node:test";
import { canonicalQueryString, hashPayload, signSqlAccountRequest } from "../lib/sigv4.js";

test("hashes empty payload with SHA-256", () => {
  assert.equal(
    hashPayload(""),
    "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
  );
});

test("sorts and encodes canonical query strings", () => {
  const params = new URLSearchParams();
  params.set("ItemCode", "TAP 88");
  params.set("CompanyCode", "SANIWA");

  assert.equal(canonicalQueryString(params), "CompanyCode=SANIWA&ItemCode=TAP%2088");
});

test("creates AWS SigV4 authorization headers", () => {
  const headers = signSqlAccountRequest({
    method: "GET",
    url: "https://api.example.com/api/StockItem?ItemCode=TAP-88",
    accessKey: "AKIDEXAMPLE",
    secretKey: "wJalrXUtnFEMI/K7MDENG+bPxRfiCYEXAMPLEKEY",
    region: "ap-southeast-1",
    service: "execute-api",
    now: new Date("2026-06-29T01:02:03.000Z")
  });

  assert.equal(headers.Host, "api.example.com");
  assert.equal(headers["X-Amz-Date"], "20260629T010203Z");
  assert.match(headers.Authorization, /^AWS4-HMAC-SHA256 Credential=AKIDEXAMPLE\/20260629\/ap-southeast-1\/execute-api\/aws4_request/);
  assert.match(headers.Authorization, /SignedHeaders=host;x-amz-content-sha256;x-amz-date/);
  assert.match(headers.Authorization, /Signature=[a-f0-9]{64}$/);
});
