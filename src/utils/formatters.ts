/**
 * Pure utility functions for formatting and data transformation
 * All functions are pure: same input always produces same output, no side effects
 */

/**
 * Formats a date string into a localized date string
 * @param dateString - ISO date string
 * @returns Formatted date string
 */
export const formatDate = (dateString: string): string => {
  return new Date(dateString).toLocaleDateString();
};

/**
 * Formats a date string into a localized time string
 * @param dateString - ISO date string
 * @returns Formatted time string
 */
export const formatTime = (dateString: string): string => {
  return new Date(dateString).toLocaleTimeString();
};

/**
 * Formats a Unix timestamp to a localized time string
 * @param timestamp - Unix timestamp in seconds
 * @returns Formatted time string
 */
export const formatUnixTime = (timestamp: number): string => {
  return new Date(timestamp * 1000).toLocaleTimeString();
};

/**
 * Calculates percentage with one decimal place
 * @param value - Current value
 * @param total - Total value
 * @returns Percentage as string with one decimal (e.g., "75.5")
 */
export const calculatePercentage = (value: number, total: number): string => {
  if (total === 0) return "0.0";
  return ((value / total) * 100).toFixed(1);
};

/**
 * Pluralizes a word based on count
 * @param count - Number to check
 * @param singular - Singular form of word
 * @param plural - Plural form of word (optional, defaults to singular + 's')
 * @returns Appropriate word form based on count
 */
export const pluralize = (
  count: number,
  singular: string,
  plural?: string,
): string => {
  return count === 1 ? singular : plural || `${singular}s`;
};

/**
 * Truncates a string to a maximum length with ellipsis
 * @param text - Text to truncate
 * @param maxLength - Maximum length before truncation
 * @returns Truncated string with ellipsis if needed
 */
export const truncate = (text: string, maxLength: number): string => {
  if (text.length <= maxLength) return text;
  return `${text.substring(0, maxLength - 3)}...`;
};

/**
 * Formats a number with thousands separators
 * @param num - Number to format
 * @returns Formatted number string
 */
export const formatNumber = (num: number): string => {
  return num.toLocaleString();
};

/**
 * Extracts file extension from a filename
 * @param filename - File name to parse
 * @returns File extension without dot, or empty string if none
 */
export const getFileExtension = (filename: string): string => {
  const parts = filename.split(".");
  if (parts.length === 1) return "";
  return parts[parts.length - 1];
};

/**
 * Capitalizes the first letter of a string
 * @param text - Text to capitalize
 * @returns Capitalized string
 */
export const capitalize = (text: string): string => {
  if (!text) return "";
  return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
};
