export function europeContacts(v: number): number[][] {
  if (v < 62 || v > 105) return [];
  const points = [[42.78, 10.15]];
  if (v >= 64)
    points.push([40.581747, 8.151603], [39.936117, 8.400544], [41.94, 8.65]);
  if (v >= 70) points.push([37.75, 12.47]);
  if (v >= 83) points.push([39.317, 3.12], [39.879, 4.296]);
  return points;
}
