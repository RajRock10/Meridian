export type SectionTransitionVariant =
  | 'editorial'
  | 'stage-enter'
  | 'stage-exit'
  | 'footer-horizon';

export interface SectionTransitionDescriptor {
  targetId: string;
  actionLabel: string;
  ariaLabel: string;
  variant: SectionTransitionVariant;
}

export function getPostMarqueeTransition(isFocusedTab: boolean): SectionTransitionDescriptor {
  if (isFocusedTab) {
    return {
      targetId: 'visual-feed',
      actionLabel: 'Lens Reports',
      ariaLabel: 'Scroll down to Lens Reports section',
      variant: 'editorial',
    };
  }
  return {
    targetId: 'for-you',
    actionLabel: 'On Your Radar',
    ariaLabel: 'Scroll down to On Your Radar section',
    variant: 'editorial',
  };
}

export function getPreVideoTransition(): SectionTransitionDescriptor {
  return {
    targetId: 'video-reels',
    actionLabel: 'Motion Briefs',
    ariaLabel: 'Scroll down to Motion Briefs section',
    variant: 'stage-enter',
  };
}

export function getPostVideoTransition(
  isFocusedTab: boolean,
  hasVideoSection: boolean,
): SectionTransitionDescriptor {
  if (isFocusedTab) {
    return {
      targetId: 'for-you',
      actionLabel: 'On Your Radar',
      ariaLabel: 'Scroll down to On Your Radar section',
      variant: hasVideoSection ? 'stage-exit' : 'editorial',
    };
  }
  return {
    targetId: 'visual-feed',
    actionLabel: 'Lens Reports',
    ariaLabel: 'Scroll down to Lens Reports section',
    variant: hasVideoSection ? 'stage-exit' : 'editorial',
  };
}

export function getFooterTransition(): SectionTransitionDescriptor {
  return {
    targetId: 'top',
    actionLabel: 'Back to Top',
    ariaLabel: 'Scroll back to top of page',
    variant: 'footer-horizon',
  };
}
