export type UsedPhone = {
  id: string;
  code: string;
  model: string;
  line: number;
  color: string;
  storageGb: number | null;
  batteryHealth: number;
  priceUsd: number;
};

export function parseUsedPhone(product: {
  id: string;
  name: string;
  description: string;
  price_usd: number | null;
}): UsedPhone | null {
  const details = product.description.match(
    /Color: (.+?)\. Capacidad: (?:(\d+) GB|(Sin dato))\. Batería: (\d+)%\. Código: ([A-Z0-9-]+)\./,
  );
  const line = product.name.match(/iPhone\s+(\d+)/i);

  if (!details || !line || !product.price_usd || product.price_usd <= 0) {
    return null;
  }

  return {
    id: product.id,
    code: details[5],
    model: product.name,
    line: Number(line[1]),
    color: details[1],
    storageGb: details[2] ? Number(details[2]) : null,
    batteryHealth: Number(details[4]),
    priceUsd: Number(product.price_usd),
  };
}
