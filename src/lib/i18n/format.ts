/**
 * Replace `{key}` placeholders in a string template with provided values.
 * Safe for both server- and client-rendered strings.
 */
export function format(
  template: string,
  values: Record<string, string | number> = {},
): string {
  return template.replace(/\{(\w+)\}/g, (full, key: string) => {
    const v = values[key];
    return v === undefined ? full : String(v);
  });
}
