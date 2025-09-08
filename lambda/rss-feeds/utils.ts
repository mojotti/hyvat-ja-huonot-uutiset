// Utility helpers shared by RSS feed parsers
// Strips leading/trailing CDATA markers if present and trims whitespace.
export function cleanCdata(value?: string): string {
  if (!value) return "";
  let v = value.trim();
  // Handle normal <![CDATA[ ... ]]> wrapper
  if (v.startsWith("<![CDATA[") && v.endsWith("]]>")) {
    v = v.substring(9, v.length - 3).trim();
  } else if (v.startsWith("![CDATA[") && v.endsWith("]]>")) {
    // Defensive: if a preceding '<' was stripped earlier in pipeline
    v = v.substring(8, v.length - 3).trim();
  }
  return v;
}

export function cleanTitle(value?: string): string {
  const v = cleanCdata(value);
  return v || "(untitled)";
}
