export type RiskLevel = "safe" | "suspicious" | "dangerous";

export interface ScanResult {
  url: string;
  score: number;
  level: RiskLevel;
  reasons: string[];
}

export const analyzeUrl = (url: string): ScanResult => {
  let score = 0;
  const reasons: string[] = [];

  if (!url.startsWith("https://")) {
    score += 25;
    reasons.push("URL is not using HTTPS");
  }

  if (/\d+\.\d+\.\d+\.\d+/.test(url)) {
    score += 25;
    reasons.push("URL contains raw IP address");
  }

  if (url.length > 80) {
    score += 15;
    reasons.push("URL is very long");
  }

  if (/login|verify|bank|free|gift|claim|password/i.test(url)) {
    score += 20;
    reasons.push("URL contains suspicious keywords");
  }

  const level: RiskLevel =
    score >= 60 ? "dangerous" : score >= 30 ? "suspicious" : "safe";

  return {
    url,
    score,
    level,
    reasons,
  };
};

export const extractUrls = (text: string): string[] => {
  const matches = text.match(/https?:\/\/[^\s]+/g);
  return matches || [];
};