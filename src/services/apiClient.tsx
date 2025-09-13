// services/apiClient.tsx
export async function apiClient<T = any>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const {
    method = 'GET',
    headers = {},
    body,
    ...rest
  } = options;

// console.log("Submission endpoint:", endpoint);
// console.log("Submission options:", options);
// console.log("Submission body:", body);

  const res = await fetch('/' + endpoint, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...headers,
    },
    body: method !== 'GET' ? body : undefined,
    ...rest,
  });

  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(`API error ${res.status}: ${errorText}`);
  }

  return res.json();
}

