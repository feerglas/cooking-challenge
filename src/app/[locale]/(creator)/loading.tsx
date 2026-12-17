"use client";

import { CreatorSkeleton } from "@/components/CreatorSkeleton/CreatorSkeleton";

/**
 * Keep this streaming boundary inside the creator group: wrapping the
 * legal and missing routes would send HTTP 200 before notFound() runs.
 * The header stays in SiteLayout, outside the skeleton's busy region.
 */
export default function Loading() {
  return <CreatorSkeleton />;
}
