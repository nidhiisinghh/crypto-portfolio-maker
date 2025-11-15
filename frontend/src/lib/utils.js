/**
 * Utility function to merge classNames
 * Similar to clsx or classnames but simpler
 */
export function cn(...classes) {
  return classes.filter(Boolean).join(' ');
}

