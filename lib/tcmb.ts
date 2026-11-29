import "server-only";

const dailyRatesUrl = "https://www.tcmb.gov.tr/kurlar/today.xml";

async function fetchDailyRates() {
  const response = await fetch(dailyRatesUrl, {
    next: { revalidate: 300 },
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new Error(`TCMB rate request returned HTTP ${response.status}`);
  return response.text();
}

export async function getTcmbEuroRate() {
  const xml = await fetchDailyRates().catch(() => fetchDailyRates());
  const date = xml.match(/<Tarih_Date\b[^>]*\bTarih="(\d{2})\.(\d{2})\.(\d{4})"/);
  const euro = xml.match(
    /<Currency\b[^>]*\b(?:CurrencyCode|Kod)="EUR"[^>]*>([\s\S]*?)<\/Currency>/,
  )?.[1];
  const unit = euro?.match(/<Unit>\s*(\d+)\s*<\/Unit>/)?.[1];
  const rate = euro?.match(/<ForexSelling>\s*([\d.]+)\s*<\/ForexSelling>/)?.[1];
  if (!date || unit !== "1" || !rate ||
      !/^\d{1,6}(\.\d{1,8})?$/.test(rate) || Number(rate) <= 0) {
    throw new Error("TCMB EUR selling rate is missing or invalid");
  }

  const [, day, month, year] = date;
  const publishedOn = [year, month, day].join("-");
  const parsedDate = new Date(publishedOn + "T00:00:00Z");
  if (Number.isNaN(parsedDate.getTime()) ||
      parsedDate.toISOString().slice(0, 10) !== publishedOn) {
    throw new Error("TCMB publication date is invalid");
  }

  return { rate, publishedOn };
}
