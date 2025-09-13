import fetch from "isomorphic-unfetch";

// Drupal base URL
const DRUPAL = process.env.DRUPAL_API_URL || "http://portfolio.local.com";

// OAuth 2.0 credentials (from your working curl)
const DRUPAL_CLIENT_ID = process.env.DRUPAL_CLIENT_ID || "my_clientid";
const DRUPAL_CLIENT_SECRET = process.env.DRUPAL_CLIENT_SECRET || "ueBpmomcnY49kmDYomnwX_mnoNyBCrkF8dW1Gwf_rQo";
const DRUPAL_SCOPE = process.env.DRUPAL_SCOPE || "default";

// In-memory token cache
let cachedToken: { token: string; expiresAt: number } | null = null;

/**
 * Fetches and caches a valid OAuth 2.0 token using client_credentials flow
 */
async function getAccessToken(): Promise<string> {
  const now = Date.now();

  if (cachedToken && cachedToken.expiresAt > now) {
    console.log("Cached Token:", cachedToken);
    return cachedToken.token;
  }
  else {
    console.log("No valid cached token, fetching new one...");
  }

  const tokenUrl = `${DRUPAL}/oauth/token`;
  const body = new URLSearchParams({
    grant_type: "client_credentials",
    client_id: DRUPAL_CLIENT_ID,
    client_secret: DRUPAL_CLIENT_SECRET,
    scope: DRUPAL_SCOPE,
  });

  const res = await fetch(tokenUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: body.toString(),
  });

  if (!res.ok) {
    const error = await res.text();
    throw new Error(`Failed to fetch OAuth token: ${res.status} - ${error}`);
  }

  const data = await res.json();

  cachedToken = {
    token: data.access_token,
    expiresAt: now + data.expires_in * 1000 - 5000, // 5s buffer
  };

  return data.access_token;
}

/**
 * Constructs the authorization headers with Bearer token
 */
async function getAuthHeaders() {
  const token = await getAccessToken();
  return {
    Authorization: `Bearer ${token}`,
    Accept: "application/json",
  };
}

/**
 * Resolve a Drupal path to content
 */
export async function resolvePath(path: string): Promise<any | null> {
  const Slug = path.replace(/^\//, "") || "home";
  //console.log('Slug::', Slug);
  const url = `${DRUPAL}/api/getContent/V1/node?_format=json&id=${encodeURIComponent(Slug)}`;

  const headers = await getAuthHeaders();
 // console.log('HeadersP::', headers);
 // console.log('urlP::', url);
  const res = await fetch(url, { headers });

  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Resolver fetch failed: ${res.status}`);

  return res.json();
}

/**
 * Fetches Drupal components from a path
 */
export async function resolveComponents(path: string) {
  const url = `${DRUPAL}${path}`;
  //console.log("APIg::", url);
  const headers = await getAuthHeaders();
//  console.log('HeadersC::', headers);
//  console.log('urlC::', url);
  const res = await fetch(url, { headers });

 // console.log("APIg::", url);

  if (res.status === 404) return null;

  const json = await res.json();
//  console.log("Data::", json);

  if (!res.ok) {
    console.error(`[drupal] fetch failed: ${url} -> ${res.status}`, json);
    throw new Error(`Resolver fetch failed: ${res.status}`);
  }

  return json;
}

/**
 * Fetches additional component props from Drupal
 */
export async function fetchComponentProps(propsApi?: string): Promise<any | null> {
  if (!propsApi) return null;

  let url = propsApi;

  try {
    const parsed = new URL(propsApi);
    url = parsed.href;
  } catch {
    url = `${DRUPAL}/${propsApi}`;
  }

  const headers = await getAuthHeaders();
  const res = await fetch(url, { headers });

  if (!res.ok) {
    console.warn(`[drupal] component fetch failed: ${url} -> ${res.status}`);
    return null;
  }

  return res.json();
}

/**
 * Submits ROI form data to Drupal Webform
 * 
 * @param webformId The webform machine name (e.g. "contact")
 * @param formData The form data (name, email_address, contact_number, etc.)
 */
export async function postRoiFormSubmission(formData: Record<string, any>) {
  const url = `${DRUPAL}/api/postContent/V1/webform?_format=json&name=webform_submission&id=dfgdfgdfgfd`;

  const headers = await getAuthHeaders();

  // const payload = {
  //   webform_id: webformId,
  //   op: "insertData",
  //   data: formData
  // };

  console.log("Submission payload:", formData.formFields);
  console.log("Submission headers:", formData?.queryParams?.id);

  //formData.formFields.webform_id = formData?.queryParams?.id || "contact";
  //formData.formFields.op = "insertData";

  const payload = {
    webform_id: formData?.queryParams?.id,
    op: "insertData",
    data: formData.formFields
  };


  const res = await fetch(url, {
    method: "POST",
    headers: {
      ...headers,
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  });

  //   const payload = {
  //   method: "POST",
  //   headers: {
  //     ...headers,
  //     "Content-Type": "application/json"
  //   },
  //   body: formData.formFields
  // };

  

  if (!res.ok) {
    const error = await res.text();
    console.error("Drupal Webform Submission Error:", error);
    throw new Error(`Webform submission failed: ${res.status}`);
  }

  // console.log("Submission Varifyq:", res.json());
  // console.log("Submission Varify:", res.status);
  //console.log("Submission Varify:", res.d);
  return res.json();
}
