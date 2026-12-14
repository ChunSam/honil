export function viewHref(path: string, params: URLSearchParams) {
  const view = new URLSearchParams();
  for (const key of ["year", "camera", "theory"]) {
    const value = params.get(key);
    if (value !== null) view.set(key, value);
  }
  return view.size ? path + "?" + view.toString() : path;
}
