export function reviewedIslands<T extends { reviewed?: boolean }>(data: {
  coast: string;
  rules: T[];
}) {
  return { ...data, rules: data.rules.filter((r) => r.reviewed === true) };
}
