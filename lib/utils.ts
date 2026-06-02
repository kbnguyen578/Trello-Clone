import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

// can combine class naems when writing tailwind class names 
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
