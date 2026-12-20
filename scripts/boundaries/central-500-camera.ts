export function central500Contacts(y: number) {
  const points = [
    [41.8, 48.25],
    [45.25, 53.25],
    [40.25, 50.25],
    [41.25, 54.75],
    [44.75, 46.75],
  ];
  if (y >= 947 && y <= 999)
    points.push([41.8, 48.3], [41.73, 44.81], [39.7, 47.2], [39.3, 44.55]);
  if (y >= 676 && y <= 681) points.push([34.61, 126.32]);
  return points;
}
